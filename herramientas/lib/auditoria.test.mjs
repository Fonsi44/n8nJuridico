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
