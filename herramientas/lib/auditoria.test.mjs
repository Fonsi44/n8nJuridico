import { test } from "node:test";
import assert from "node:assert/strict";
import * as auditoria from "./auditoria.mjs";
import { comprobarEncargo } from "./codex.mjs";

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
  assert.deepEqual(pendientes.map((c) => c.hash), ["5", "6", "8", "10", "11"]);
  assert.deepEqual(excluidos.map((c) => c.hash), ["1", "2", "3", "4", "7", "9"]);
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
