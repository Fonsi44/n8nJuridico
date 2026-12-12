import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as pausa } from "node:timers/promises";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
  SECCIONES_OBLIGATORIAS, comprobarEncargo, componerPrompt, motivoReutilizacion, nombreRecibo, elegirVersion, lineasDiff, REGLAS, mcpActivos, esfuerzoDe, MODELO_CODEX,
} from "./codex.mjs";

const encargoBueno = [
  "# T01-ESQUELETO · Esqueleto",
  "Complejidad: media",
  ...SECCIONES_OBLIGATORIAS.flatMap((s) => [s, "texto"]),
  "No pares a preguntar: decide de forma conservadora y explícalo.",
].join("\n");

test("un encargo completo pasa la comprobación", () => {
  assert.deepEqual(comprobarEncargo(encargoBueno), []);
});

test("falta una sección obligatoria", () => {
  const texto = encargoBueno.replace("## Tests\n", "");
  assert.deepEqual(comprobarEncargo(texto), ["falta la sección «## Tests»"]);
});

test("falta la frase de no parar a preguntar", () => {
  const texto = encargoBueno.replace(/No pares a preguntar/, "Pregunta");
  assert.deepEqual(comprobarEncargo(texto), ["falta «No pares a preguntar»"]);
});

test("quedan huecos de la plantilla sin rellenar", () => {
  assert.deepEqual(comprobarEncargo(`${encargoBueno}\n<<rellenar>>`), ["quedan 1 hueco(s) <<…>> sin rellenar"]);
});

test("el prompt antepone las reglas al encargo", () => {
  const prompt = componerPrompt("ENCARGO");
  assert.ok(prompt.startsWith(REGLAS));
  assert.ok(prompt.endsWith("ENCARGO"));
  assert.match(REGLAS, /tmp_codex\/RESULTADO\.md/);
  assert.match(REGLAS, /No hagas commit/);
});

test("nombre del recibo: fecha local AAAAMMDD y tarjeta", () => {
  assert.equal(nombreRecibo(new Date(2026, 11, 11, 9), "T01-ESQUELETO"), "20261211_T01-ESQUELETO");
});

test("una tarjeta con minúsculas, espacios o barras se rechaza", () => {
  for (const mala of ["t01", "T 01", "T/01", ""]) {
    assert.throws(() => nombreRecibo(new Date(), mala), /tarjeta/);
  }
});

test("elige la versión más alta del plugin, no la primera alfabética", () => {
  assert.equal(elegirVersion(["1.0.6", "1.0.10", "0.9.0", "notas"]), "1.0.10");
  assert.equal(elegirVersion([]), null);
});

test("cuenta solo las líneas añadidas y quitadas del diff", () => {
  const diff = "diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -1 +1 @@\n-viejo\n+nuevo\n+otra\n contexto\n";
  assert.equal(lineasDiff(diff), 3);
});

test("D22: un encargo no carga ningún MCP; Codex usa CLI", () => {
  assert.deepEqual(mcpActivos([{ name: "context-mode", enabled: false }, { name: "playwright", enabled: false }]), []);
  assert.deepEqual(mcpActivos([{ name: "projectmem", enabled: true }, { name: "context7", enabled: false }]), ["projectmem"]);
});

test("D24: el modelo es siempre gpt-6.3-astra", () => assert.equal(MODELO_CODEX, "gpt-6.3-astra"));

test("D24: el esfuerzo sale de la línea «Complejidad:» del encargo", () => {
  assert.equal(esfuerzoDe("# T\nComplejidad: baja (un archivo)\n"), "low");
  assert.equal(esfuerzoDe("Complejidad: media"), "medium");
  assert.equal(esfuerzoDe("Complejidad: alta — varias piezas"), "high");
  assert.equal(esfuerzoDe("Complejidad: muy alta"), "xhigh");
  assert.equal(esfuerzoDe("sin línea"), null);
  assert.equal(esfuerzoDe("Complejidad: enorme"), null);
});

test("un encargo sin «Complejidad:» válida no está listo", () => {
  const sinComplejidad = SECCIONES_OBLIGATORIAS.map((seccion) => `${seccion}\ntexto`).join("\n\n") + "\nNo pares a preguntar";
  assert.ok(comprobarEncargo(sinComplejidad).some((p) => /Complejidad/.test(p)));
  assert.deepEqual(comprobarEncargo(`Complejidad: media\n${sinComplejidad}`), []);
});

test("D22: las reglas mandan usar pjm desde el repo principal y salidas grandes a archivo, sin MCP", () => {
  assert.match(REGLAS, /cd \/Users\/fonsi\/Documents\/n8nJuridico && pjm (brief|search)/);
  assert.match(REGLAS, /tmp_codex\/salidas\//);
  assert.doesNotMatch(REGLAS, /project="n8njuridico"/);
});

test("D23: las reglas mandan usar las skills aplicables y anotarlas en RESULTADO.md", () => {
  assert.match(REGLAS, /skills aplicables/);
  assert.match(REGLAS, /## Skills usadas/);
});

test("A02 P3-7: comprobar rechaza niveles compuestos y declaraciones duplicadas", () => {
  for (const valor of ["alta-media", "media superior", "alta, baja", "baja\nComplejidad: muy alta", "\nmedia"]) {
    const encargo = encargoBueno.replace("Complejidad: media", `Complejidad: ${valor}`);
    assert.ok(comprobarEncargo(encargo).some((p) => /Complejidad/.test(p)), valor);
  }
});

test("la comprobación previa del coordinador es obligatoria", () => {
  const sinPrevia = encargoBueno.replace("## Comprobación previa\ntexto\n", "");
  assert.deepEqual(comprobarEncargo(sinPrevia), ["falta la sección «## Comprobación previa»"]);
  assert.deepEqual(comprobarEncargo(encargoBueno.replace("## Comprobación previa\ntexto", "## Comprobación previa\n")),
    ["la sección «## Comprobación previa» está vacía"]);
});

test("las normas fijas aíslan Git y Postgres y acotan la verificación", () => {
  for (const regla of [/GIT_DIR=\/nonexistent/, /Node puro.*TypeScript/, /base temporal propia.*127\.0\.0\.1:5433.*base del proyecto no se toca/i,
    /Stryker.*85 %/, /pnpm verificar --sin-mutantes/, /prohibido.*API de Anthropic/i]) assert.match(REGLAS, regla);
});

function repositorioTemporal(t) {
  const raiz = fileURLToPath(new URL("../../", import.meta.url));
  const salidas = path.join(raiz, "tmp_codex/salidas");
  fs.mkdirSync(salidas, { recursive: true });
  const caja = fs.mkdtempSync(path.join(salidas, "t49-"));
  t.after(() => fs.rmSync(caja, { recursive: true, force: true }));
  const repo = path.join(caja, "repo");
  const bin = path.join(caja, "bin");
  fs.mkdirSync(path.join(repo, "herramientas"), { recursive: true });
  fs.mkdirSync(bin);
  fs.copyFileSync(path.join(raiz, "herramientas/codex.mjs"), path.join(repo, "herramientas/codex.mjs"));
  fs.cpSync(path.join(raiz, "herramientas/lib"), path.join(repo, "herramientas/lib"), {
    recursive: true, filter: (ruta) => !ruta.endsWith(".test.mjs"),
  });
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, HOME: caja, TMPDIR: caja, N8N_VERIFICADOS_DIR: path.join(caja, "marcas") };
  for (const variable of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) {
    delete env[variable];
  }
  const escribir = (ruta, contenido, mode) => {
    const destino = path.join(caja, ruta);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, contenido, { mode });
  };
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.name", "Prueba T49");
  git(repo, "config", "user.email", "t49@example.invalid");
  escribir("repo/.gitignore", "tmp_codex/\n");
  escribir("repo/.projectmem/summary.md", "resumen original\n");
  escribir("bin/pnpm", `#!/bin/sh
case "$*" in
  'exec commitlint --edit '*)
    head -n 1 "$4" | grep -Eq '^T[0-9]{2}-[A-Z]+: .+' || { echo 'commitlint: asunto inválido' >&2; exit 1; }
    ;;
  verificar)
    mkdir -p reports/mutation
    cp "$HOME/informe.json" reports/mutation/mutation.json
    ;;
  *) exit 2 ;;
esac
`, 0o755);
  escribir("repo/herramientas/verificar.mjs", `import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const entrada = fs.readFileSync(0, 'utf8');
fs.appendFileSync(path.join(process.env.HOME, 'verificaciones'), process.argv[2] + ' ' + entrada);
if (process.argv.includes('--forzar-producto')) fs.appendFileSync(path.join(process.env.HOME, 'forzado'), 'sí');
else if (process.env.PRUEBA_CACHE) { console.log('producto ya verificado en ' + 'a'.repeat(40)); process.exit(0); }
if (process.env.PRUEBA_FALLO) { console.error('verificar: falla la comprobación de cobertura'); process.exit(1); }
const copia = fs.mkdtempSync(path.join(process.env.HOME, 'copia-'));
try { execFileSync('pnpm', ['verificar'], { cwd: copia }); }
finally { fs.rmSync(copia, { recursive: true }); }
`);
  escribir("repo/stryker.config.json", JSON.stringify({ mutate: ["src/**/*.ts"] }));
  git(repo, "add", "-A");
  git(repo, "commit", "-qm", "base");
  const base = git(repo, "rev-parse", "HEAD");
  const tarjeta = (n, { asunto = `T0${n}-LOTE: incorporar cambio`, revision = true } = {}) => {
    const id = `T0${n}-LOTE`;
    const worktree = path.join(caja, `wt${n}`);
    const rama = `codex/lote${n}`;
    const recibo = `repo/docs/encargos/RECIBOS/20261212_${id}`;
    git(repo, "worktree", "add", "-qb", rama, worktree);
    escribir(`${recibo}/INICIO.json`, JSON.stringify({ tarjeta: id, worktree, rama, base_oid: base }));
    escribir(`${recibo}/META.json`, JSON.stringify({ tarjeta: id, exit: 0, lineas_diff: 2 }));
    escribir(`${recibo}/RESULTADO.md`, "## Cambiado\nSe añadió un archivo.\n");
    escribir(`${recibo}/ENCARGO.md`, encargoBueno);
    if (revision) escribir(`${recibo}/REVISION.md`, `integrar la rama: SÍ\n\n## Commit\n\n${asunto}\n\nCuerpo ${n}.\n\n## Hallazgos\n\nAprendido: nada nuevo\n`);
    escribir(`wt${n}/src/f${n}.ts`, `export const valor${n} = ${n};\n`);
    escribir(`wt${n}/.projectmem/summary.md`, "resumen cambiado\n");
    return { id, worktree, rama, recibo };
  };
  const ejecutar = (args, variables = {}) => spawnSync(process.execPath, ["herramientas/codex.mjs", ...args], {
    cwd: repo, env: { ...env, ...variables }, encoding: "utf8", timeout: 15_000,
  });
  return { caja, repo, env, escribir, git, base, tarjeta, ejecutar };
}

function informeDe(estadoSegundo = "Timeout") {
  return JSON.stringify({ files: {
    "src/f1.ts": { mutants: [{ status: "Killed" }] },
    "src/f2.ts": { mutants: ["Killed", estadoSegundo, "Ignored", "CompileError"].map((status) => ({ status })) },
  } });
}

for (const escenario of ["éxito", "falla verificar", "puntuación insuficiente", "mensaje inválido", "revisión ausente", "conflicto"]) {
  test(`integrar dos tarjetas — ${escenario}`, (t) => {
    const f = repositorioTemporal(t);
    const una = f.tarjeta(1);
    const dos = f.tarjeta(2, { asunto: escenario === "mensaje inválido" ? "asunto inválido" : undefined,
      revision: escenario !== "revisión ausente" });
    if (escenario === "conflicto") f.escribir("wt2/src/f1.ts", "export const valor1 = 999;\n");
    f.escribir("informe.json", informeDe(escenario === "puntuación insuficiente" ? "NoCoverage" : undefined));
    const args = ["integrar", una.id, dos.id, "--autor-claude", "src/f1.ts,src/f2.ts"];
    const r = f.ejecutar(args, { PRUEBA_FALLO: escenario === "falla verificar" ? "1" : "" });
    const salida = r.stdout + r.stderr;
    const llamadas = path.join(f.caja, "verificaciones");
    if (escenario === "mensaje inválido" || escenario === "revisión ausente" || escenario === "conflicto") {
      assert.equal(r.status, 1, salida);
      assert.equal(fs.existsSync(llamadas), false);
      assert.equal(f.git(f.repo, "rev-parse", "main"), f.base);
      if (escenario === "conflicto") {
        assert.match(salida, /rebase|conflicto/i);
        return;
      }
      assert.equal(f.git(f.repo, "rev-parse", una.rama), f.base);
      if (escenario === "mensaje inválido") assert.match(salida, /commitlint: asunto inválido/);
      else assert.match(fs.readFileSync(path.join(f.caja, dos.recibo, "REVISION.md"), "utf8"), /## Commit[\s\S]*Se añadió un archivo/);
      return;
    }
    assert.equal(r.status, escenario === "éxito" ? 0 : 1, salida);
    assert.match(fs.readFileSync(llamadas, "utf8"), /^push refs\/heads\/main [a-f0-9]{40} refs\/heads\/main [a-f0-9]{40}\n$/);
    const main = f.git(f.repo, "rev-parse", "main");
    if (escenario !== "éxito") assert.equal(main, f.base);
    if (escenario === "falla verificar") {
      assert.match(salida, /falla la comprobación de cobertura/);
      const reintento = f.ejecutar(["integrar", dos.id, "--autor-claude", "src/f2.ts"]);
      assert.equal(reintento.status, 0, reintento.stdout + reintento.stderr);
      assert.equal(f.git(f.repo, "rev-list", "--count", `${f.base}..main`), "1");
      assert.equal(fs.existsSync(path.join(f.repo, "src/f1.ts")), false);
      assert.equal(fs.existsSync(path.join(f.repo, "src/f2.ts")), true);
      assert.equal(fs.existsSync(una.worktree), true);
    } else if (escenario === "puntuación insuficiente") {
      assert.match(salida, /src\/f2\.ts.*50\.00 %/);
    } else {
      assert.match(salida, /src\/f1\.ts.*100\.00 %/);
      assert.match(salida, /src\/f2\.ts.*100\.00 %/);
      assert.equal(f.git(f.repo, "rev-list", "--count", `${f.base}..main`), "2");
      assert.match(f.git(f.repo, "log", "-1", "--format=%B"), /Cuerpo 2\.\n\nAutor-codigo: codex\nAutor-claude: src\/f2\.ts$/);
      assert.equal(f.git(f.repo, "show", "main:.projectmem/summary.md"), "resumen original");
      assert.equal(fs.existsSync(una.worktree), false);
      assert.equal(fs.existsSync(dos.worktree), false);
    }
  });
}

for (const porSenal of [false, true]) {
  const corte = porSenal ? "por señal sin PID de bróker" : "por tiempo";
  test(`lanzar corta ${corte} al hijo, al bróker y a su nieto resistente`, { timeout: 15_000 }, async (t) => {
    const f = repositorioTemporal(t);
    const { id, worktree, recibo } = f.tarjeta(1);
    const plugin = ".claude/plugins/cache/openai-codex/codex/1.0.0/scripts";
    f.escribir("bin/codex", "#!/bin/sh\necho '[]'\n", 0o755);
    f.escribir(`${plugin}/lib/broker-lifecycle.mjs`, `import fs from 'node:fs';
export const loadBrokerSession = () => process.env.PRUEBA_SIN_PID ? null :
  ({ pid: Number(fs.readFileSync(process.env.HOME + '/broker.pid')) });
export const clearBrokerSession = () => {};
`);
    f.escribir(`${plugin}/codex-companion.mjs`, `import fs from 'node:fs';
import { spawn } from 'node:child_process';
const ruta = process.env.HOME;
if (process.argv[2] === 'nieto') {
  process.on('SIGTERM', () => {});
  fs.writeFileSync(ruta + '/nieto.pid', String(process.pid));
} else if (process.argv[2] === 'broker') {
  spawn(process.execPath, [import.meta.filename, 'nieto'], { cwd: ruta, stdio: 'ignore' });
} else {
  fs.writeFileSync(ruta + '/companion.pid', String(process.pid));
  const broker = spawn(process.execPath, [import.meta.filename, 'broker'], { detached: true, stdio: 'ignore' });
  fs.writeFileSync(ruta + '/broker.pid', String(broker.pid));
}
setInterval(() => {}, 1000);
`);
    const pidDe = (nombre) => Number(fs.readFileSync(path.join(f.caja, `${nombre}.pid`), "utf8"));
    const nombres = ["companion", "broker", "nieto"];
    try {
      if (porSenal) {
        const log = fs.openSync(path.join(f.caja, "lanzador.log"), "w");
        try {
          const hijo = spawn(process.execPath, ["herramientas/codex.mjs", "lanzar", id, "--timeout", "6"], {
            cwd: f.repo, env: { ...f.env, PRUEBA_SIN_PID: "1" }, stdio: ["ignore", log, log],
          });
          const fin = new Promise((resolver, rechazar) => {
            hijo.once("error", rechazar);
            hijo.once("close", resolver);
          });
          const limite = Date.now() + 3000;
          while (!fs.existsSync(path.join(f.caja, "nieto.pid")) && Date.now() < limite) await pausa(25);
          hijo.kill("SIGTERM");
          assert.notEqual(await fin, 0);
        } finally { fs.closeSync(log); }
      } else {
        const r = f.ejecutar(["lanzar", id, "--timeout", "2"]);
        assert.notEqual(r.status, 0, r.stdout + r.stderr);
      }
      for (const nombre of nombres) {
        const pid = pidDe(nombre);
        try {
          process.kill(pid, 0);
        } catch (error) {
          assert.equal(error.code, "ESRCH");
          continue;
        }
        assert.equal(process.platform, "linux", `${nombre} ${pid} sigue vivo`);
        const estado = fs.readFileSync(`/proc/${pid}/stat`, { encoding: "utf8" });
        assert.match(estado.slice(estado.lastIndexOf(")") + 2), /^Z /, `${nombre} ${pid} sigue vivo`);
      }
    } finally {
      for (const nombre of nombres) {
        try { process.kill(pidDe(nombre), "SIGKILL"); } catch { /* ya terminó */ }
      }
    }
    const meta = JSON.parse(fs.readFileSync(path.join(f.caja, recibo, "META.json"), "utf8"));
    assert.equal(meta.vencido, !porSenal);
    assert.equal(meta.broker_cerrado, true);
    assert.equal(fs.existsSync(path.join(worktree, "tmp_codex/.lanzar.lock")), false);
  });
}

for (const caso of ["documental", "sin puntuaciones", "con puntuaciones", "recibo modificado"]) {
  test(`integrar T51 — ${caso}`, (t) => {
    const f = repositorioTemporal(t);
    const una = f.tarjeta(1);
    let ruta = "src/f1.ts";
    if (caso === "documental") {
      fs.unlinkSync(path.join(una.worktree, ruta));
      ruta = "docs/nota.md";
      f.escribir(`wt1/${ruta}`, "nota");
    }
    if (caso === "recibo modificado") {
      const recibo = "docs/encargos/RECIBOS/en-curso.md";
      f.escribir(`repo/${recibo}`, "antes");
      f.git(f.repo, "add", recibo);
      f.git(f.repo, "commit", "-qm", "recibo");
      f.escribir(`repo/${recibo}`, "durante");
    }
    f.escribir("informe.json", informeDe());
    const args = ["integrar", una.id, "--autor-claude", ruta];
    if (caso === "con puntuaciones") {
      const primera = f.ejecutar(args);
      assert.equal(primera.status, 0, primera.stdout + primera.stderr);
      f.git(f.repo, "reset", "--hard", f.base);
      f.tarjeta(1);
      fs.unlinkSync(path.join(f.caja, "informe.json"));
    }
    const r = f.ejecutar(args, { PRUEBA_CACHE: caso === "recibo modificado" ? "" : "1" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(fs.existsSync(path.join(f.caja, "forzado")), caso === "sin puntuaciones");
  });
}

test("localiza nietos huérfanos dentro del worktree sin tomar un prefijo vecino", { skip: process.platform === "linux" }, (t) => {
  const f = repositorioTemporal(t);
  const cwd = fs.realpathSync(f.repo);
  f.escribir("bin/lsof", `#!/bin/sh
printf '%s\n' p900001 R1 'n${cwd}' p900002 R1 'n${cwd}/src' p900003 R1 'n${cwd}b/src'
`, 0o755);
  const r = spawnSync(process.execPath, ["--input-type=module", "-e",
    'import { localizarProcesos } from "./herramientas/lib/codex.mjs"; console.log(JSON.stringify(localizarProcesos([], process.cwd()).sort()));'],
  { cwd, env: f.env, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), [900001, 900002]);
});

const ramaRedactor = "codex/redactor";
const anterior = { tarjeta: "T37-REDACTOR", rama: ramaRedactor, creado_utc: "2026-12-11T12:00:00Z" };
const actual = { tarjeta: "T58-REDACTOR", rama: ramaRedactor, creado_utc: "2026-12-12T12:00:00Z" };
const reencargo = { tarjeta: "T58B-REDACTOR", rama: ramaRedactor, recibos: [actual], sucio: "" };

test("rechaza la rama de otra tarjeta e identifica a la dueña", () => {
  assert.equal(motivoReutilizacion({ ...reencargo, tarjeta: actual.tarjeta, recibos: [anterior] }),
    "la rama codex/redactor es de T37-REDACTOR");
});

test("admite un reencargo limpio del mismo identificador", () => {
  assert.equal(motivoReutilizacion(reencargo), null);
});

test("manda el recibo más reciente independientemente del orden", () => {
  for (const recibos of [[actual, anterior], [anterior, actual]]) {
    assert.equal(motivoReutilizacion({ ...reencargo, recibos }), null);
  }
});

test("una rama sin recibo requiere revisión manual", () => {
  assert.equal(motivoReutilizacion({ ...reencargo, rama: "codex/otra" }),
    "la rama codex/otra no tiene recibo; revísala a mano");
});

test("rechaza cambios fuera de tmp_codex y muestra la ruta", () => {
  for (const sucio of [" M src/x.ts", "?? tmp_codex/\n?? tmp_codex_copia/", "R  src/x.ts -> tmp_codex/x.ts"]) {
    assert.equal(motivoReutilizacion({ ...reencargo, sucio, worktree: "/wt" }),
      "el worktree /wt tiene cambios sin comitear");
  }
});

test("permite cambios limitados a tmp_codex", () => {
  assert.equal(motivoReutilizacion({ ...reencargo, sucio: "?? tmp_codex/RESULTADO.md" }), null);
});
