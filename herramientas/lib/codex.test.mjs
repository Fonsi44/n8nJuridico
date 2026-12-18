import { parseEnv } from "node:util";
import * as codex from "./codex.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as pausa } from "node:timers/promises";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import {
  SECCIONES_OBLIGATORIAS, modeloDe, comprobarEncargo, componerPrompt, motivoReutilizacion, nombreRecibo, elegirVersion, lineasDiff, REGLAS, problemaMcp, esfuerzoDe, MODELO_CODEX,
} from "./codex.mjs";

// lanzar exige context-mode activo y aislado (D22, 14/12): el codex falso lo anuncia en `mcp list --json`.
const MCP_AISLADO = JSON.stringify([{ name: "context-mode", enabled: true,
  transport: { type: "stdio", command: "/n/bin/node", args: ["/repo/herramientas/ctx-aislado.mjs"] } }]);

const encargoBueno = [
  "# T01-ESQUELETO · Esqueleto",
  "Complejidad: media", "Carril: A",
  ...SECCIONES_OBLIGATORIAS.flatMap((s) => [s, s === "## Archivos que puedes tocar" ? "`src/core/x.ts`" : "texto"]),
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

test("D22: un encargo carga solo context-mode, y aislado (propietario, 14/12)", () => {
  const aislado = { name: "context-mode", enabled: true,
    transport: { type: "stdio", command: "/n/bin/node", args: ["/repo/herramientas/ctx-aislado.mjs"] } };
  assert.equal(problemaMcp([aislado, { name: "playwright", enabled: false }]), null);
  assert.match(problemaMcp([{ name: "playwright", enabled: false }]), /context-mode/);
  assert.match(problemaMcp([{ ...aislado, enabled: false }]), /context-mode/);
  assert.match(problemaMcp([aislado, { name: "projectmem", enabled: true }]), /projectmem/);
  assert.match(problemaMcp([{ ...aislado, transport: { type: "stdio", command: "/n/bin/node",
    args: ["/g/context-mode/server.mjs", "--agent", "codex"] } }]), /ctx-aislado/);
});

test("D24: auditorías y revisiones siguen en gpt-6.3-astra", () => assert.equal(MODELO_CODEX, "gpt-6.3-astra"));

test("D24: baja y media van a gpt-6.2-sol; alta y muy alta, a gpt-6.3-astra", () => {
  assert.equal(modeloDe("# T\nComplejidad: baja (un archivo)\n"), "gpt-6.2-sol");
  assert.equal(modeloDe("Complejidad: media"), "gpt-6.2-sol");
  assert.equal(modeloDe("Complejidad: alta — varias piezas"), "gpt-6.3-astra");
  assert.equal(modeloDe("Complejidad: muy alta"), "gpt-6.3-astra");
  assert.equal(modeloDe("sin línea"), null);
  assert.equal(modeloDe("Complejidad: baja\nComplejidad: alta"), null);
});

test("D24: el esfuerzo sale de la línea «Complejidad:» del encargo", () => {
  assert.equal(esfuerzoDe("# T\nComplejidad: baja (un archivo)\n"), "low");
  assert.equal(esfuerzoDe("Complejidad: media"), "medium");
  assert.equal(esfuerzoDe("Complejidad: alta — varias piezas"), "high");
  assert.equal(esfuerzoDe("Complejidad: muy alta"), "high"); // D24 (14/12): por cuota, decisión del propietario
  assert.equal(esfuerzoDe("sin línea"), null);
  assert.equal(esfuerzoDe("Complejidad: enorme"), null);
});

test("un encargo sin «Complejidad:» válida no está listo", () => {
  const sinComplejidad = encargoBueno.replace("Complejidad: media\n", "");
  assert.ok(comprobarEncargo(sinComplejidad).some((p) => /Complejidad/.test(p)));
  assert.deepEqual(comprobarEncargo(`Complejidad: media\n${sinComplejidad}`), []);
});

test("D22: las reglas mandan usar pjm desde el repo principal y context-mode para las salidas grandes", () => {
  assert.match(REGLAS, /context-mode es obligatorio/);
  assert.match(REGLAS, /un solo bloque de código/);
  assert.match(REGLAS, /filtra dentro del propio código/);
  assert.match(REGLAS, /ctx_execute/);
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
  const mapa = "herramientas/carriles.json";
  fs.copyFileSync(path.join(raiz, mapa), path.join(repo, mapa));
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
  '-C web install --frozen-lockfile') exit 0 ;;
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
if (process.env.PRUEBA_PID) {
  const pid = fs.readFileSync(path.join(process.env.HOME, "repo/.git/n8n-integrando"), "utf8").trim();
  if (Number(pid) !== process.ppid) throw new Error("pid incorrecto");
}
fs.appendFileSync(path.join(process.env.HOME, 'verificaciones'), process.argv[2] + ' ' + entrada);
if (process.argv.includes('--forzar-producto')) fs.appendFileSync(path.join(process.env.HOME, 'forzado'), 'sí');
else if (process.env.PRUEBA_CACHE) { console.log('producto ya verificado en ' + 'a'.repeat(40)); process.exit(0); }
if (process.env.PRUEBA_FALLO) { console.error('verificar: falla la comprobación de cobertura'); process.exit(1); }
if (process.env.PRUEBA_SIN_INFORME) process.exit(0);
const copia = fs.mkdtempSync(path.join(process.env.HOME, 'copia-'));
try { execFileSync('pnpm', ['verificar'], { cwd: copia }); }
finally { fs.rmSync(copia, { recursive: true }); }
`);
  escribir("repo/stryker.config.json", JSON.stringify({ mutate: ["src/**/*.ts"] }));
  escribir("repo/web/stryker.config.json", JSON.stringify({ mutate: ["lib/**/*.ts"] }));
  escribir("repo/herramientas/pesado.mjs", `import fs from 'node:fs';
import assert from 'node:assert/strict';
assert.deepEqual(process.argv.slice(2), ['ejecutar', '--', 'pnpm', '-C', 'web', 'mutar', '--mutate', 'lib/chat/x.ts']);
assert.equal(fs.readFileSync('web/lib/chat/x.ts', 'utf8'), 'export {};');
assert.equal(process.env.WEB_DATABASE_URL, undefined);
assert.equal(process.env.N8N_WEB_ENV, undefined);
assert.equal(fs.readFileSync('web/.env.local', 'utf8').trim().split('\\n').length, 3);
fs.appendFileSync(process.env.HOME + '/pasadas', 'x');
fs.mkdirSync('web/reports/mutation', { recursive: true });
fs.copyFileSync(process.env.HOME + '/web.json', 'web/reports/mutation/mutation.json');
process.exit(1);
`);
  env.N8N_WEB_ENV = path.join(caja, "origen");
  escribir("origen", "WEB_DATABASE_URL=prueba\nWEB_BOE_DATABASE_URL=otra\nAUTH_EXTRA=omitida\n");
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
    const r = f.ejecutar(args, { PRUEBA_PID: "1", PRUEBA_FALLO: escenario === "falla verificar" ? "1" : "" });
    assert.equal(fs.existsSync(path.join(f.repo, ".git/n8n-integrando")), false);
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
    f.escribir("bin/codex", "#!/bin/sh\necho '" + MCP_AISLADO + "'\n", 0o755);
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

const encargoDe = (carril, lista) => encargoBueno.replace("Carril: A", "Carril: " + carril)
  .replace("`src/core/x.ts`", lista);

for (const declaracion of ["", "Carril: X", "Carril: A\nCarril: B", "Carril: A extra"]) {
  test("D28 exige un único carril válido " + JSON.stringify(declaracion), () => {
    assert.match(comprobarEncargo(encargoBueno.replace("Carril: A", declaracion)).join(), /Carril/);
  });
}

const propios = {
  0: ["herramientas/lib/x.mjs", "tests/herramientas/x.ts", "stryker.web.json", ".github/workflows/x.yml",
    "web/app/api/nucleo/x.ts", "web/lib/bd/x.ts", "web/config/indice.ts", "docs/web/x.md"],
  A: ["tests/core/x.ts", "tests/ui/x.ts", "tests/live/x.ts", "src/avisos/x.ts", "web/lib/boe/x.ts", "app/x.ts"],
  B: ["tests/reid/x.ts", "web/componentes/motor/x.ts", "web/config/motor.ts", "web/contratos/motor.ts"],
  C: ["tests/plazos/x.ts", "web/lib/mesa.ts", "web/app/api/copia/x.ts", "web/lib/agenda/x.ts"],
  D: ["web/contratos/salidas.ts", "web/app/api/v1/x.ts", "complementos/word/x.ts"],
  E: ["web/README.md", "web/lib/csp.ts", "web/app/layout.tsx", "web/componentes/Inicio.tsx", "web/app/legal/x.ts"],
};
for (const [carril, rutas] of Object.entries(propios)) {
  test("D28 los archivos del carril " + carril + " tienen un solo dueño", () => {
    for (const ruta of rutas) {
      assert.deepEqual(comprobarEncargo(encargoDe(carril, "- " + ruta)), [], ruta);
      const otro = carril === "A" ? "E" : "A";
      const lista = "`tmp_codex/RESULTADO.md`, `" + ruta + "`.";
      assert.ok(comprobarEncargo(encargoDe(otro, lista)).join().includes(ruta), ruta);
    }
  });
}

function raizH08(t) {
  const tmp = path.resolve(import.meta.dirname, "../../tmp_codex");
  fs.mkdirSync(tmp, { recursive: true });
  const raiz = fs.mkdtempSync(path.join(tmp, "h08-"));
  t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
  return raiz;
}

test("H08B exime de carril a una auditoría que lista un directorio existente", (t) => {
  const raiz = raizH08(t);
  fs.mkdirSync(path.join(raiz, "web"));
  const texto = encargoDe("E", "web").replace("Carril: E", "").replace("T01-ESQUELETO", "A99-AUDITORIA");
  assert.deepEqual(comprobarEncargo(texto, { raiz }), []);
});

for (const ruta of ["web/migraciones", "web/lib/redaccion", "web/pruebas", "web/nueva/"]) {
  test("H08 rechaza el directorio " + ruta, (t) => {
    const raiz = raizH08(t);
    if (!ruta.endsWith("/")) fs.mkdirSync(path.join(raiz, ruta), { recursive: true });
    const error = [ruta + ": es un directorio: lista archivos"];
    const texto = encargoDe("E", ruta);
    assert.deepEqual(comprobarEncargo(texto, { raiz }), error);
  });
}

for (const dir of ["db/migrations", "web/migraciones"]) {
  test("H08 solo admite la siguiente migración nueva del propio carril en " + dir, (t) => {
    const raiz = raizH08(t);
    fs.mkdirSync(path.join(raiz, dir), { recursive: true });
    const comprobar = (nombre, id = "A") => comprobarEncargo(encargoDe(id, dir + "/" + nombre), { raiz });
    assert.deepEqual(comprobar("001_a_inicial.sql"), []);
    fs.writeFileSync(path.join(raiz, dir, "001_a_inicial.sql"), "");
    fs.writeFileSync(path.join(raiz, dir, "README.md"), "");
    assert.deepEqual(comprobar("002_a_tabla_2.sql"), []);
    assert.deepEqual(comprobar("002_0_prueba.sql", "0"), []);
    for (const nombre of ["001_a_inicial.sql", "001_a_otra.sql", "003_a_salto.sql", "02_a_x.sql",
      "0002_a_x.sql", "002_b_x.sql", "002_A_x.sql", "002_a_X.sql", "002_a_.sql", "002_a_a-b.sql",
      "otra/002_a_x.sql", "002_a_x.SQL"]) {
      assert.match(comprobar(nombre).join(), /compartido/, nombre);
    }
    fs.writeFileSync(path.join(raiz, dir, "003_a_salto.sql"), "");
    assert.match(comprobar("004_a_x.sql").join(), /compartido/);
  });
}

test("D28 los compartidos prevalecen sobre los prefijos y archivos sueltos", () => {
  for (const [carril, ruta] of [["0", "herramientas/carriles.json"], ["A", "eval/PRERREGISTRO.md"],
    ["0", "stryker.config.json"], ["E", "web/stryker.config.json"], ["E", "web/package.json"], ["E", "web/.env.example"], ["B", "web/migraciones/01.sql"], ["A", "package.json"]]) {
    assert.match(comprobarEncargo(encargoDe(carril, ruta)).join(), /compartido|coordinador/i, ruta);
  }
});

test("D28 no se admiten rutas ambiguas ni listas vacías", () => {
  for (const lista of ["", "src/core/../../package.json", "src/core/*.ts", "src/core/", "web/pruebas/",
    "`src/core/x.ts` y src/plazos/x.ts", "src/core/x.ts, package.json", "sin-dueno.txt"]) {
    assert.ok(comprobarEncargo(encargoDe("A", lista)).length, lista);
  }
});

test("D33 exime solo al identificador de auditoría del recibo", () => {
  const texto = encargoDe("A", "package.json").replace("Carril: A", "").replace("T01-ESQUELETO", "A12-AUDITORIA-B");
  assert.deepEqual(comprobarEncargo(texto), []);
  assert.ok(comprobarEncargo(texto, { tarjeta: "T01-ESQUELETO" }).length);
});

test("carriles identifica rutas por asignar sin consultar Git", () => {
  assert.equal(typeof codex.comprobarCarriles, "function");
  const rutas = [...Object.values(propios).flat(), "web/pruebas/x.ts", "docs/evidencia/x.md", "package.json"];
  assert.deepEqual(codex.comprobarCarriles(rutas), []);
  const sinCarrilEnElPlan = ["docs/encargos/RECIBOS/x/ENCARGO.md", "docs/superpowers/plans/x.md",
    "docs/empresa/x.md", "AGENTS.md", ".agents/skills/x/SKILL.md", "web/public/fotos/x.jpg", "web/fixtures/x.sse"];
  assert.deepEqual(codex.comprobarCarriles(sinCarrilEnElPlan), []);
  for (const ruta of sinCarrilEnElPlan) assert.match(comprobarEncargo(encargoDe("E", ruta)).join(), /compartido/);
  const fallos = codex.comprobarCarriles([...rutas, "src/sin-dueno/x.ts"]);
  assert.equal(fallos.length, 1);
  assert.match(fallos[0], /src\/sin-dueno\/x.ts/);
});

test("comprobar reserva planos solo mientras el otro worktree siga vivo", (t) => {
  const f = repositorioTemporal(t);
  const a = f.tarjeta(1);
  const b = f.tarjeta(2);
  const lista = ["web/pruebas/x.ts", "web/recorridos/y.ts", "docs/conocimiento/paginas/x.md", "docs/evidencia/z.md"]
    .map((ruta) => "`" + ruta + "`").join(",\n");
  f.escribir(a.recibo + "/ENCARGO.md", encargoDe("A", lista + ",\n`tmp_codex/RESULTADO.md`"));
  f.escribir(b.recibo + "/ENCARGO.md", encargoDe("B", lista + ",\n`tmp_codex/RESULTADO.md`"));
  const comprobar = () => f.ejecutar(["comprobar", a.id]);
  const conflicto = comprobar();
  assert.equal(conflicto.status, 1, conflicto.stdout);
  for (const ruta of lista.replaceAll("`", "").split(",\n")) assert.ok(conflicto.stdout.includes(ruta), conflicto.stdout);
  assert.match(conflicto.stdout, /T02-LOTE/);
  assert.doesNotMatch(conflicto.stdout, /RESULTADO/);
  f.escribir(b.recibo + "/ENCARGO.md", encargoDe("B", "web/pruebas/otro.ts, tmp_codex/RESULTADO.md"));
  assert.equal(comprobar().status, 0);
  f.escribir(b.recibo + "/ENCARGO.md", encargoDe("B", lista));
  f.git(f.repo, "worktree", "remove", "--force", b.worktree);
  const libre = comprobar();
  assert.equal(libre.status, 0, libre.stdout + libre.stderr);
});

test("las reglas web reemplazan 8f y 8g solo si la lista incluye web/", () => {
  assert.equal(componerPrompt(encargoBueno + "\nweb/README.md"), REGLAS + encargoBueno + "\nweb/README.md");
  const prompt = componerPrompt(encargoDe("A", "`src/core/x.ts`, `web/lib/chat/y.ts`"));
  for (const regla of [
    "No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.",
    "No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.",
    "Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.",
    "`pnpm -C web mutar --mutate <rutas>`", "≥ 85 % por archivo",
  ]) assert.ok(prompt.includes(regla), regla);
  assert.doesNotMatch(prompt, /127\.0\.0\.1:5433|--sin-mutantes/);
  assert.match(prompt, /prohibido llamar a la API de Anthropic/);
});

test("lanzar prepara solo las tres variables web en el worktree sin revelarlas", (t) => {
  const f = repositorioTemporal(t);
  const a = f.tarjeta(1);
  f.escribir(a.recibo + "/ENCARGO.md", encargoDe("A", "web/pruebas/x.test.ts"));
  f.escribir("wt1/web/pruebas/x.test.ts", "");
  f.escribir("origen", "WEB_DATABASE_URL=postgres://ejemplo/web\nWEB_BOE_DATABASE_URL=postgres://ejemplo/chat\nOTRA=ajena");
  f.escribir("bin/codex", "#!/bin/sh\necho '" + MCP_AISLADO + "'\n", 0o755);
  const plugin = ".claude/plugins/cache/openai-codex/codex/1.0.0/scripts";
  f.escribir(plugin + "/lib/broker-lifecycle.mjs", "export const loadBrokerSession = () => null;");
  f.escribir(plugin + "/codex-companion.mjs", `import fs from 'node:fs';
    import { parseEnv } from 'node:util';
    const datos = fs.readFileSync("web/.env.local", "utf8");
    if (!fs.statSync(parseEnv(datos).WEB_ALMACEN_DIR).isDirectory()) process.exit(2);
    fs.writeFileSync("tmp_codex/observado", datos);
    if (process.env.WEB_DATABASE_URL || process.env.N8N_WEB_ENV) console.log("heredada");`);
  const lanzar = () => f.ejecutar(["lanzar", a.id], { N8N_WEB_ENV: path.join(f.caja, "origen"), WEB_DATABASE_URL: "heredada" });
  const r = lanzar();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const leer = (nombre) => fs.readFileSync(path.join(f.caja, a.recibo, nombre), "utf8");
  assert.match(leer("PROMPT.md"), /No abras ni imprimas/);
  assert.doesNotMatch(r.stdout + r.stderr + leer("PROMPT.md") + leer("codex.diff") + leer("codex_salida.log"), /postgres:|ajena|heredada/);
  const datos = parseEnv(fs.readFileSync(path.join(a.worktree, "tmp_codex/observado"), "utf8"));
  assert.deepEqual(datos, { WEB_DATABASE_URL: "postgres://ejemplo/web", WEB_BOE_DATABASE_URL: "postgres://ejemplo/chat",
    WEB_ALMACEN_DIR: datos.WEB_ALMACEN_DIR });
  assert.ok(datos.WEB_ALMACEN_DIR.startsWith(path.join(a.worktree, "tmp_codex/")));
  assert.ok(!fs.existsSync(datos.WEB_ALMACEN_DIR));
  assert.ok(!fs.existsSync(path.join(a.worktree, "web/.env.local")));
  assert.equal(lanzar().status, 0);
  f.escribir("wt1/web/.env.local", "existente");
  assert.notEqual(lanzar().status, 0);
  assert.equal(fs.readFileSync(path.join(a.worktree, "web/.env.local"), "utf8"), "existente");
});

for (const soloWeb of [true, false]) {
  test("integrar sin mutation.json " + (soloWeb ? "acepta solo web" : "protege el núcleo"), (t) => {
    const f = repositorioTemporal(t);
    const a = f.tarjeta(1);
    const ruta = "web/lib/chat/x.ts";
    f.escribir("wt1/" + ruta, "export {};");
    f.escribir("web.json", JSON.stringify({ files: { "lib/chat/x.ts": { mutants: [{ status: "Killed" }] } } }));
    if (soloWeb) fs.unlinkSync(path.join(a.worktree, "src/f1.ts"));
    const r = f.ejecutar(["integrar", a.id, "--autor-claude", ruta], { PRUEBA_SIN_INFORME: "1" });
    assert.equal(r.status, soloWeb ? 0 : 1, r.stdout + r.stderr);
    assert.ok(fs.existsSync(path.join(f.caja, "verificaciones")));
    if (!soloWeb) assert.match(r.stderr, /informe/);
  });
}

test("la CLI carriles avisa de rutas sin dueño en el índice", (t) => {
  const f = repositorioTemporal(t);
  const inicial = f.ejecutar(["carriles"]);
  assert.equal(inicial.status, 0, inicial.stdout + inicial.stderr);
  f.escribir("repo/desconocido/a b.ts", "");
  f.git(f.repo, "add", "desconocido");
  const r = f.ejecutar(["carriles"]);
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /desconocido\/a b.ts/);
});

test("auditar respeta el bloqueo de integrar incluso antes de inicializar la marca", (t) => {
  const f = repositorioTemporal(t);
  f.escribir("repo/.git/n8n-integrando", String(process.pid));
  const r = f.ejecutar(["auditar"]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /integrar/);
  assert.equal(fs.readFileSync(path.join(f.repo, ".git/n8n-integrando"), "utf8"), String(process.pid));
});

test("auditar escribe las tandas cerradas aún sin cobertura", (t) => {
  const f = repositorioTemporal(t);
  const recibos = "repo/docs/encargos/RECIBOS";
  f.escribir(recibos + "/20261212_A01-AUDITORIA/ENCARGO.md", "Tandas: 0\n");
  f.escribir(recibos + "/20261212_A01-AUDITORIA/REVISION.md", "verificado: SÍ\n");
  f.escribir("repo/herramientas/tarjetas.json", JSON.stringify({ tandas: ["0", "1", "2"], tarjetas: [
    { tanda: "0", estado: "hecha" }, { tanda: "1", estado: "retirada" }, { tanda: "2", estado: "pendiente" },
  ] }));
  f.git(f.repo, "add", "herramientas/tarjetas.json");
  f.git(f.repo, "commit", "-qm", "cierre");
  const r = f.ejecutar(["auditar"]);
  assert.equal(r.status, 0, r.stderr);
  const ruta = r.stdout.match(/recibo: (.+ENCARGO.md)/)[1];
  assert.match(fs.readFileSync(path.join(f.repo, ruta), "utf8"), /^Tandas: 1$/m);
});

test("Stop lee las tandas, el bloqueo y la revisión del recibo en disco", (t) => {
  const f = repositorioTemporal(t);
  fs.copyFileSync(path.join(import.meta.dirname, "../gancho.mjs"), path.join(f.repo, "herramientas/gancho.mjs"));
  f.escribir("repo/herramientas/saber.mjs", "process.exitCode = 0;");
  const tabla = (estado) => f.escribir("repo/herramientas/tarjetas.json",
    JSON.stringify({ tandas: ["2"], tarjetas: [{ tanda: "2", estado }] }));
  tabla("en-curso");
  f.git(f.repo, "add", "herramientas");
  f.git(f.repo, "commit", "-qm", "tanda 2");
  function cierre() {
    return execFileSync(process.execPath, ["herramientas/gancho.mjs", "cierre"],
      { cwd: f.repo, env: f.env, input: "{}", encoding: "utf8" }).trim();
  }
  assert.equal(cierre(), "");
  const dir = "repo/docs/encargos/RECIBOS/20261213_A13-AUDITORIA";
  tabla("hecha");
  f.escribir(dir + "/ENCARGO.md", "Tandas: 2");
  assert.equal(cierre(), ""); // Stop ya no pide la auditoría D33 (propietario, 18/12).
  f.escribir("repo/.git/n8n-integrando", String(process.pid));
  assert.equal(cierre(), "");
  fs.unlinkSync(path.join(f.repo, ".git/n8n-integrando"));
  f.escribir(dir + "/REVISION.md", "verificado: SÍ\n");
  assert.equal(cierre(), "");
});

test("integrar libera el bloqueo también al salir por falta de recibo", (t) => {
  const f = repositorioTemporal(t);
  const r = f.ejecutar(["integrar", "T00"]);
  assert.match(r.stderr, /no hay recibo/);
  assert.equal(fs.existsSync(path.join(f.repo, ".git/n8n-integrando")), false);
});

for (const mixto of [false, true]) {
  test(`integrar bloquea una web bajo el 85 % (mixto: ${mixto}) y puntuar-web reutiliza la punta`, (t) => {
    const f = repositorioTemporal(t);
    const a = f.tarjeta(1);
    const ruta = "web/lib/chat/x.ts";
    if (!mixto) fs.unlinkSync(path.join(a.worktree, "src/f1.ts"));
    f.escribir("wt1/" + ruta, "export {};");
    f.escribir("informe.json", informeDe());
    f.escribir("web.json", JSON.stringify({ files: { "lib/chat/x.ts": { mutants: [{ status: "Survived" }] } } }));
    const r = f.ejecutar(["integrar", a.id], { PRUEBA_SIN_INFORME: mixto ? "" : "1", WEB_DATABASE_URL: "ignorada" });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /T01-LOTE web\/lib\/chat\/x.ts: por debajo del 85 %/);
    if (mixto) assert.match(r.stdout, /src\/f1.ts: 100.00 %/);
    assert.equal(f.git(f.repo, "rev-parse", "main"), f.base);
    const sola = spawnSync(process.execPath, ["herramientas/codex.mjs", "puntuar-web", ruta],
      { cwd: a.worktree, env: f.env, encoding: "utf8" });
    assert.equal(sola.status, 1);
    assert.match(sola.stderr, /por debajo del 85 %/);
    assert.equal(fs.readFileSync(path.join(f.caja, "pasadas"), "utf8"), "x");
  });
}

for (const config of ["stryker.config.json", "web/stryker.config.json"]) {
  test("integrar rechaza cambios reales a " + config, (t) => {
    const f = repositorioTemporal(t);
    const a = f.tarjeta(1);
    f.escribir("wt1/" + config, '{"mutate":[]}');
    f.escribir("informe.json", informeDe());
    const r = f.ejecutar(["integrar", a.id]);
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /stryker.config.json.*coordinador/);
    assert.equal(f.git(f.repo, "rev-parse", "main"), f.base);
  });
}

test("puntuar-web distingue una ruta excluida de una ruta inexistente en HEAD", (t) => {
  const f = repositorioTemporal(t);
  const excluida = f.ejecutar(["puntuar-web", "web/stryker.config.json"]);
  assert.equal(excluida.status, 0, excluida.stderr);
  const ausente = f.ejecutar(["puntuar-web", "web/lib/ausente.ts"]);
  assert.equal(ausente.status, 1);
  assert.match(ausente.stderr, /web\/lib\/ausente.ts.*HEAD/);
  assert.ok(!fs.existsSync(path.join(f.caja, "pasadas")));
});

test("sin informe nuevo la puerta web falla incluso si la punta trae un informe antiguo", (t) => {
  const f = repositorioTemporal(t);
  const a = f.tarjeta(1);
  fs.unlinkSync(path.join(a.worktree, "src/f1.ts"));
  f.escribir("wt1/web/lib/chat/x.ts", "export {};");
  f.escribir("wt1/web/reports/mutation/mutation.json", '{"files":{"lib/chat/x.ts":{"mutants":[]}}}');
  const r = f.ejecutar(["integrar", a.id], { PRUEBA_SIN_INFORME: "1" });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /web: Stryker no produjo informe/);
  assert.equal(f.git(f.repo, "rev-parse", "main"), f.base);
});

test("los worktrees nuevos van agrupados en <repo>-trabajo/<slug>", async () => {
  const { rutaWorktree } = await import("./codex.mjs");
  assert.equal(rutaWorktree("/u/Documents/n8nJuridico", "firma-pdf"), "/u/Documents/n8nJuridico-trabajo/firma-pdf");
});

test("una rama que ya tiene worktree conserva su carpeta, esté donde esté", async () => {
  const { worktreeDeRama } = await import("./codex.mjs");
  const lista = "worktree /u/r\nHEAD 1\nbranch refs/heads/main\n\nworktree /u/r-wt-firma\nHEAD 2\nbranch refs/heads/codex/firma\n\n"
    + "worktree /u/r-trabajo/sso\nHEAD 3\nbranch refs/heads/codex/sso\n";
  assert.equal(worktreeDeRama(lista, "codex/firma"), "/u/r-wt-firma");
  assert.equal(worktreeDeRama(lista, "codex/sso"), "/u/r-trabajo/sso");
  assert.equal(worktreeDeRama(lista, "codex/otra"), null);
  // «codex/firm» no debe casar con «codex/firma»
  assert.equal(worktreeDeRama(lista, "codex/firm"), null);
});

test("auditado retira solo el worktree del recibo revisado, en su rama y sin lanzar en curso (A16-01, A16-04)", async () => {
  const { auditoriasPorCerrar } = await import("./codex.mjs");
  const inicio = (n) => ({ worktree: `/wt/a${n}`, rama: `codex/auditoria-a${n}` });
  const listo = (n) => ({ dir: `/r/A${n}`, revision: true, inicio: inicio(n), existe: true, integrada: true,
    ramaActual: `codex/auditoria-a${n}`, lanzando: false });
  const recibos = [
    listo(14),
    { ...listo(15), revision: false },              // sin revisar
    { ...listo(13), existe: false },                // ya retirado
    { ...listo(12), integrada: false },             // rama sin integrar
    { ...listo(11), ramaActual: "codex/otra" },     // el worktree cambió de rama
    { ...listo(10), lanzando: true },               // hay un lanzar en curso
    { ...listo(9), inicio: null },                  // sin INICIO.json
  ];
  // se identifica por recibo, no por tarjeta: otro recibo más reciente de la misma tarjeta no se toca
  assert.deepEqual(auditoriasPorCerrar(recibos), [{ dir: "/r/A14", worktree: "/wt/a14", rama: "codex/auditoria-a14" }]);
});

test("leerTimeout acepta segundos positivos y rechaza vacío, sin valor, NaN, cero o negativo (#0072)", () => {
  assert.equal(codex.leerTimeout(["A1"]), 1800);
  assert.equal(codex.leerTimeout(["A1", "--timeout", "6"]), 6);
  assert.equal(codex.leerTimeout(["A1", "--timeout", "2.5"]), 2.5);
  for (const malo of [["--timeout"], ["--timeout", ""], ["--timeout", "abc"], ["--timeout", "0"], ["--timeout", "-3"],
    ["--timeout", "Infinity"]]) {
    assert.throws(() => codex.leerTimeout(["A1", ...malo]), RangeError, malo.join(" "));
  }
});

test("la configuración de Codex copiada al worktree no impide rebasar (skip-worktree, 14/12)", async () => {
  const { sincronizarConfigCodex, restaurarConfigCodex } = await import("./codex.mjs");
  const fs = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cfg-codex-"));
  // Solo los subprocesos de este repositorio temporal usan su propio índice y directorio Git.
  const env = { ...process.env };
  for (const variable of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) {
    delete env[variable];
  }
  const g = (cwd, ...a) => execFileSync("git", ["-c", "user.email=t@t", "-c", "user.name=t", ...a], { cwd, env, encoding: "utf8" }).trim();
  const principal = path.join(dir, "main"); fs.mkdirSync(path.join(principal, ".codex"), { recursive: true });
  g(dir, "init", "-q", "-b", "main", principal);
  fs.writeFileSync(path.join(principal, ".codex/config.toml"), "v1\n"); fs.writeFileSync(path.join(principal, ".codex/hooks.json"), "{}\n");
  g(principal, "add", "-A"); g(principal, "commit", "-q", "-m", "base");
  const base = g(principal, "rev-parse", "HEAD");
  const wt = path.join(dir, "wt"); g(principal, "worktree", "add", "-q", "-b", "codex/x", wt, base);
  fs.writeFileSync(path.join(principal, ".codex/config.toml"), "v2\n"); g(principal, "commit", "-q", "-am", "config nueva");
  const git = (cwd, ...a) => g(cwd, ...a);
  sincronizarConfigCodex(git, wt, principal);
  assert.equal(fs.readFileSync(path.join(wt, ".codex/config.toml"), "utf8"), "v2\n");
  assert.equal(g(wt, "status", "--short"), "");
  fs.writeFileSync(path.join(wt, "a.txt"), "a\n"); g(wt, "add", "a.txt"); g(wt, "commit", "-q", "-m", "encargo");
  restaurarConfigCodex(git, wt);
  g(wt, "rebase", "--onto", "main", base);
  assert.equal(fs.readFileSync(path.join(wt, ".codex/config.toml"), "utf8"), "v2\n");
  assert.equal(g(wt, "ls-files", "-v", ".codex/config.toml").slice(0, 1), "H");
  fs.rmSync(dir, { recursive: true, force: true });
});

test("la regla de cierre de un devuelto exige el último recibo, el mismo diff, nada fuera del índice y sin lanzar", () => {
  const base = { revision: "x\nintegrar la rama: NO\nverificado: NO\n", diffRecibo: "diff A\n", diffWorktree: "diff A\n",
    fueraDelIndice: 0, ramaEnMain: true, esUltimoRecibo: true, lanzando: false };
  assert.equal(codex.motivoParaNoCerrarDevuelto(base), null);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, revision: "integrar la rama: SÍ\n" }), /no está devuelto/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, revision: "" }), /no está devuelto/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, diffRecibo: null }), /codex\.diff/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, diffWorktree: "diff B\n" }), /distinto/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, diffRecibo: "Binary files a and b differ\n",
    diffWorktree: "Binary files a and b differ\n" }), /binario/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, fueraDelIndice: 2 }), /fuera del índice/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, ramaEnMain: false }), /commits/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, esUltimoRecibo: false }), /recibo posterior/);
  assert.match(codex.motivoParaNoCerrarDevuelto({ ...base, lanzando: true }), /lanzar/);
});

test("A22-01: un índice normalizado no permite perder CRLF del disco", (t) => {
  const f = repositorioTemporal(t);
  const x = f.tarjeta(5, { revision: false });
  f.git(x.worktree, "config", "core.autocrlf", "input");
  const ruta = path.join(x.worktree, "src/dato.txt");
  const fisico = Buffer.from("a\r\nb\r\n");
  fs.writeFileSync(ruta, fisico);
  f.git(x.worktree, "add", "-A");
  const cmd = (...a) => execFileSync("git", ["-C", x.worktree, ...a], { env: f.env });
  assert.deepEqual(cmd("show", ":src/dato.txt"), Buffer.from("a\nb\n"));
  fs.writeFileSync(path.join(f.caja, x.recibo, "codex.diff"), cmd("diff", "--cached", f.base));
  for (const salto of ["\n", "\r\n"]) {
    f.escribir(x.recibo + "/REVISION.md", "integrar la rama: NO" + salto + "verificado: NO" + salto);
    const r = f.ejecutar(["cerrar", x.id]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /conservar rama y worktree/);
    assert.deepEqual(fs.readFileSync(ruta), fisico);
    assert.notEqual(f.git(f.repo, "branch", "--list", x.rama), "");
  }
});

test("cerrar conserva incluso el devuelto idéntico y distingue trabajo adicional o posterior (A22-01)", (t) => {
  const f = repositorioTemporal(t);
  const devolver = (n) => {
    const tarjeta = f.tarjeta(n, { revision: false });
    f.escribir(`${tarjeta.recibo}/REVISION.md`, "integrar la rama: NO\nverificado: NO\n");
    f.git(tarjeta.worktree, "add", "-A");
    f.escribir(`${tarjeta.recibo}/codex.diff`, execFileSync("git", ["-C", tarjeta.worktree, "diff", "--cached", f.base],
      { env: f.env, encoding: "utf8" }));
    return tarjeta;
  };
  const igual = devolver(1);
  let r = f.ejecutar(["cerrar", igual.id]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /conservar rama y worktree/);
  assert.equal(fs.existsSync(igual.worktree), true);
  assert.notEqual(f.git(f.repo, "branch", "--list", igual.rama), "");

  const deMas = devolver(2);
  f.escribir("wt2/src/extra.ts", "export const extra = 1;\n");
  r = f.ejecutar(["cerrar", deMas.id]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /fuera del índice/);
  assert.equal(fs.existsSync(path.join(deMas.worktree, "src/extra.ts")), true);

  const viejo = devolver(3);
  const posterior = "repo/docs/encargos/RECIBOS/20261213_T03-LOTEB";
  f.escribir(`${posterior}/INICIO.json`, JSON.stringify({ tarjeta: "T03-LOTEB", worktree: viejo.worktree, rama: viejo.rama, base_oid: f.base }));
  r = f.ejecutar(["cerrar", viejo.id]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /recibo posterior/);
  assert.equal(fs.existsSync(viejo.worktree), true);
});

test("cerrar compara bytes: un diff con Latin-1 guardado como texto no autoriza el cierre (A20-01)", (t) => {
  const f = repositorioTemporal(t);
  const tarjeta = f.tarjeta(4, { revision: false });
  f.escribir(`${tarjeta.recibo}/REVISION.md`, "integrar la rama: NO\nverificado: NO\n");
  fs.writeFileSync(path.join(tarjeta.worktree, "src/latin.txt"), Buffer.from([0x63, 0x61, 0xe9, 0x0a]));
  f.git(tarjeta.worktree, "add", "-A");
  const bytes = execFileSync("git", ["-C", tarjeta.worktree, "diff", "--cached", f.base], { env: f.env });
  // un recibo antiguo, escrito como texto UTF-8: el byte 0xE9 se pierde
  fs.writeFileSync(path.join(f.caja, `${tarjeta.recibo}/codex.diff`), bytes.toString("utf8"));
  let r = f.ejecutar(["cerrar", tarjeta.id]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /distinto/);
  assert.equal(fs.existsSync(tarjeta.worktree), true);
  // con los bytes exactos, el veto de conservación sigue siendo obligatorio
  fs.writeFileSync(path.join(f.caja, `${tarjeta.recibo}/codex.diff`), bytes);
  r = f.ejecutar(["cerrar", tarjeta.id]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /conservar rama y worktree/);
  assert.equal(fs.existsSync(tarjeta.worktree), true);
  assert.deepEqual(fs.readFileSync(path.join(tarjeta.worktree, "src/latin.txt")), Buffer.from([0x63, 0x61, 0xe9, 0x0a]));
});
