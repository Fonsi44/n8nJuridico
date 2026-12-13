// NUEVO-PORQUE: regresiones de los puntos de entrada de T21 y de los recibos de reencargo.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { SECCIONES_OBLIGATORIAS } from "./codex.mjs";
import { evaluarBash } from "./normas.mjs";

const raiz = path.resolve(import.meta.dirname, "../..");
const leer = (nombre) => fs.readFileSync(path.join(raiz, nombre), "utf8");
const { scripts } = JSON.parse(leer("package.json"));

function fixture(t) {
  const base = path.join(raiz, "tmp_codex/salidas");
  fs.mkdirSync(base, { recursive: true });
  const dir = fs.mkdtempSync(path.join(base, "frontera-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const escribir = (nombre, texto, mode) => {
    const archivo = path.join(dir, nombre);
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    fs.writeFileSync(archivo, texto, { mode });
  };
  const env = { ...process.env };
  for (const variable of ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"]) delete env[variable];
  const git = (...args) => execFileSync("git", args, { cwd: dir, env, stdio: "pipe" });
  git("init");
  return { dir, escribir, git, env };
}

test("P2-12: los dos comandos de Next conservan loopback aunque se reenvíe otro host", (t) => {
  const { dir, escribir } = fixture(t);
  escribir("bin/next", '#!/bin/sh\nprintf "%s\n" "$@"\n', 0o755);
  for (const comando of ["dev", "start"]) {
    const opciones = { cwd: dir, encoding: "utf8", env: { ...process.env, PATH: `${dir}/bin:${process.env.PATH}` } };
    const salida = spawnSync("sh", ["-c", `${scripts[comando]} --port 3030`], opciones);
    for (const host of ["-H 0.0.0.0", "--hostname=0.0.0.0"]) {
      const rechazado = spawnSync("sh", ["-c", `${scripts[comando]} ${host}`], opciones);
      assert.equal(rechazado.status, 2, rechazado.stderr);
    }
    assert.equal(salida.status, 0, salida.stderr);
    const args = salida.stdout.trim().split("\n");
    assert.equal(args[0], comando);
    assert.ok(args.includes("3030"));
    assert.equal(args[args.lastIndexOf("-H") + 1], "127.0.0.1");
  }
});

test("P2-14: pnpm test usa la cola y Bash exige la entrada explícita por ella", () => {
  assert.match(scripts.test, /^node herramientas\/pesado\.mjs ejecutar .*--maxWorkers=/);
  for (const command of ["pnpm test > salida.txt", "pnpm -C . test > salida.txt", "printf x | pnpm test > salida.txt"]) {
    assert.match(evaluarBash({ command })?.motivo ?? "", /cola/, command);
  }
  assert.equal(evaluarBash({ command: "node herramientas/pesado.mjs ejecutar -- pnpm test > salida.txt" }), null);
});

test("P2-13: pre-commit ejecuta tanto el lint preparado como su documento preparado", (t) => {
  const { dir, escribir, git, env } = fixture(t);
  escribir("herramientas/verificar.mjs", leer("herramientas/verificar.mjs"));
  for (const nombre of ["ayuda", "ganchos", "verificar"]) {
    escribir(`herramientas/lib/${nombre}.mjs`, leer(`herramientas/lib/${nombre}.mjs`));
  }
  escribir("herramientas/lib/simple.test.mjs", "export {};\n");
  escribir("herramientas/saber.mjs", 'import fs from "node:fs"; if (fs.readFileSync("docs/guia.md", "utf8") !== "índice\\n") process.exit(43);');
  escribir("docs/guia.md", "índice\n");
  escribir(".gitattributes", "docs/guia.md text eol=crlf\n");
  git("add", "--", ".gitattributes", "herramientas", "docs");

  escribir("herramientas/saber.mjs", "process.exit(42);");
  escribir("docs/guia.md", "checkout");
  escribir("bin/gitleaks", "#!/bin/sh\nexit 0\n", 0o755);
  escribir("bin/lychee", "#!/bin/sh\ntest \"$(cat docs/guia.md)\" = índice\n", 0o755);
  const ejecutar = (modo) => spawnSync(process.execPath, ["herramientas/verificar.mjs", modo], {
    cwd: dir, encoding: "utf8", env: { ...env, PATH: `${dir}/bin:${env.PATH}` },
  });
  const salida = ejecutar("commit");
  assert.equal(salida.status, 0, salida.stderr);
  assert.equal(git("show", ":docs/guia.md").toString(), "índice\n");
  assert.equal(fs.readFileSync(path.join(dir, "docs/guia.md"), "utf8"), "checkout");
  escribir("herramientas/lib/ganchos.mjs", 'throw new Error("reglas sin preparar");');
  const sinPreparar = ejecutar("commit");
  assert.equal(sinPreparar.status, 0, sinPreparar.stderr);
});

test("T30: la CLI ejecuta y anuncia las etapas de cada grupo", (t) => {
  const { dir, escribir, git, env } = fixture(t);
  escribir("herramientas/verificar.mjs", leer("herramientas/verificar.mjs"));
  for (const nombre of ["ayuda", "ganchos", "verificar"]) {
    const ruta = `herramientas/lib/${nombre}.mjs`;
    escribir(ruta, leer(ruta));
  }
  escribir("docs/README.md", "Documento");
  escribir("package.json", '{"scripts":{"verificar":"fixture"}}');
  escribir(".github/workflows/verificar.yml", "Workflow");
  git("add", "docs", ".github");
  for (const binario of ["node", "actionlint", "lychee", "osv-scanner", "gitleaks", "pnpm"]) {
    escribir(`bin/${binario}`, `#!/bin/sh\necho 'ejecutado ${binario}' "$@" >> etapas.log\n`, 0o755);
  }
  const etapasCi = [
    /^node --test/, /^node herramientas\/saber.mjs lint$/, /^gitleaks git/,
    /^actionlint /, /^lychee /, /^osv-scanner scan/, /^pnpm typecheck$/, /^pnpm lint$/,
    /^node herramientas\/verificar.mjs producto pnpm test:cobertura$/, /^pnpm duplicados$/,
  ];
  const etapaMutaciones = /^node herramientas\/verificar.mjs producto pnpm mutar$/;
  for (const [grupo, esperado] of [
    ["ci", etapasCi], ["mutaciones", [etapaMutaciones]], ["todo", [...etapasCi, etapaMutaciones]],
  ]) {
    const registro = path.join(dir, "etapas.log");
    fs.rmSync(registro, { force: true });
    const salida = spawnSync(process.execPath, ["herramientas/verificar.mjs", grupo], {
      cwd: dir, encoding: "utf8", env: { ...env, PATH: `${dir}/bin:${env.PATH}` },
    });
    assert.equal(salida.status, 0, salida.stderr);
    const ejecutadas = fs.readFileSync(registro, "utf8").trim().split("\n");
    assert.equal(ejecutadas.length, esperado.length);
    esperado.forEach((patron, indice) => assert.match(ejecutadas[indice].replace(/^ejecutado /, ""), patron));
    const inicios = salida.stdout.match(/^verificar: inicio (.+)$/gm);
    const finales = salida.stdout.match(/^verificar: fin (.+) \(ok, [\d.]+ s\)$/gm);
    const total = esperado.length + Number(grupo !== "mutaciones"); // Incluye el tope de tamaño.
    assert.equal(inicios?.length, total);
    assert.equal(finales?.length, total);
  }
});

test("P2-13: el gancho de push recibe los OID por stdin", () => {
  assert.match(leer("lefthook.yml"), /pre-push:[\s\S]*?use_stdin: true[\s\S]*?verificar\.mjs push/);
});

test("P2-13: pre-push comprueba el árbol enviado y pasa su OID a gitleaks con el checkout sucio", (t) => {
  const { dir, escribir, git, env } = fixture(t);
  const gitReal = execFileSync("which", ["git"], { encoding: "utf8" }).trim();
  escribir("docs/README.md", "Documento del árbol");
  escribir("herramientas/verificar.mjs", leer("herramientas/verificar.mjs"));
  for (const nombre of ["ayuda", "ganchos", "verificar"]) {
    escribir(`herramientas/lib/${nombre}.mjs`, leer(`herramientas/lib/${nombre}.mjs`));
  }
  escribir("herramientas/lib/simple.test.mjs", "export {};\n");
  escribir("package.json", '{"scripts":{"verificar":"fixture"}}');
  git("add", "docs", "herramientas", "package.json");
  const oid = git("write-tree").toString().trim();
  escribir("docs/README.md", "Documento inválido");
  git("add", "docs/README.md");
  const oidInvalido = git("write-tree").toString().trim();
  escribir("docs/README.md", "Documento del checkout");
  // El doble de Git resuelve los OID de fixture sin crear commits.
  escribir("bin/git", `#!/bin/sh
if [ "$3" = rev-parse ] && [ "$4" = --verify ]; then printf "%s\n" "$OID"; exit 0; fi
if [ "$1" = cat-file ] && [ "$2" = -t ]; then echo commit; exit 0; fi
exec "$GIT_REAL" "$@"
`, 0o755);
  for (const binario of ["node", "actionlint", "lychee", "osv-scanner"]) {
    escribir(`bin/${binario}`, '#!/bin/sh\ntest "$(cat docs/README.md)" = "Documento del árbol"\n', 0o755);
  }
  escribir("bin/gitleaks", '#!/bin/sh\ntest "$2" = "--log-opts=$OID" && test "$(cat docs/README.md)" = "Documento del árbol"\n', 0o755);
  escribir("bin/pnpm", `#!/bin/sh
test "$(cat docs/README.md)" = "Documento del árbol" || exit 1
if [ "$1" = verificar ]; then
  echo "producto ejecutado"
  test "$#" = 1 && test "$N8N_STRYKER_OID" = "$OID" && test "$N8N_STRYKER_INCREMENTAL" = "$RUTA"
fi
`, 0o755);
  const cero = "0".repeat(oid.length);
  assert.match(git("status", "--porcelain").toString(), /^AM docs\/README\.md$/m);
  assert.match(git("status", "--porcelain").toString(), /^\?\? bin\/$/m);
  const ejecutar = (punta) => spawnSync(process.execPath, ["herramientas/verificar.mjs", "push"], {
    cwd: dir, encoding: "utf8",
    input: `refs/heads/otra ${punta} refs/heads/otra ${cero}\n(delete) ${cero} refs/heads/borrada ${punta}\n`,
    env: { ...env, PATH: `${dir}/bin:${env.PATH}`, GIT_REAL: gitReal, OID: punta,
      N8N_VERIFICADOS_DIR: path.join(dir, "marcas"),
      N8N_STRYKER_INCREMENTAL: "tmp_codex/inc.json", RUTA: path.join(dir, "tmp_codex/inc.json") },
  });
  const salida = ejecutar(oid);
  assert.equal(salida.status, 0, salida.stderr);
  assert.match(salida.stdout, /producto ejecutado/);
  const conSello = (fecha) => {
    escribir("tmp_codex/sello-completa.json", JSON.stringify({ oid, fecha }));
    const r = ejecutar(oid);
    assert.equal(r.status, 0, r.stderr);
    return r.stdout;
  };
  assert.match(conSello(new Date().toISOString()), /producto ya verificado/);
  assert.match(conSello(new Date(0).toISOString()), /producto ejecutado/);
  const fallo = ejecutar(oidInvalido);
  assert.equal(fallo.status, 1, fallo.stderr);
  assert.match(fallo.stderr, new RegExp(`verificar: ${oidInvalido}: lint de docs:`));
});

test("P2-15: lanzar elimina el resultado anterior y acredita solo uno de la ejecución actual", (t) => {
  const { dir, escribir } = fixture(t);
  const recibo = "docs/encargos/RECIBOS/20261211_T21-FIXTURE";
  const resultado = "tmp_codex/RESULTADO.md";
  escribir("herramientas/codex.mjs", leer("herramientas/codex.mjs"));
  for (const nombre of ["ayuda", "auditoria", "codex"]) {
    escribir(`herramientas/lib/${nombre}.mjs`, leer(`herramientas/lib/${nombre}.mjs`));
  }
  escribir(`${recibo}/ENCARGO.md`, [
    "Complejidad: media", ...SECCIONES_OBLIGATORIAS.flatMap((s) => [s, "texto"]), "No pares a preguntar",
  ].join("\n"));
  escribir(`${recibo}/INICIO.json`, JSON.stringify({ worktree: dir }));
  escribir("bin/codex", "#!/bin/sh\necho '[]'\n", 0o755);
  escribir("bin/git", "#!/bin/sh\nexit 0\n", 0o755);
  const plugin = "casa/.claude/plugins/cache/openai-codex/codex/1.0.0/scripts";
  escribir(`${plugin}/lib/broker-lifecycle.mjs`, "export const loadBrokerSession = () => null;");
  escribir(`${plugin}/codex-companion.mjs`, `
    import fs from "node:fs";
    const ruta = ${JSON.stringify(resultado)};
    fs.writeFileSync("tmp_codex/vio-previo", String(fs.existsSync(ruta)));
    if (process.env.FIXTURE_RESULTADO !== "ausente") {
      fs.writeFileSync(ruta, "Resultado nuevo");
      if (process.env.FIXTURE_RESULTADO === "antiguo") fs.utimesSync(ruta, 1, 1);
    }
  `);
  for (const modo of ["nuevo", "ausente", "antiguo"]) {
    escribir(resultado, "Resultado anterior");
    const salida = spawnSync(process.execPath, ["herramientas/codex.mjs", "lanzar", "T21-FIXTURE"], {
      cwd: dir, encoding: "utf8",
      env: { ...process.env, HOME: path.join(dir, "casa"), PATH: `${dir}/bin:${process.env.PATH}`, FIXTURE_RESULTADO: modo },
    });
    assert.equal(salida.status, 0, salida.stderr);
    assert.equal(fs.readFileSync(path.join(dir, "tmp_codex/vio-previo"), "utf8"), "false", modo);
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, recibo, "META.json"), "utf8")).resultado_md, modo === "nuevo", modo);
    const entregado = path.join(dir, recibo, "RESULTADO.md");
    if (modo === "nuevo") assert.equal(fs.readFileSync(entregado, "utf8"), "Resultado nuevo");
    else assert.equal(fs.existsSync(entregado), false);
  }
});

test("A02 P3-8: la guía del advisor indica que hay que esperar su respuesta", () => {
  const guia = leer("docs/conocimiento/paginas/gancho-advisor.md");
  assert.match(guia, /llamada posterior[\s\S]*?respuesta[\s\S]*?transcripción/);
});

test("lanzar genera el diff contra main tras rebasar un encargo", (t) => {
  const { dir, escribir, git, env } = fixture(t);
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.test");
  git("config", "core.hooksPath", "/dev/null");
  git("symbolic-ref", "HEAD", "refs/heads/main");
  escribir(".gitignore", "tmp_codex/\ndocs/encargos/RECIBOS/\n");
  escribir("herramientas/codex.mjs", leer("herramientas/codex.mjs"));
  for (const nombre of ["ayuda", "auditoria", "codex"]) {
    escribir(`herramientas/lib/${nombre}.mjs`, leer(`herramientas/lib/${nombre}.mjs`));
  }
  const recibo = "docs/encargos/RECIBOS/20261211_T40-FIXTURE";
  escribir(`${recibo}/ENCARGO.md`, [
    "Complejidad: media", ...SECCIONES_OBLIGATORIAS.flatMap((s) => [s, "texto"]), "No pares a preguntar",
  ].join("\n"));
  git("add", ".");
  git("commit", "-m", "Inicial");
  const baseAnterior = git("rev-parse", "HEAD").toString().trim();
  git("switch", "-c", "codex/fixture");
  escribir("encargo.txt", "Trabajo del encargo\n");
  git("add", "encargo.txt");
  git("commit", "-m", "Encargo");
  git("switch", "main");
  escribir("ajeno.txt", "Avance de main\n");
  git("add", "ajeno.txt");
  git("commit", "-m", "Avance independiente");
  const baseActual = git("rev-parse", "main").toString().trim();
  git("switch", "codex/fixture");
  git("rebase", "main");
  git("switch", "main");
  escribir("posterior.txt", "Avance posterior al rebase\n");
  git("add", "posterior.txt");
  git("commit", "-m", "Main vuelve a avanzar");
  git("switch", "codex/fixture");
  escribir(`${recibo}/INICIO.json`, JSON.stringify({ worktree: dir, rama: "codex/fixture", base_oid: baseAnterior }));
  escribir("tmp_codex/bin/codex", "#!/bin/sh\necho '[]'\n", 0o755);
  const casa = path.join(dir, "tmp_codex/casa");
  const plugin = "tmp_codex/casa/.claude/plugins/cache/openai-codex/codex/1.0.0/scripts";
  escribir(`${plugin}/lib/broker-lifecycle.mjs`, "export const loadBrokerSession = () => null;");
  escribir(`${plugin}/codex-companion.mjs`, 'import fs from "node:fs"; fs.appendFileSync("encargo.txt", "Edición actual\\n");');
  const salida = spawnSync(process.execPath, ["herramientas/codex.mjs", "lanzar", "T40-FIXTURE"], {
    cwd: dir, encoding: "utf8",
    env: { ...env, HOME: casa, PATH: `${dir}/tmp_codex/bin:${env.PATH}` },
  });
  assert.equal(salida.status, 0, salida.stderr);
  const diff = fs.readFileSync(path.join(dir, recibo, "codex.diff"), "utf8");
  assert.doesNotMatch(diff, /ajeno\.txt|posterior\.txt/);
  assert.match(diff, /\+Edición actual/);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, recibo, "META.json"), "utf8"));
  assert.equal(meta.base_oid, baseActual);
});
