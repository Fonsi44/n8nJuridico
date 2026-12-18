// NUEVO-PORQUE: «diaria» y «avanzar» no pueden probarse con Opus real; un repo temporal con claude y pjm falsos (18/12).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const MARCA = "docs/encargos/AUDITADO_HASTA";

// Claude falso: un «COMMIT … revisado» por anexo y los hallazgos de FALSO_HALLAZGOS («P2:src/a.ts:1;P1:…»).
const CLAUDE_FALSO = `#!/usr/bin/env node
import fs from "node:fs";
const anexos = fs.readdirSync("anexos").map((n) => n.replace(/\\.patch$/, "")).sort();
const hallazgos = (process.env.FALSO_HALLAZGOS ?? "").split(";").filter(Boolean).map((h) => {
  const [nivel, ...ubicacion] = h.split(":");
  return { nivel, ubicacion: ubicacion.join(":") };
});
const cuenta = (n) => hallazgos.filter((h) => h.nivel === n).length;
const texto = [...anexos.map((a) => \`COMMIT \${a} revisado\`),
  ...hallazgos.map((h) => \`- \${h.nivel} | \${anexos[0]} | \${h.ubicacion} | hallazgo de prueba\`),
  ...(process.env.FALSO_PROSA ? [process.env.FALSO_PROSA] : []),
  \`VEREDICTO: P1=\${cuenta("P1")} P2=\${cuenta("P2")} P3=\${cuenta("P3")}\`,
  ...(process.env.FALSO_EXPLICACION ? ["--- EXPLICACIÓN ---", process.env.FALSO_EXPLICACION] : [])].join("\\n");
if (process.env.FALSO_COPIA) fs.cpSync(".", process.env.FALSO_COPIA, { recursive: true });
process.stdout.write(JSON.stringify({ type: "result", subtype: "success", is_error: false, result: texto,
  modelUsage: { [process.env.FALSO_MODELO ?? "claude-opus-5-5"]: { outputTokens: 10 } } }));
process.exitCode = Number(process.env.FALSO_SALIDA ?? 0);
`;

// pjm falso: anota cada llamada y falla en la llamada número PJM_FALLA_EN, si se indica.
const PJM_FALSO = `#!/usr/bin/env node
import fs from "node:fs";
const previas = fs.existsSync(process.env.REGISTRO_PJM) ? fs.readFileSync(process.env.REGISTRO_PJM, "utf8").split("\\n").filter(Boolean).length : 0;
if (Number(process.env.PJM_FALLA_EN) === previas + 1) process.exit(3);
fs.appendFileSync(process.env.REGISTRO_PJM, JSON.stringify(process.argv.slice(2)) + "\\n");
if (process.env.PJM_MATA_PADRE) process.kill(process.ppid, "SIGKILL");
`;

function repoDiario(t) {
  const raiz = fileURLToPath(new URL("../../", import.meta.url));
  const salidas = path.join(raiz, "tmp_codex/salidas");
  fs.mkdirSync(salidas, { recursive: true });
  const caja = fs.mkdtempSync(path.join(salidas, "diaria-"));
  t.after(() => fs.rmSync(caja, { recursive: true, force: true }));
  const repo = path.join(caja, "repo");
  const bin = path.join(caja, "bin");
  fs.mkdirSync(path.join(repo, "herramientas"), { recursive: true });
  fs.mkdirSync(bin);
  fs.copyFileSync(path.join(raiz, "herramientas/auditar-claude.mjs"), path.join(repo, "herramientas/auditar-claude.mjs"));
  fs.cpSync(path.join(raiz, "herramientas/lib"), path.join(repo, "herramientas/lib"), {
    recursive: true, filter: (ruta) => !ruta.endsWith(".test.mjs"),
  });
  fs.writeFileSync(path.join(bin, "claude"), CLAUDE_FALSO, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, "pjm"), PJM_FALSO, { mode: 0o755 });
  const registro = path.join(caja, "pjm.log");
  const env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, HOME: caja, TMPDIR: caja, REGISTRO_PJM: registro };
  for (const variable of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) {
    delete env[variable];
  }
  const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8" }).trim();
  const escribir = (ruta, contenido) => {
    fs.mkdirSync(path.dirname(path.join(repo, ruta)), { recursive: true });
    fs.writeFileSync(path.join(repo, ruta), contenido);
  };
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Prueba diaria");
  git("config", "user.email", "diaria@example.invalid");
  escribir(".gitignore", "tmp_codex/\nherramientas/\n");
  escribir("LEEME.md", "base\n");
  git("add", ".gitignore", "LEEME.md");
  git("commit", "-qm", "docs: base");
  const marcaInicial = git("rev-parse", "HEAD");
  // El commit que solo crea la marca queda excluido: los pendientes son los dos de src/.
  escribir(MARCA, `${marcaInicial}\n`);
  git("add", MARCA);
  git("commit", "-qm", "docs(encargos): marca inicial");
  for (const nombre of ["a", "b"]) {
    escribir(`src/${nombre}.ts`, `export const ${nombre} = 1;\n`);
    git("add", `src/${nombre}.ts`);
    git("commit", "-qm", `feat(src): ${nombre}`);
  }
  const head = git("rev-parse", "HEAD");
  const ejecutar = (args, variables = {}) => spawnSync(process.execPath, ["herramientas/auditar-claude.mjs", ...args], {
    cwd: repo, env: { ...env, ...variables }, encoding: "utf8", timeout: 30_000,
  });
  const marca = () => fs.readFileSync(path.join(repo, MARCA), "utf8").trim();
  const llamadasPjm = () => (fs.existsSync(registro) ? fs.readFileSync(registro, "utf8").split("\n").filter(Boolean).map(JSON.parse) : []);
  const rutaDe = (r) => /(tmp_codex\/salidas\/auditoria-d33\/\S+\.json)/.exec(r.stdout + r.stderr)?.[1];
  return { caja, repo, git, escribir, head, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe };
}

test("diaria deja el dictamen fuera del árbol versionado y no toca la marca", (t) => {
  const { git, head, marcaInicial, ejecutar, marca, rutaDe, repo } = repoDiario(t);
  const r = ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^P1=0 P2=1 P3=0 {2}tmp_codex\/salidas\/auditoria-d33\/\d{8}-diaria-\w{7}-\w{7}-opus\.json$/m);
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(marca(), marcaInicial);
  const meta = JSON.parse(fs.readFileSync(path.join(repo, rutaDe(r)), "utf8"));
  assert.equal(meta.desde, marcaInicial);
  assert.equal(meta.hasta, head);
  assert.equal(meta.commits.length, 2);
  assert.equal(meta.motivo, null);
});

test("avanzar copia el dictamen, registra cada P2 y P3 con dueño y avanza la marca; repetirla no duplica", (t) => {
  const { git, head, ejecutar, marca, llamadasPjm, rutaDe, repo } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1;P3:src/b.ts:1" }));
  const r = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(marca(), head);
  const versionado = `docs/evidencia/auditorias-claude/${path.basename(json, ".json")}.md`;
  assert.ok(fs.existsSync(path.join(repo, versionado)));
  assert.ok(fs.existsSync(path.join(repo, versionado.replace(/\.md$/, ".json"))));
  const llamadas = llamadasPjm();
  assert.equal(llamadas.length, 2);
  assert.deepEqual(llamadas.map((a) => [a[0], a.at(-2), a.at(-1)]), [["log", "--at", "src/a.ts:1"], ["log", "--at", "src/b.ts:1"]]);
  assert.match(llamadas[0][1], new RegExp(`^P2 D33 \\w{7}: hallazgo de prueba \\(dueño: Claude; auditoría ${versionado}\\) \\[d33 [0-9a-f]{16}\\]$`));
  assert.match(git("status", "--porcelain", "--untracked-files=all"), /^\?\? docs\/evidencia\/auditorias-claude\/.+\.md$/m);
  const otra = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.notEqual(otra.status, 0);
  assert.match(otra.stderr, /la marca está en/);
  assert.equal(llamadasPjm().length, 2);
});

test("con un P1, diaria sale con 1 y avanzar no copia, no registra ni mueve la marca", (t) => {
  const { repo, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const d = ejecutar(["diaria"], { FALSO_HALLAZGOS: "P1:src/a.ts:1;P2:src/b.ts:1" });
  assert.equal(d.status, 1);
  const r = ejecutar(["avanzar", "--dictamen", rutaDe(d), "--explicacion-leida"]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /P1=1: la marca no avanza/);
  assert.equal(marca(), marcaInicial);
  assert.equal(llamadasPjm().length, 0);
  assert.equal(fs.existsSync(path.join(repo, "docs/evidencia")), false);
});

test("si pjm falla a mitad, la marca no avanza y al repetir solo se registra lo que faltaba", (t) => {
  const { head, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1;P3:src/b.ts:1" }));
  const fallo = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"], { PJM_FALLA_EN: "2" });
  assert.equal(fallo.status, 1);
  assert.match(fallo.stderr, /pjm log falló/);
  assert.equal(marca(), marcaInicial);
  assert.equal(llamadasPjm().length, 1);
  const r = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(marca(), head);
  assert.deepEqual(llamadasPjm().map((a) => a.at(-1)), ["src/a.ts:1", "src/b.ts:1"]);
});

test("diaria sin pendientes no llama a Claude ni deja dictamen", (t) => {
  const { repo, git, ejecutar, rutaDe } = repoDiario(t);
  fs.writeFileSync(path.join(repo, MARCA), `${git("rev-parse", "HEAD")}\n`);
  const r = ejecutar(["diaria"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /nada que auditar/);
  assert.equal(rutaDe(r), undefined);
  assert.equal(fs.existsSync(path.join(repo, "tmp_codex/salidas/auditoria-d33")), false);
});

test("los informes de la evaluación van solo con numstat y quedan como no leídos en los metadatos", (t) => {
  const { caja, repo, git, escribir, ejecutar, rutaDe } = repoDiario(t);
  escribir("eval/resultados/lote-r1.json", `${JSON.stringify({ dato: "x".repeat(1000) })}\n`);
  escribir("docs/evidencia/nota.md", "cifras\n");
  git("add", "eval/resultados/lote-r1.json", "docs/evidencia/nota.md");
  git("commit", "-qm", "docs(evidencia): terna con su informe");
  const datos = git("rev-parse", "HEAD");
  const copia = path.join(caja, "visto");
  const r = ejecutar(["diaria"], { FALSO_COPIA: copia });
  assert.equal(r.status, 0, r.stderr);
  const meta = JSON.parse(fs.readFileSync(path.join(repo, rutaDe(r)), "utf8"));
  assert.deepEqual(meta.noLeidos, { [datos]: ["eval/resultados/lote-r1.json"] });
  const anexo = fs.readFileSync(path.join(copia, "anexos", `${datos.slice(0, 7)}.patch`), "utf8");
  assert.match(anexo, /^## Archivos de datos no leídos \(solo numstat: añadidas, borradas, ruta\)\n1\t0\teval\/resultados\/lote-r1\.json\n/);
  assert.match(anexo, /docs\/evidencia\/nota\.md/);
  assert.doesNotMatch(anexo, /xxxxxxxxxx/);
});

test("--arreglos anexa aparte los commits posteriores al tramo y rechaza los que no lo son", (t) => {
  const { caja, repo, git, ejecutar, rutaDe } = repoDiario(t);
  const [primero, segundo] = git("rev-list", "--reverse", "HEAD~2..HEAD").split("\n");
  const copia = path.join(caja, "visto");
  const r = ejecutar(["diaria", "--max-commits", "1", "--arreglos", segundo.slice(0, 7)], { FALSO_COPIA: copia });
  assert.equal(r.status, 0, r.stderr);
  const meta = JSON.parse(fs.readFileSync(path.join(repo, rutaDe(r)), "utf8"));
  assert.deepEqual([meta.commits, meta.hasta, meta.arreglos], [[primero], primero, [segundo]]);
  assert.deepEqual(fs.readdirSync(path.join(copia, "arreglos")), [`${segundo.slice(0, 7)}.patch`]);
  assert.deepEqual(fs.readdirSync(path.join(copia, "anexos")), [`${primero.slice(0, 7)}.patch`]);
  for (const malo of [primero, git("rev-parse", "HEAD~2")]) {
    const rechazo = ejecutar(["diaria", "--max-commits", "1", "--arreglos", malo.slice(0, 7)]);
    assert.equal(rechazo.status, 2);
    assert.match(rechazo.stderr, /debe ser posterior al tramo/);
  }
  const inexistente = ejecutar(["diaria", "--arreglos", "abcdef1"]);
  assert.equal(inexistente.status, 2);
  assert.match(inexistente.stderr, /abcdef1 no es un commit/);
});

const leerMeta = (repo, json) => JSON.parse(fs.readFileSync(path.join(repo, json), "utf8"));
const escribirMeta = (repo, json, meta) => fs.writeFileSync(path.join(repo, json), JSON.stringify(meta));

test("avanzar rechaza un final de tramo fuera de HEAD o por detrás de la marca (P2-1)", (t) => {
  const { repo, git, head, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P3:src/a.ts:1" }));
  const meta = leerMeta(repo, json);
  // fuera de HEAD: un commit de otra rama
  git("switch", "-q", "-c", "lado", marcaInicial);
  fs.writeFileSync(path.join(repo, "lado.txt"), "x\n");
  git("add", "lado.txt");
  git("commit", "-qm", "docs: lado");
  const lado = git("rev-parse", "HEAD");
  git("switch", "-q", "main");
  escribirMeta(repo, json, { ...meta, hasta: lado });
  const fuera = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(fuera.status, 1);
  assert.match(fuera.stderr, /el final del tramo no está entre la marca y HEAD/);
  // por detrás de la marca: la marca ya está en HEAD y el tramo acabaría antes
  const [primero] = meta.commits;
  fs.writeFileSync(path.join(repo, MARCA), `${head}\n`);
  escribirMeta(repo, json, { ...meta, desde: head, hasta: primero });
  const atras = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(atras.status, 1);
  assert.match(atras.stderr, /el final del tramo no está entre la marca y HEAD/);
  assert.equal(marca(), head);
  assert.equal(llamadasPjm().length, 0);
});

test("avanzar no corre dos veces a la vez: con su cerrojo tomado falla sin registrar ni mover la marca (P2-2)", (t) => {
  const { repo, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1" }));
  fs.writeFileSync(path.join(repo, "tmp_codex/salidas/auditoria-d33/avanzar.lock"), "123\n");
  const r = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /otro avanzar en curso/);
  assert.equal(marca(), marcaInicial);
  assert.equal(llamadasPjm().length, 0);
});

test("si avanzar muere tras un pjm log, el reintento falla cerrado y no lo duplica (P2-2)", (t) => {
  const { repo, ejecutar, marca, marcaInicial, llamadasPjm, rutaDe } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1;P3:src/b.ts:1" }));
  const muerto = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"], { PJM_MATA_PADRE: "1" });
  assert.notEqual(muerto.status, 0);
  assert.equal(llamadasPjm().length, 1);
  const meta = leerMeta(repo, json);
  assert.equal(typeof meta.enCurso, "string");
  assert.ok(llamadasPjm()[0][1].endsWith(`[d33 ${meta.enCurso}]`), llamadasPjm()[0][1]);
  fs.rmSync(path.join(repo, "tmp_codex/salidas/auditoria-d33/avanzar.lock"), { force: true });
  const reintento = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(reintento.status, 1);
  assert.match(reintento.stderr, new RegExp(`a medias.*${meta.enCurso}`));
  assert.equal(llamadasPjm().length, 1);
  assert.equal(marca(), marcaInicial);
  // tras comprobarla a mano en pjm, se anota como registrada y avanzar termina sin repetirla
  escribirMeta(repo, json, { ...meta, enCurso: null, registradas: [...meta.registradas, meta.enCurso] });
  const fin = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(fin.status, 0, fin.stderr);
  assert.equal(llamadasPjm().length, 2);
});

test("diaria falla cerrado si claude sale con error o si Opus no consta en modelUsage", (t) => {
  const { ejecutar, rutaDe } = repoDiario(t);
  const error = ejecutar(["diaria"], { FALSO_SALIDA: "3" });
  assert.equal(error.status, 1);
  assert.match(error.stderr, /^FALLO \(claude salió con 3\)/m);
  const sonnet = ejecutar(["diaria"], { FALSO_MODELO: "claude-sonnet-5-5" });
  assert.equal(sonnet.status, 1);
  assert.match(sonnet.stderr, /^FALLO \(Opus no consta en modelUsage\)/m);
  assert.ok(rutaDe(sonnet));
});

test("avanzar espera si hay un integrar en curso", (t) => {
  const { git, marcaInicial, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const json = rutaDe(ejecutar(["diaria"], { FALSO_HALLAZGOS: "P2:src/a.ts:1" }));
  const comun = git("rev-parse", "--path-format=absolute", "--git-common-dir");
  fs.writeFileSync(path.join(comun, "n8n-integrando"), `${process.pid}\n`);
  const r = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /integrar en curso/);
  assert.equal(marca(), marcaInicial);
  assert.equal(llamadasPjm().length, 0);
});

test("la explicación tras el separador, con P1 y rutas, no impide diaria ni avanzar; la prosa arriba, sí", (t) => {
  const { head, ejecutar, marca, rutaDe } = repoDiario(t);
  const arriba = ejecutar(["diaria"], { FALSO_PROSA: "Revisé src/a.ts sin novedad." });
  assert.equal(arriba.status, 1);
  assert.match(arriba.stderr, /línea no admitida: Revisé src\/a\.ts sin novedad\./);
  const d = ejecutar(["diaria"], { FALSO_EXPLICACION: "Revisé src/p1.ts; nada llega a P1 ni a «**P1**»." });
  assert.equal(d.status, 0, d.stderr);
  const r = ejecutar(["avanzar", "--dictamen", rutaDe(d), "--explicacion-leida"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(marca(), head);
});

test("avanzar no escribe nada sin --explicacion-leida e imprime el dictamen y los avisos de su explicación (P2-1)", (t) => {
  const { repo, marcaInicial, head, ejecutar, marca, llamadasPjm, rutaDe } = repoDiario(t);
  const d = ejecutar(["diaria"], { FALSO_HALLAZGOS: "P3:src/a.ts:1", FALSO_EXPLICACION: "Hallazgo P1: filtra secretos" });
  const json = rutaDe(d);
  const sinLeer = ejecutar(["avanzar", "--dictamen", json]);
  assert.equal(sinLeer.status, 2);
  assert.match(sinLeer.stdout, new RegExp(`Dictamen: ${json.replace(/\.json$/, ".md").replace(/[.]/g, "\\.")}`));
  assert.match(sinLeer.stdout, /Aviso: la explicación nombra un nivel: Hallazgo P1: filtra secretos/);
  assert.match(sinLeer.stderr, /lee la explicación y repite con --explicacion-leida; la marca no avanza/);
  assert.equal(marca(), marcaInicial);
  assert.equal(llamadasPjm().length, 0);
  assert.equal(fs.existsSync(path.join(repo, "docs/evidencia")), false);
  const leida = ejecutar(["avanzar", "--dictamen", json, "--explicacion-leida"]);
  assert.equal(leida.status, 0, leida.stderr);
  assert.match(leida.stdout, /Aviso: la explicación nombra un nivel/);
  assert.equal(marca(), head);
});
