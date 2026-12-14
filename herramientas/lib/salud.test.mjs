import { test } from "node:test";
import assert from "node:assert/strict";
import { avisosContextMode, actualizacionesContextMode } from "./salud.mjs";

const sano = { checks: [{ name: "mcp", ok: true }, { name: "hook", ok: true }], plugin: "2.2.12", cli: "2.2.12", npm: "2.2.12" };

test("sin avisos cuando todo está al día y el doctor pasa", () => {
  assert.deepEqual(avisosContextMode(sano), []);
});

test("un check del doctor que falla es un aviso, salvo «copy» (mira instalaciones de otros proyectos)", () => {
  const checks = [{ name: "copy", ok: false, detail: "otro proyecto" }, { name: "hook", ok: false, detail: "no responde" }];
  assert.deepEqual(avisosContextMode({ ...sano, checks }), ["context-mode: falla «hook»: no responde"]);
});

test("plugin o CLI por detrás de npm es un aviso con la orden para actualizar", () => {
  const avisos = avisosContextMode({ ...sano, plugin: "2.2.1", cli: "2.2.11" });
  assert.equal(avisos.length, 2);
  assert.match(avisos[0], /plugin 2\.2\.1 < 2\.2\.12.*claude plugin update context-mode@context-mode/);
  assert.match(avisos[1], /CLI 2\.2\.11 < 2\.2\.12.*npm install -g context-mode@2\.2\.12/);
});

test("sin red (npm desconocido) no se avisa de versiones; sin doctor, sí", () => {
  assert.deepEqual(avisosContextMode({ ...sano, npm: null, plugin: "1.0.0" }), []);
  assert.deepEqual(avisosContextMode({ ...sano, checks: null }), ["context-mode: el doctor no responde (¿instalado?)"]);
});

test("D21: lo que va por detrás de npm se actualiza solo, con la versión exacta (propietario, 14/12)", () => {
  assert.deepEqual(actualizacionesContextMode({ plugin: "2.2.14", cli: "2.2.14", npm: "2.2.20" }), [
    ["npm", ["install", "-g", "context-mode@2.2.20"]],
    ["claude", ["plugin", "marketplace", "update", "context-mode"]],
    ["claude", ["plugin", "update", "context-mode@context-mode"]],
  ]);
  assert.deepEqual(actualizacionesContextMode({ plugin: "2.2.20", cli: "2.2.14", npm: "2.2.20" }),
    [["npm", ["install", "-g", "context-mode@2.2.20"]]]);
  assert.deepEqual(actualizacionesContextMode({ plugin: "2.2.20", cli: "2.2.20", npm: "2.2.20" }), []);
  assert.deepEqual(actualizacionesContextMode({ plugin: "2.2.14", cli: "2.2.14", npm: null }), []);
  assert.deepEqual(actualizacionesContextMode({ plugin: null, cli: "2.2.14", npm: "2.2.x; rm -rf /" }), []);
});
