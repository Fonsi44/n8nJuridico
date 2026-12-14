import { test } from "node:test";
import assert from "node:assert/strict";
import { resumirSesion, clasificarSesion, agrupar } from "./consumo.mjs";

const linea = (o) => JSON.stringify(o);
const sesion = (cwd, effort, entradas) => [
  linea({ type: "session_meta", payload: { cwd } }),
  linea({ type: "turn_context", payload: { model: "gpt-6.3-astra", effort } }),
  linea({ type: "response_item", payload: { type: "function_call" } }),
  linea({ type: "response_item", payload: { type: "function_call" } }),
  ...entradas.map((input_tokens) => linea({ type: "event_msg", payload: { type: "token_count", info: {
    total_token_usage: { input_tokens, cached_input_tokens: input_tokens - 10, output_tokens: 5 } } } })),
  "no es json",
];

test("el resumen toma el último acumulado, el modelo, el esfuerzo y las llamadas a herramientas", () => {
  assert.deepEqual(resumirSesion(sesion("/r", "medium", [100, 250])), {
    cwd: "/r", modelo: "gpt-6.3-astra", esfuerzo: "medium", entrada: 250, cacheada: 240, salida: 5, llamadas: 2,
  });
  assert.equal(resumirSesion([linea({ type: "session_meta", payload: { cwd: "/r" } })]), null);
});

test("clasifica por directorio: repo principal, worktree de encargo u otro proyecto", () => {
  const raiz = "/u/n8nJuridico";
  assert.equal(clasificarSesion({ cwd: raiz }, raiz), "principal");
  assert.equal(clasificarSesion({ cwd: "/u/n8nJuridico-trabajo/oro" }, raiz), "encargo");
  assert.equal(clasificarSesion({ cwd: "/u/n8nJuridico-wt-catalogo-boe" }, raiz), "encargo");
  assert.equal(clasificarSesion({ cwd: "/u/corpushonduras" }, raiz), "otro proyecto");
});

test("agrupa por clase y calcula el contexto medio por llamada", () => {
  const g = agrupar([
    { clase: "principal", entrada: 300, salida: 3, llamadas: 3 },
    { clase: "principal", entrada: 100, salida: 1, llamadas: 1 },
    { clase: "encargo", entrada: 50, salida: 1, llamadas: 0 },
  ]);
  assert.deepEqual(g.principal, { sesiones: 2, entrada: 400, salida: 4, llamadas: 4, porLlamada: 100 });
  assert.equal(g.encargo.porLlamada, 0);
});
