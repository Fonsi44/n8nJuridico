import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SECCIONES_OBLIGATORIAS, comprobarEncargo, componerPrompt, nombreRecibo, elegirVersion, lineasDiff, REGLAS, mcpActivos, esfuerzoDe, MODELO_CODEX,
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

test("D24: el modelo es siempre gpt-6.2-sol", () => assert.equal(MODELO_CODEX, "gpt-6.2-sol"));

test("D24: el esfuerzo sale de la línea «Complejidad:» del encargo", () => {
  assert.equal(esfuerzoDe("# T\nComplejidad: baja (un archivo)\n"), "low");
  assert.equal(esfuerzoDe("Complejidad: media"), "medium");
  assert.equal(esfuerzoDe("Complejidad: alta — varias piezas"), "high");
  assert.equal(esfuerzoDe("Complejidad: muy alta"), "xhigh");
  assert.equal(esfuerzoDe("sin línea"), null);
  assert.equal(esfuerzoDe("Complejidad: enorme"), null);
});

test("un encargo sin «Complejidad:» válida no está listo", () => {
  const sinComplejidad = SECCIONES_OBLIGATORIAS.join("\n\n") + "\nNo pares a preguntar";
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
