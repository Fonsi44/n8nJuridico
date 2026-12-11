import assert from "node:assert/strict";
import test from "node:test";
import fc from "fast-check";
import { resumirMutantes, redactarEncargo } from "./mutantes.mjs";

const ubicacion = {
  start: { line: 2, column: 7 }, end: { line: 3, column: 4 },
};
function mutante(status, extra = {}) {
  return { id: "1", status, mutatorName: "EqualityOperator", replacement: "false",
    location: ubicacion, ...extra };
}

test("agrupa por supervivientes, incluye archivos sin cobertura y extrae el original multilínea", () => {
  const entrada = (mutants) => ({ source: "// 👋\r\nconst a ===\r\n  b;\r\n", mutants });
  const informe = { files: {
    "z.ts": entrada([mutante("Survived")]),
    "b.ts": entrada([mutante("NoCoverage"), mutante("NoCoverage")]),
    "a.ts": entrada([mutante("Survived"), mutante("Survived", { id: "2" }), mutante("Killed")]),
    "x.ts": entrada([mutante("CompileError")]),
  } };
  const grupos = resumirMutantes(informe);
  assert.deepEqual(grupos.map(({ archivo, supervivientes }) => [archivo, supervivientes]),
    [["a.ts", 2], ["z.ts", 1], ["b.ts", 0]]);
  assert.equal(grupos[0].mutantes.length, 2);
  assert.deepEqual(grupos[2].mutantes[0], {
    linea: 2, mutador: "EqualityOperator", original: "a ===\r\n  b",
    mutado: "false", estado: "NoCoverage", test: null,
  });
});

test("prioriza el test de cobertura y escoge el homónimo más cercano como alternativa", () => {
  const informe = {
    files: { "src/core/vigencia.ts": {
      source: "\nconst a ===\n  b;",
      mutants: [mutante("Survived", { coveredBy: ["7"] }), mutante("NoCoverage")],
    } },
    testFiles: { "tests/cobertura.test.ts": { tests: [{ id: "7", name: "vigente" }] } },
  };
  const grupos = resumirMutantes(informe,
    ["tests/pipeline/vigencia.test.ts", "tests/core/vigencia.test.ts"]);
  assert.deepEqual(grupos[0].mutantes.map(({ test: cercano }) => cercano),
    ["tests/cobertura.test.ts", "tests/core/vigencia.test.ts"]);
  const encargo = redactarEncargo(grupos);
  assert.match(encargo, /^# .* · /);
  assert.match(encargo, /src\/core\/vigencia.ts/);
  assert.match(encargo, /Línea 2.*EqualityOperator.*Survived/);
  assert.match(encargo, /NoCoverage/);
  assert.match(encargo, /"a ===\\n  b" → "false"/);
  assert.match(encargo, /tests\/core\/vigencia\.test\.ts/);
});

test("falla ante informes incompletos y permite un informe válido vacío", () => {
  assert.throws(() => resumirMutantes({}), /files/);
  assert.throws(() => resumirMutantes({ files: { "a.ts": { mutants: [] } } }), /a\.ts/);
  assert.deepEqual(resumirMutantes({ files: {} }), []);
  assert.equal(redactarEncargo([]), "");
});

test("la selección y la ordenación conservan los recuentos para estados arbitrarios", () => {
  const estado = fc.constantFrom("Killed", "Survived", "NoCoverage", "Timeout", "Ignored");
  fc.assert(fc.property(fc.array(fc.array(estado)), (archivos) => {
    const informe = { files: Object.fromEntries(archivos.map((estados, indice) => [
      `${indice}.ts`, {
        source: "\nconst a ===\n  b;",
        mutants: estados.map((valor) => mutante(valor)),
      },
    ])) };
    const grupos = resumirMutantes(informe);
    const pendientes = (valor) => valor === "Survived" || valor === "NoCoverage";
    assert.equal(grupos.length, archivos.filter((estados) => estados.some(pendientes)).length);
    assert.equal(grupos.flatMap(({ mutantes }) => mutantes).length, archivos.flat().filter(pendientes).length);
    const supervivientes = grupos.map((grupo) => grupo.supervivientes);
    assert.deepEqual(supervivientes, archivos.filter((estados) => estados.some(pendientes))
      .map((estados) => estados.filter((valor) => valor === "Survived").length).sort((a, b) => b - a));
  }));
});

test("conserva el salto cuando el rango termina al inicio de la última línea vacía", () => {
  const informe = { files: { "a.ts": {
    source: "const n = 1;\n",
    mutants: [mutante("Survived", {
      location: { start: { line: 1, column: 7 }, end: { line: 2, column: 1 } },
    })],
  } } };
  assert.equal(resumirMutantes(informe)[0].mutantes[0].original, "n = 1;\n");
});

test("reconoce los separadores de línea de JavaScript y conserva los originales", () => {
  for (const salto of ["\r", "\u2028", "\u2029"]) {
    const informe = { files: { "a.ts": {
      source: `const a = 0;${salto}const b = true;`,
      mutants: [mutante("Survived", {
        location: { start: { line: 2, column: 11 }, end: { line: 2, column: 15 } },
      })],
    } } };
    assert.equal(resumirMutantes(informe)[0].mutantes[0].original, "true");
  }
});

test("un estado ausente o desconocido no se interpreta como una lista sin pendientes", () => {
  for (const invalido of [{}, mutante("Unknown")]) {
    const informe = { files: { "a.ts": { source: "x", mutants: [invalido] } } };
    assert.throws(() => resumirMutantes(informe), /estado.*a\.ts/);
  }
});

test("el código que contiene marcadores de plantilla sigue siendo utilizable en el borrador", () => {
  const informe = { files: { "a.ts": {
    source: '"<<original>>"',
    mutants: [mutante("Survived", {
      location: { start: { line: 1, column: 1 }, end: { line: 1, column: 15 } },
      replacement: '"<<mutado>>"',
    })],
  } } };
  const encargo = redactarEncargo(resumirMutantes(informe));
  assert.doesNotMatch(encargo, /<<[^>]*>>/);
  const linea = encargo.split("\n").find((texto) => texto.includes(" → "));
  assert.deepEqual(linea.trim().split(" → ").map((texto) => JSON.parse(texto)),
    ['"<<original>>"', '"<<mutado>>"']);
});

test("la ausencia de reemplazo en el esquema general queda explícita", () => {
  const informe = { files: { "a.ts": {
    source: "\nconst a ===\n  b;",
    mutants: [mutante("Survived", { replacement: undefined })],
  } } };
  assert.match(redactarEncargo(resumirMutantes(informe)), /→ \(reemplazo ausente del informe\)/);
});
