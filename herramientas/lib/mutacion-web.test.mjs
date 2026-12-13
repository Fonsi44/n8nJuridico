import assert from "node:assert/strict";
import test from "node:test";
import { huellaWeb } from "./verificar.mjs";
import { rutasPuntuables, puntuarWeb, verificarPuertas } from "./mutacion-web.mjs";

const lote = (...rutas) => [{ tarjeta: "T01", rutas }];
const archivo = "web/lib/a.ts";
const rutas = [{ tarjeta: "T01", ruta: archivo }];
const informe = (detectados, total) => ({ files: {
  "lib/a.ts": { mutants: Array.from({ length: total }, (_, i) => ({ status: i < detectados ? "Killed" : "Survived" })) },
} });

test("aplica mutate de la punta en web/ con exclusiones y omite bajas y rutas ajenas", () => {
  const cambios = lote(archivo, "web/app/[id]/route.ts", "web/componentes/A.tsx", "web/lib/a.test.ts",
    "web/lib/b.d.ts", "web/app/page.tsx", "src/a.ts", "web/lib/borrado.ts");
  const finales = new Set(cambios[0].rutas.slice(0, -1));
  const mutate = ["lib/**/*.ts", "app/**/*.ts", "componentes/**/*.{ts,tsx}", "!**/*.test.*", "!**/*.d.ts"];
  assert.deepEqual(rutasPuntuables(cambios, finales, mutate, "web/").map(({ ruta }) => ruta), cambios[0].rutas.slice(0, 3));
});

function dobles(resultado) {
  const cache = new Map();
  const pasadas = [];
  return {
    pasadas, leer: (clave) => cache.get(clave), guardar: (clave, datos) => cache.set(clave, datos),
    mutar: (patrones) => { pasadas.push(patrones); return resultado; },
  };
}

test("84,9 % bloquea aunque el resto pase y se enumeran las rutas sin datos", () => {
  const datos = informe(849, 1000);
  datos.files["lib/b.ts"] = { mutants: [{ status: "Timeout" }] };
  const varias = [...rutas, { tarjeta: "T02", ruta: "web/lib/b.ts" }, { tarjeta: "T03", ruta: "web/lib/c.ts" }];
  assert.throws(() => puntuarWeb(varias, "a", dobles(datos)), /T01 web\/lib\/a.ts: por debajo del 85 %\nT03 web\/lib\/c.ts: sin datos/);
});

test("85 % y sin mutantes puntuables pasan, las rutas dinámicas se mutan literalmente una vez", () => {
  const datos = informe(17, 20);
  datos.files["app/[id]/route.ts"] = { mutants: [{ status: "Ignored" }, { status: "CompileError" }] };
  const d = dobles(datos);
  puntuarWeb([...rutas, ...rutas, { tarjeta: "T02", ruta: "web/app/[id]/route.ts" }], "a", d);
  assert.deepEqual(d.pasadas, [["lib/a.ts", "app/[[]id[]]/route.ts"]]);
});

test("la caché conserva rechazos y cambia al editar o borrar pruebas o cambiar la configuración", () => {
  const d = dobles(informe(0, 1));
  for (const [prueba, config] of [["a", "1"], ["a", "1"], ["b", "1"], ["", "1"], ["", "2"]]) {
    const arbol = config + "\tweb/stryker.config.json\n" + (prueba && prueba + "\tweb/pruebas/a.test.ts\n");
    assert.throws(() => puntuarWeb(rutas, huellaWeb(() => arbol, "punta"), d), /85 %/);
  }
  assert.equal(d.pasadas.length, 4);
});

test("solo muta lo que falta para la misma huella y no acepta datos ajenos a la pasada", () => {
  const datos = informe(17, 20);
  datos.files["lib/b.ts"] = { mutants: [] };
  const d = dobles(datos);
  const ambas = [...rutas, { tarjeta: "T02", ruta: "web/lib/b.ts" }];
  puntuarWeb(rutas, "a", d);
  puntuarWeb(ambas, "a", d);
  puntuarWeb(ambas, "a", d);
  assert.deepEqual(d.pasadas, [["lib/a.ts"], ["lib/b.ts"]]);
});

test("lote mixto ejecuta ambas puertas, sin web solo la del núcleo", () => {
  const llamadas = [];
  const nucleo = () => llamadas.push("núcleo");
  const web = () => llamadas.push("web");
  verificarPuertas(lote(archivo, "src/a.ts"), nucleo, web);
  verificarPuertas(lote("src/a.ts"), nucleo, web);
  assert.deepEqual(llamadas, ["núcleo", "web", "núcleo"]);
});
