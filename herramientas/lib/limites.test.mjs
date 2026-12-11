import { test } from "node:test";
import assert from "node:assert/strict";
import { lineasPropias, filasDecisiones, evaluarLimite, problemasRecibo, marcasDeHistorial, problemasSkill } from "./limites.mjs";

const PUENTE = "<!-- >>> projectmem bridge >>> -->\na\nb\nc\n<!-- <<< projectmem bridge <<< -->";

test("las líneas del bloque de projectmem no cuentan", () => {
  assert.equal(lineasPropias(`uno\ndos\n\n${PUENTE}\n`), 2); // la línea en blanco final no cuenta
  assert.equal(lineasPropias("uno\ndos\n"), 2);
});

test("cuenta solo las filas de decisión de la tabla", () => {
  const t = "# D\n\n| Id | Fecha |\n|---|---|\n| D1 | x |\n| D2 | y |\n| ~~D3~~ | z |\n";
  assert.equal(filasDecisiones(t), 3);
});

test("límite: ok por debajo del 80 %, aviso desde el 80 %, error por encima del máximo", () => {
  assert.equal(evaluarLimite("CLAUDE.md", 31, 40).nivel, "ok");
  assert.equal(evaluarLimite("CLAUDE.md", 32, 40).nivel, "aviso");
  assert.equal(evaluarLimite("CLAUDE.md", 40, 40).nivel, "aviso");
  const e = evaluarLimite("CLAUDE.md", 41, 40);
  assert.equal(e.nivel, "error");
  assert.match(e.mensaje, /CLAUDE\.md: 41\/40/);
});

const BASE = ["ENCARGO.md", "INICIO.json", "PROMPT.md", "codex_salida.log", "RESULTADO.md", "codex.diff", "META.json"];

test("un recibo con solo los archivos del ciclo está bien", () => {
  assert.deepEqual(problemasRecibo(BASE, null), []);
});

test("un script dentro del recibo es un problema", () => {
  const p = problemasRecibo([...BASE, "arreglo.mjs"], null);
  assert.deepEqual(p.map((x) => x.codigo), ["RECIBO_ARCHIVO"]);
  assert.match(p[0].detalle, /arreglo\.mjs/);
});

test("REVISION.md debe decir a dónde pasó lo aprendido", () => {
  const archivos = [...BASE, "REVISION.md"];
  assert.deepEqual(problemasRecibo(archivos, "integrar la rama: SÍ\n").map((x) => x.codigo), ["RECIBO_APRENDIDO"]);
  assert.deepEqual(problemasRecibo(archivos, "integrar la rama: SÍ\nAprendido: [[boe-api]]\n"), []);
  assert.deepEqual(problemasRecibo(archivos, "Aprendido: D19\n"), []);
  assert.deepEqual(problemasRecibo(archivos, "Aprendido: nada nuevo\n"), []);
  assert.deepEqual(problemasRecibo(archivos, "Aprendido: cosas varias\n").map((x) => x.codigo), ["RECIBO_APRENDIDO"]);
});

test("D25: los documentos describen el estado actual, sin tachados ni sustituciones", () => {
  assert.deepEqual(marcasDeHistorial("| D3 | regla vigente |\nCLI antes que MCP"), []);
  assert.deepEqual(marcasDeHistorial("| ~~D17~~ | vieja |"), ["~~D17~~"]);
  assert.deepEqual(marcasDeHistorial("Sustituye a D17.\nsustituida por D22"), ["Sustituye a", "sustituida por"]);
  assert.deepEqual(marcasDeHistorial("`~~` en código no cuenta"), []);
});

test("D23: una skill necesita name igual a su carpeta (≤ 64) y description; cuerpo corto", () => {
  const ok = "---\nname: encargo-codex\ndescription: Úsala al preparar un encargo.\n---\n\nPasos.\n";
  assert.deepEqual(problemasSkill("encargo-codex", ok), []);
  assert.deepEqual(problemasSkill("otra", ok).map((p) => p.codigo), ["SKILL_NOMBRE"]);
  assert.deepEqual(problemasSkill("x", "---\nname: x\n---\n").map((p) => p.codigo), ["SKILL_DESCRIPCION"]);
  assert.deepEqual(problemasSkill("x", "sin cabecera").map((p) => p.codigo), ["SKILL_FRONTMATTER"]);
  const largo = ok + "l\n".repeat(80);
  assert.deepEqual(problemasSkill("encargo-codex", largo).map((p) => p.codigo), ["SKILL_TAMAÑO"]);
});
