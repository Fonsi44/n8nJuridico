// NUEVO-PORQUE: contrato de la fuente única de tarjetas y de su bloque generado.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { cotejarPlanes, tablaMarkdown, validarTarjetas } from "./tarjetas.mjs";

const mapa = { carriles: { A: {} } };
function ejemplo() {
  return {
    version: 1, planes: { "3": "plan.md", herramientas: null }, tandas: ["R", "1"],
    tarjetas: [
      { id: "T57B", plan: "3", carril: "A", tanda: "R", depende: [], estado: "hecha" },
      { id: "F5-EURLEX", plan: "3", carril: "propietario", tanda: "R", depende: ["T57B"], estado: "pendiente" },
      { id: "H04-CARRILES", plan: "herramientas", carril: "coordinador", tanda: "1", depende: ["F5-EURLEX"], estado: "pendiente" },
    ],
  };
}

test("acepta el mapa de carriles y los dos dueños especiales", () => {
  assert.deepEqual(validarTarjetas(ejemplo(), mapa), []);
});

for (const [motivo, cambio, patron] of [
  ["id repetido", { id: "T57B" }, /repetid/i],
  ["id mal formado", { id: "T123" }, /id/i],
  ["carril desconocido", { carril: "constructor" }, /carril/],
  ["plan desconocido", { plan: "4" }, /plan/],
  ["tanda desconocida", { tanda: "2" }, /tanda/],
  ["dependencia inexistente", { depende: ["T98"] }, /T98/],
  ["dependencia posterior y ciclo de dos", { depende: ["H04-CARRILES"] }, /posterior/],
  ["retirada bloquea a viva", { estado: "retirada" }, /retirada/],
  ["estado desconocido", { estado: "lista" }, /estado/],
  ["orden paralelo", { etapa: "0" }, /etapa/],
]) {
  test(motivo, () => {
    const datos = ejemplo();
    Object.assign(datos.tarjetas[1], cambio);
    assert.match(validarTarjetas(datos, mapa).join("\n"), patron);
  });
}

test("hecha depende de pendiente", () => {
  const d = ejemplo();
  d.tarjetas[2].estado = "hecha";
  assert.match(validarTarjetas(d, mapa).join("\n"), /hecha/);
});

test("detecta ciclos dentro de la misma tanda", () => {
  const d = ejemplo();
  Object.assign(d.tarjetas[0], { depende: ["F5-EURLEX"], estado: "en-curso" });
  assert.match(validarTarjetas(d, mapa).join("\n"), /ciclo/i);
});

test("rechaza nulos, tipos incorrectos y tandas ambiguas sin lanzar", () => {
  for (const campo of Object.keys(ejemplo().tarjetas[0])) {
    const d = ejemplo();
    d.tarjetas[0][campo] = null;
    assert.ok(validarTarjetas(d, mapa).length, campo);
  }
  for (const cambio of [{ version: 2 }, { planes: { x: 1 } }, { tandas: ["R", "R", "1"] },
    { tarjetas: [null] }, { tarjetas: {} }, { planes: null }]) {
    assert.ok(validarTarjetas({ ...ejemplo(), ...cambio }, mapa).length);
  }
});

test("plan nulo exento, sangría y tres definiciones sin contar menciones", () => {
  const d = ejemplo();
  d.tarjetas.push({ ...d.tarjetas[0], id: "F5-DOCTRINA" });
  const contenido = "  - **F5-EURLEX**, **F5-DOCTRINA**, **T57B**: ver **T01**\n- **Nota**: **T02**";
  assert.deepEqual(cotejarPlanes(d, { "plan.md": contenido }), []);
});

test("informa de ausencias en ambas direcciones y plan incorrecto", () => {
  const d = ejemplo();
  d.planes[4] = "otro.md";
  const errores = cotejarPlanes(d, { "plan.md": "- **T01**: falta", "otro.md": "- **T57B** (hecha): texto" });
  for (const id of ["T01", "F5-EURLEX", "T57B"]) assert.ok(errores.some(e => e.includes(id)));
  assert.ok(cotejarPlanes(d, {}).some(e => e.includes("otro.md")));
});

test("tabla por orden declarado y después por id, sin mutar", () => {
  const d = ejemplo();
  const filas = tablaMarkdown(d).split("\n");
  assert.equal(filas[0], "| id | plan | carril | tanda | depende | estado |");
  assert.deepEqual(filas.slice(2).map(f => f.split("|")[1].trim()), ["F5-EURLEX", "T57B", "H04-CARRILES"]);
  assert.equal(filas[2], "| F5-EURLEX | 3 | propietario | R | T57B | pendiente |");
  assert.deepEqual(d, ejemplo());
});

test("CLI en copia temporal: cadena de tres, bloque desactualizado y cotejo", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "tarjetas-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, "herramientas"));
  mkdirSync(join(cwd, "docs"));
  const guardar = (ruta, texto) => writeFileSync(join(cwd, ruta), texto);
  const ejecutar = orden => spawnSync(process.execPath, [fileURLToPath(new URL("../tarjetas.mjs", import.meta.url)), orden],
    { cwd, encoding: "utf8" });
  guardar("herramientas/carriles.json", JSON.stringify(mapa));
  assert.equal(ejecutar("comprobar").status, 1);
  assert.match(ejecutar("comprobar").stderr, /tarjetas.json/);
  guardar("herramientas/tarjetas.json", JSON.stringify(ejemplo()));
  guardar("plan.md", "- **T57B**: texto\n- **F5-EURLEX**: texto");
  const inicio = "antes\n<!-- tarjetas:inicio -->\n";
  const fin = "<!-- tarjetas:fin -->\ndespués\n";
  guardar("docs/PLANES.md", inicio + fin);
  assert.equal(ejecutar("siguientes").stdout.trim(), "F5-EURLEX");
  assert.equal(ejecutar("comprobar").status, 1);
  assert.equal(ejecutar("tabla").status, 0);
  assert.equal(readFileSync(join(cwd, "docs/PLANES.md"), "utf8"), inicio + tablaMarkdown(ejemplo()) + "\n" + fin);
  assert.equal(ejecutar("comprobar").status, 0);
  guardar("plan.md", "");
  assert.equal(ejecutar("comprobar").status, 1);
  guardar("docs/PLANES.md", inicio + inicio + fin);
  assert.equal(ejecutar("tabla").status, 1);
});
