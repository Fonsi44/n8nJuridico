import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SECCIONES_OBLIGATORIAS, comprobarEncargo, componerPrompt, nombreRecibo, elegirVersion, lineasDiff, REGLAS, mcpSobrantes,
} from "./codex.mjs";

const encargoBueno = [
  "# T01-ESQUELETO · Esqueleto",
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
  assert.match(REGLAS, /project="n8njuridico"/);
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

test("D17: solo context-mode y projectmem pueden estar activos en un encargo", () => {
  const lista = [{ name: "context-mode", enabled: true }, { name: "projectmem", enabled: true }, { name: "playwright", enabled: false }];
  assert.deepEqual(mcpSobrantes(lista), []);
  assert.deepEqual(mcpSobrantes([...lista, { name: "context7", enabled: true }]), ["context7"]);
});
