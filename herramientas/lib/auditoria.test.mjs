import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import * as auditoria from "./auditoria.mjs";
import { comprobarEncargo } from "./codex.mjs";

test("clasifica el cerrojo según el texto y la vida del PID", () => {
  const { estadoCerrojo } = auditoria;
  assert.equal(estadoCerrojo(null, () => assert.fail("sin PID")), "libre");
  assert.equal(estadoCerrojo("123\n", (pid) => pid === 123), "activo");
  assert.equal(estadoCerrojo("123", () => false), "huerfano");
  for (const texto of ["", "abc", "-4", "0", "1.5", "1e2", "99999999999999999"]) {
    assert.equal(estadoCerrojo(texto, () => assert.fail("PID inválido")), "huerfano");
  }
});

function cajaCerrojo(t) {
  const temporales = fileURLToPath(new URL("../../tmp_codex/", import.meta.url));
  fs.mkdirSync(temporales, { recursive: true });
  const dir = fs.mkdtempSync(path.join(temporales, "cerrojo-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("solo una integración con PID vivo cuenta en un repo temporal", async (t) => {
  const raiz = cajaCerrojo(t);
  const env = Object.fromEntries(Object.entries(process.env).filter(([clave]) => !clave.startsWith("GIT_")));
  execFileSync("git", ["init", "-q"], { cwd: raiz, env });
  const prueba = `import assert from "node:assert/strict";
    import fs from "node:fs";
    import { spawn } from "node:child_process";
    import { once } from "node:events";
    import { integracionActiva, bloqueoIntegracion } from ${JSON.stringify(new URL("./auditoria.mjs", import.meta.url).href)};
    const raiz = process.cwd();
    const bloqueo = bloqueoIntegracion(raiz);
    assert.equal(integracionActiva(raiz), false);
    fs.writeFileSync(bloqueo, String(process.pid));
    assert.equal(integracionActiva(raiz), true);
    const hijo = spawn(process.execPath, ["-e", ""], { stdio: "ignore" });
    assert.deepEqual(await once(hijo, "exit"), [0, null]);
    fs.writeFileSync(bloqueo, String(hijo.pid));
    assert.equal(integracionActiva(raiz), false);`;
  execFileSync(process.execPath, ["--input-type=module", "-e", prueba], { cwd: raiz, env, timeout: 5000 });
});

for (const [senal, codigo] of [["SIGTERM", 143], ["SIGINT", 130], ["SIGHUP", 129]]) {
  test(`libera los dos cerrojos al recibir ${senal}`, { timeout: 5000 }, async (t) => {
    const dir = cajaCerrojo(t);
    const bloqueo = path.join(dir, "n8n-integrando");
    const candado = path.join(dir, ".integrar.lock");
    fs.writeFileSync(bloqueo, "basura");
    fs.mkdirSync(candado);
    const prueba = `import { tomarCerrojoIntegracion } from ${JSON.stringify(new URL("./auditoria.mjs", import.meta.url).href)};
      tomarCerrojoIntegracion(...process.argv.slice(1));
      console.log("listo");
      setInterval(() => {}, 1000);`;
    const hijo = spawn(process.execPath, ["--input-type=module", "-e", prueba, bloqueo, candado]);
    const salida = once(hijo, "close");
    t.after(() => {
      if (hijo.exitCode === null && hijo.signalCode === null) hijo.kill("SIGKILL");
    });
    let aviso = "";
    hijo.stderr.setEncoding("utf8").on("data", (datos) => { aviso += datos; });
    let listo = "";
    hijo.stdout.setEncoding("utf8");
    for await (const datos of hijo.stdout.iterator({ destroyOnReturn: false })) {
      listo += datos;
      if (listo.includes("\n")) break;
    }
    assert.equal(listo.trim(), "listo");
    assert.equal(fs.readFileSync(bloqueo, "utf8"), String(hijo.pid));
    assert.throws(() => auditoria.tomarCerrojoIntegracion(bloqueo, candado), { code: "EEXIST" });
    assert.equal(fs.readFileSync(bloqueo, "utf8"), String(hijo.pid));
    hijo.kill(senal);
    assert.deepEqual(await salida, [codigo, null]);
    assert.match(aviso, /cerrojo huérfano de integrar \(PID basura\) retirado/);
    assert.equal(fs.existsSync(bloqueo), false);
    assert.equal(fs.existsSync(candado), false);
  });
}

const marca = "a".repeat(40);
const head = "b".repeat(40);
const intermedio = "c".repeat(40);
const recibo = "docs/encargos/RECIBOS/20261211_T17-EJEMPLO";
const commit = (hash, archivos, cuerpo = "") => ({ hash, asunto: "decisión", cuerpo, archivos });

test("excluye metadatos y trabajo de Codex, conserva decisiones y su orden", () => {
  const commits = [
    commit("1", ["src/uno"], "Detalle\n\nAutor-codigo: codex\n"),
    commit("2", [".projectmem/summary.md"]),
    commit("3", [`${recibo}/REVISION.md`, `${recibo}/META.json`]),
    commit("4", ["docs/encargos/RECIBOS/20261211_A01-AUDITORIA/ENCARGO.md"]),
    commit("5", [`${recibo}/ENCARGO.md`]),
    commit("6", [`${recibo}/REVISION.md`, "src/uno"]),
    commit("7", ["docs/encargos/AUDITADO_HASTA"]),
    commit("8", ["docs/DECISIONES.md"], "Autor-codigo: codex\nes un ejemplo del cuerpo"),
    commit("9", [".projectmem/summary.md", `${recibo}/META.json`]),
    commit("10", []),
    commit("11", [".projectmem/plan.md"]),
  ];
  const { pendientes, excluidos } = auditoria.pendientesDeAuditar(commits);
  // «3» (REVISION.md con META.json, sin trailer) cuenta desde el 18/12: la REVISION es una decisión de Claude.
  assert.deepEqual(pendientes.map((c) => c.hash), ["3", "5", "6", "8", "10", "11"]);
  assert.deepEqual(excluidos.map((c) => c.hash), ["1", "2", "4", "7", "9"]);
  assert.ok(excluidos.every((c) => c.motivo));
});

test("el encargo generado pasa comprobar y fija el rango aunque HEAD avance", () => {
  const encargo = auditoria.encargoAuditoria("A01-AUDITORIA", marca, head, [
    { ...commit(intermedio, ["docs/DECISIONES.md"]), asunto: "decisión <<ejemplo>>" },
  ]);
  assert.deepEqual(comprobarEncargo(encargo), []);
  assert.match(encargo, /^## Comprobación previa$/m);
  assert.ok(encargo.includes(`Rango: \`${marca}..${head}\``));
  assert.ok(encargo.includes(intermedio));
  assert.match(encargo, /solo lectura/);
  assert.match(encargo, /P1\/P2\/P3/);
});

test("el avance exige verificación afirmativa y cobertura de todos los pendientes hasta el destino", () => {
  const encargo = auditoria.encargoAuditoria("A01-AUDITORIA", marca, head, [commit(intermedio, []), commit(head, [])]);
  const commitsEnRango = () => [intermedio, head];
  const comprobar = (revision, hash = intermedio, pendientes = [intermedio]) =>
    auditoria.exigirVerificacion(hash, pendientes, [{ encargo, revision }], commitsEnRango);
  assert.throws(() => comprobar("verificado: NO"), /recibo.*verificado/);
  assert.throws(() => comprobar("> verificado: SÍ"), /recibo.*verificado/);
  assert.throws(() => comprobar("verificado: SÍ\nverificado: NO"), /recibo.*verificado/);
  assert.throws(() => comprobar("verificado: SÍ", marca), /recibo.*verificado/);
  assert.throws(() => comprobar("verificado: SÍ", head, [marca, head]), /recibo.*verificado/);
  assert.doesNotThrow(() => comprobar("verificado: SÍ"));
  assert.doesNotThrow(() => comprobar("verificado: SÍ", head, [intermedio, head]));
});
test("un verificado afirmativo no acredita pendientes omitidos de la lista", () => {
  const encargo = auditoria.encargoAuditoria("A01-AUDITORIA", marca, head, [commit(head, [])]);
  const revision = "verificado: SÍ";
  assert.throws(() => auditoria.exigirVerificacion(head, [intermedio, head],
    [{ encargo, revision }], () => [intermedio, head]), /recibo.*verificado/);
});

test("A02 P2-3: un commit mixto conserva las rutas de Claude para la auditoría", () => {
  const archivos = ["src/uno", "docs/uno.md", "docs/dos palabras.md", "docs/tres.md"];
  const mixto = commit(intermedio, archivos,
    "Detalle\n\nAutor-codigo: codex\nAutor-claude: docs/uno.md, docs/dos palabras.md\nAutor-claude: docs/tres.md");
  const { pendientes, excluidos } = auditoria.pendientesDeAuditar([mixto]);
  assert.deepEqual(excluidos, []);
  assert.deepEqual(pendientes, [{ ...mixto, archivos: archivos.slice(1), autorMixto: true }]);
  assert.match(auditoria.encargoAuditoria("A02-AUDITORIA", marca, head, pendientes), /docs\/dos palabras\.md/);
  const rutaErronea = { ...mixto, cuerpo: mixto.cuerpo.replace("docs/tres.md", "docs/ausente.md") };
  assert.deepEqual(auditoria.pendientesDeAuditar([rutaErronea]).pendientes[0].archivos, archivos);
});

test("tandas cerradas solo se cubren con declaración y verificación exactas", () => {
  const tabla = { tandas: ["0", "1", "2", "R"], tarjetas: [
    { tanda: "0", estado: "hecha" }, { tanda: "1", estado: "retirada" },
    { tanda: "2", estado: "hecha" }, { tanda: "2", estado: "en-curso" },
    { tanda: "R", estado: "hecha" },
  ] };
  const encargo = auditoria.encargoAuditoria("A01-AUDITORIA", marca, head, [], ["0", "1"]);
  assert.match(encargo, /^Tandas: 0, 1$/m);
  for (const revision of ["", "verificado: NO", "verificado: SÍ ", "verificado: SÍ\nverificado: NO"]) {
    assert.deepEqual(auditoria.tandasSinCubrir(tabla, [{ encargo, revision }]), ["0", "1", "R"]);
  }
  const revision = "Dictamen\nverificado: SÍ\n";
  assert.deepEqual(auditoria.tandasSinCubrir(tabla, [{ encargo, revision }, { encargo: "Sin declaración", revision }]), ["R"]);
});

// P2-1 de la revisora (20261218-1740): desde el 18/12 Claude escribe las REVISION y cierra las incidencias de pjm.
test("cuentan como pendientes las REVISION de los recibos de trabajo y las incidencias de projectmem", () => {
  const commit = (archivos, cuerpo = "") => ({ hash: "h", asunto: "docs(encargos): x", cuerpo, archivos });
  const pendiente = (archivos, cuerpo) => auditoria.pendientesDeAuditar([commit(archivos, cuerpo)]).pendientes.length === 1;
  for (const ruta of ["docs/encargos/RECIBOS/20261218_F4-TRAZAPLAN/REVISION.md", "docs/encargos/RECIBOS/20261218_0328-HISTORIAL/ENCARGO.md",
    ".projectmem/issues/0328-p3-bloque-14-p-recorta-turnos-a-2000-caracteres.md", ".projectmem/plan.md"]) {
    assert.equal(pendiente([ruta]), true, ruta);
  }
  for (const ruta of ["docs/encargos/RECIBOS/20261218_F4-TRAZAPLAN/RESULTADO.md", "docs/encargos/RECIBOS/20261218_F4-TRAZAPLAN/codex.diff",
    "docs/encargos/RECIBOS/20261218_A25-AUDITORIA/REVISION.md", ".projectmem/PROJECT_MAP.md", ".projectmem/summary.md",
    "docs/encargos/AUDITADO_HASTA"]) {
    assert.equal(pendiente([ruta]), false, ruta);
  }
  // un recibo de Codex, con su trailer, sigue fuera aunque traiga REVISION
  assert.equal(pendiente(["docs/encargos/RECIBOS/20261218_F4-TRAZAPLAN/REVISION.md"], "Cuerpo.\n\nAutor-codigo: codex"), false);
});

test("los siete commits de Claude del 18/12 que la marca dejaba fuera cuentan como pendientes (hashes reales)", (t) => {
  const raiz = fileURLToPath(new URL("../../", import.meta.url));
  const reales = ["7cf4183", "25d468c", "0aec329", "dcebb2c", "38a63ab", "d5cb8ab", "e21c881"];
  const existe = (sha) => { try { execFileSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: raiz, stdio: "ignore" }); return true; } catch { return false; } };
  if (!reales.every(existe)) { t.skip("esta copia no tiene la historia del 18/12"); return; }
  for (const sha of reales) {
    const commits = auditoria.commitsDelRango(raiz, `${sha}~1`, sha);
    const { pendientes, excluidos } = auditoria.pendientesDeAuditar(commits);
    assert.equal(pendientes.length, 1, `${sha}: ${excluidos.map((c) => c.motivo).join(", ")}`);
  }
  // y uno de Codex de ese mismo día sigue fuera por su trailer
  if (existe("05b6a7e")) {
    const { excluidos } = auditoria.pendientesDeAuditar(auditoria.commitsDelRango(raiz, "05b6a7e~1", "05b6a7e"));
    assert.deepEqual(excluidos.map((c) => c.motivo), ["trailer Autor-codigo: codex"]);
  }
});
