import assert from "node:assert/strict";
import test from "node:test";
import { huellaWeb } from "./verificar.mjs";
import {
  comprobarPuntuaciones, extraerPuntuaciones, puntuacionValida, rutasPuntuables, puntuarWeb, verificarPuertas,
} from "./mutacion-web.mjs";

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
  assert.deepEqual(rutasPuntuables(lote("src/a.ts"), new Set(["src/a.ts"]), ["src/*.ts"]),
    [{ tarjeta: "T01", ruta: "src/a.ts" }]);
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

const sinPuntuacion = ["Ignored", "CompileError", "RuntimeError"].map((status) => ({ status }));

test("85 % con estados mixtos pasa y las rutas dinámicas se mutan literalmente una vez", () => {
  const datos = informe(17, 20);
  datos.files["lib/a.ts"].mutants.push(...sinPuntuacion);
  datos.files["app/[id]/route.ts"] = { mutants: [{ status: "Killed" }] };
  const d = dobles(datos);
  puntuarWeb([...rutas, ...rutas, { tarjeta: "T02", ruta: "web/app/[id]/route.ts" }], "a", d);
  assert.deepEqual(d.pasadas, [["lib/a.ts", "app/[[]id[]]/route.ts"]]);
});

const ambas = [...rutas, { tarjeta: "T02", ruta: "web/lib/b.ts" }];

for (const [caso, mutants] of [["vacío", []], ["con estados excluidos", sinPuntuacion]]) {
  test(`el informe ${caso} bloquea la ruta aunque otra del lote alcance el 85 %`, () => {
    const datos = informe(17, 20);
    datos.files["lib/b.ts"] = { mutants };
    assert.throws(() => puntuarWeb(ambas, "a", dobles(datos)), {
      message: "T02 web/lib/b.ts: sin mutantes puntuables",
    });
  });
}

test("el núcleo admite null sin opciones", () => {
  assert.doesNotThrow(() => comprobarPuntuaciones(rutas, { [archivo]: null }));
  for (const valor of [null, 0, 85, 100]) assert.equal(puntuacionValida(valor), true);
  for (const valor of [undefined, -1, 101, NaN, "85"]) assert.equal(puntuacionValida(valor), false);
});

test("el informe distingue rutas no puntuables, inválidas y puntuaciones con Timeout y NoCoverage", () => {
  for (const informe of [null, {}, { files: [] }, { files: "texto" }]) {
    assert.throws(() => extraerPuntuaciones(informe), /informe Stryker sin objeto files/);
  }
  const puntuaciones = extraerPuntuaciones({ files: {
    "a.ts": { mutants: [{ status: "Timeout" }, { status: "NoCoverage" }] },
    "b.ts": { mutants: [] },
    "c.ts": null,
    "d.ts": { mutants: [null] },
  } });
  assert.equal(Object.getPrototypeOf(puntuaciones), null);
  assert.deepEqual({ ...puntuaciones }, { "a.ts": 50, "b.ts": null });
});

test("agrega el rechazo por null y el diagnóstico de los datos inválidos de la nueva pasada", () => {
  const datos = informe(0, 0);
  datos.files["lib/b.ts"] = { mutants: [{ status: "Desconocido" }] };
  const d = dobles(datos);
  d.guardar("a", { "web/lib/b.ts": null });
  assert.throws(() => puntuarWeb(ambas, "a", d), {
    message: "T01 web/lib/a.ts: sin mutantes puntuables\nT02 web/lib/b.ts: sin datos válidos en el informe Stryker",
  });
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
  datos.files["lib/b.ts"] = { mutants: [{ status: "Killed" }] };
  const d = dobles(datos);
  puntuarWeb(rutas, "a", d);
  puntuarWeb(ambas, "a", d);
  puntuarWeb(ambas, "a", d);
  assert.deepEqual(d.pasadas, [["lib/a.ts"], ["lib/b.ts"]]);
});

test("repite solo la ruta con null, falla si sigue sin puntuación y reutiliza la recuperación", () => {
  const datos = informe(0, 1);
  datos.files["lib/b.ts"] = { mutants: [] };
  const d = dobles(datos);
  d.guardar("a", { [archivo]: 85, "web/lib/b.ts": null });
  for (let intento = 0; intento < 2; intento++) {
    assert.throws(() => puntuarWeb(ambas, "a", d), {
      message: "T02 web/lib/b.ts: sin mutantes puntuables",
    });
  }
  datos.files["lib/b.ts"].mutants.push({ status: "Killed" });
  puntuarWeb(ambas, "a", d);
  assert.equal(d.leer("a")["web/lib/b.ts"], 100);
  puntuarWeb(ambas, "a", d);
  assert.deepEqual(d.pasadas, [["lib/b.ts"], ["lib/b.ts"], ["lib/b.ts"]]);
});

test("sin rutas omite la pasada y con comas rechaza el patrón", () => {
  const d = dobles(informe(17, 20));
  puntuarWeb([], "a", d);
  assert.equal(d.leer("a"), undefined);
  assert.throws(() => puntuarWeb([{ tarjeta: "T01", ruta: "web/lib/a,b.ts" }], "a", d),
    /Stryker no admite comas en --mutate: lib\/a,b\.ts/);
  assert.deepEqual(d.pasadas, []);
});

test("lote mixto ejecuta ambas puertas, sin web solo la del núcleo", () => {
  const llamadas = [];
  const nucleo = ({ soloWeb }) => llamadas.push({ soloWeb });
  const web = () => llamadas.push("web");
  verificarPuertas(lote(archivo, "src/a.ts"), nucleo, web);
  verificarPuertas(lote("src/a.ts"), nucleo, web);
  verificarPuertas(lote(archivo), nucleo, web);
  assert.deepEqual(llamadas, [{ soloWeb: false }, "web", { soloWeb: false }, { soloWeb: true }, "web"]);
});
