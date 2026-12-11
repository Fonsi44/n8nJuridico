import assert from "node:assert/strict";
import { test } from "node:test";
import { seleccionarComprobaciones } from "./verificar.mjs";

test("CI y mutaciones forman todo sin solaparse", () => {
  const ci = seleccionarComprobaciones("ci");
  const mutaciones = seleccionarComprobaciones("mutaciones");
  assert.deepEqual(ci, [
    "herramientas", "saber", "gitleaks", "tamaño", "actionlint", "lychee", "osv",
    "typecheck", "lint", "test:cobertura", "duplicados",
  ]);
  assert.deepEqual(mutaciones, ["mutar"]);
  assert.deepEqual([...ci, ...mutaciones], seleccionarComprobaciones("todo"));
});
