import { beforeAll, expect, test, vi } from "vitest";
import { leerEjemplo, type EjemploReal } from "../lib/ejemplo";
import { casoAlquiler, textoInforme } from "../lib/caso-alquiler";

vi.mock("../lib/boe/normas", () => ({ leerBloque: async () => ({ versiones: [] }) }));
vi.mock("../lib/boe/copia", async (original) => ({
  ...(await original<typeof import("../lib/boe/copia")>()),
  actualizacion: async () => "2026-12-14",
}));

let datos: EjemploReal;
beforeAll(async () => {
  const grabacion = await leerEjemplo();
  if (!grabacion?.abstencion) throw Error("Faltan las grabaciones");
  datos = { ...grabacion, versiones: [grabacion.version] };
});

const cita = "o de siete años si el arrendador fuese persona jurídica";
const ruta = "/normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo";
const esperado = `Asunto ficticio 024 · Alquiler de vivienda

Borrador
«El contrato dura siempre siete años»

Cita literal
«o de siete años si el arrendador fuese persona jurídica»

La cita no respalda la palabra “siempre”. Queda por revisar qué régimen corresponde.

Procedencia y fechas
Artículo 9 de la Ley 29/1994 · BOE
Disposición de la redacción · BOE-A-2026-20823
Publicación · 7 de octubre de 2026
Inicio de vigencia de la redacción · 8 de octubre de 2026
Referencia de la grabación · 12 de diciembre de 2026
Consolidación grabada · 13 de noviembre de 2026
Actualización de la copia de la norma · 14 de diciembre de 2026
Fuente: Agencia Estatal Boletín Oficial del Estado
Consultar el artículo en el BOE · https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9
Abrir esta redacción en la copia (ruta relativa) · /normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo
La coincidencia se comprobó al cargar la portada. El enlace no garantiza que se conserve el texto.

Preguntas pendientes
- ¿Cuándo se firmó el contrato y cuándo se puso la vivienda a disposición del arrendatario?
- ¿De qué fechas son la notificación y el escrito?
- ¿Qué fecha debe tomarse como referencia y por qué?
- ¿Es el arrendador una persona física o jurídica?
- ¿Se cumplen las condiciones de la prórroga?
- ¿Hay alguna regla transitoria aplicable?
`;

test("proyecta solo la ficha fija y entrega sus bytes UTF-8 con un LF final", () => {
  const caso = casoAlquiler({ ...datos, frases: datos.frases.toReversed() });
  if (!caso) throw Error("Falta la muestra");
  expect(Object.keys(caso).sort()).toEqual([
    "borrador",
    "cita",
    "consolidacion",
    "disposicion",
    "enlaceBOE",
    "fuente",
    "limite",
    "pendientes",
    "publicacion",
    "referencia",
    "rutaFijada",
    "sello",
    "titulo",
    "vigencia",
  ]);
  expect(Object.isFrozen(caso)).toBe(true);
  expect(Object.isFrozen(caso.pendientes)).toBe(true);
  expect(caso.rutaFijada).toBe(ruta);
  expect(Buffer.from(textoInforme(caso))).toEqual(Buffer.from(esperado));
});

test.each([
  ["id", "BOE-A-1994-26004"],
  ["bloque", "a10"],
  ["refDate", "2026-12-11"],
])("se retira si cambia %s", (campo, valor) => {
  expect(casoAlquiler({ ...datos, [campo]: valor })).toBeUndefined();
});

test.each([
  ["idNorma", "BOE-A-2026-20824"],
  ["fechaPublicacion", "2026-10-06"],
  ["fechaVigencia", "2026-10-09"],
  ["text", "Falta el pasaje"],
  ["text", cita + cita],
])("se retira si la grabación cambia %s a %s", (campo, valor) => {
  const version = { ...datos.version, [campo]: valor };
  expect(casoAlquiler({ ...datos, version, versiones: [version] })).toBeUndefined();
});

test("exige un único tema y su literal exacto aunque otro pasaje también sea único", () => {
  const [otra, , elegida] = datos.frases;
  expect(elegida.cita).toBe(cita);
  for (const frases of [
    [],
    datos.frases.filter((f) => f !== elegida),
    [{ ...elegida, tema: otra.tema }],
    [elegida, elegida],
    [elegida, { ...elegida, cita: "" }],
    [{ ...elegida, cita: "" }],
    [{ ...elegida, cita: otra.cita }],
  ])
    expect(casoAlquiler({ ...datos, frases })).toBeUndefined();
});

test("la clave única funciona en cualquier orden, aunque haya una versión posterior", () => {
  const v = datos.version;
  const posterior = { ...v, fechaVigencia: "2026-12-13" };
  const otra = { ...v, idNorma: "BOE-A-2026-20825" };
  for (const versiones of [
    [otra, v, posterior],
    [posterior, otra, v],
    [v, posterior],
  ]) {
    expect(casoAlquiler({ ...datos, versiones })?.rutaFijada).toBe(ruta);
  }
});

test("una copia ausente, ambigua o diferente solo retira el enlace", () => {
  const v = datos.version;
  const distinto = { ...v, text: v.text + " Otra frase." };
  for (const versiones of [
    [],
    [v, { ...v }],
    [distinto, v],
    [distinto],
    [{ ...v, fechaPublicacion: "2026-10-06" }],
    [{ ...v, fechaVigencia: "2026-12-13" }],
  ]) {
    const caso = casoAlquiler({ ...datos, versiones, sello: null });
    if (!caso) throw Error("Se perdió la grabación");
    expect(caso).not.toHaveProperty("rutaFijada");
    expect(caso.sello).toBeNull();
    expect(caso.cita).toBe(cita);
    expect(textoInforme(caso)).toBe(
      esperado
        .replace(
          "Actualización de la copia de la norma · 14 de diciembre de 2026",
          "Fecha de la copia no disponible",
        )
        .replace(
          /Abrir esta redacción.*\nLa coincidencia.*/,
          "No se pudo identificar esta redacción en la copia",
        ),
    );
  }
});
