import { test } from "node:test";
import assert from "node:assert/strict";
import { problemaMensaje, archivosGrandes } from "./ganchos.mjs";

test("acepta los formatos reales del repo y del plan", () => {
  for (const m of ["fix(codex): lanzar recoge el diff", "docs: segundo cerebro", "feat(llm): proveedores",
    "feat(eval): abogado determinista", "T01-ESQUELETO: esqueleto Next.js", "T01-ESQUELETOB: arreglos",
    "chore: esqueleto Next.js + tipos del dominio\n\nPor qué: …\n# comentario de git"]) {
    assert.equal(problemaMensaje(m), null, m);
  }
});

test("rechaza un asunto sin prefijo, con tipo desconocido o sin resumen", () => {
  for (const m of ["arreglos varios", "wip: cosas", "feat:", "feat:sin espacio", "t01-esqueleto: minúsculas", "", "# solo comentario"]) {
    assert.match(problemaMensaje(m) ?? "", /<TARJETA\|tipo>/, JSON.stringify(m));
  }
});

test("señala los archivos de más de 1 MiB", () => {
  const MiB = 1024 * 1024;
  assert.deepEqual(archivosGrandes([{ ruta: "a", bytes: MiB }, { ruta: "b", bytes: MiB + 1 }], MiB), ["b (1.0 MiB)"]);
});
