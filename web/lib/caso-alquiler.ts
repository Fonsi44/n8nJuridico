import { indiceVersion, referenciaVersion, rutaRedaccion } from "./boe/articulo";
import { enlaceBOE, fecha } from "./fecha";
import type { EjemploReal } from "./ejemplo";

export type CasoAlquiler = Readonly<{
  titulo: string;
  borrador: string;
  cita: string;
  referencia: string;
  publicacion: string;
  vigencia: string;
  disposicion: string;
  consolidacion: string;
  sello: string | null;
  fuente: string;
  enlaceBOE: string;
  rutaFijada?: string;
  limite: string;
  pendientes: readonly string[];
}>;

const pendientes = Object.freeze([
  "¿Cuándo se firmó el contrato y cuándo se puso la vivienda a disposición del arrendatario?",
  "¿De qué fechas son la notificación y el escrito?",
  "¿Qué fecha debe tomarse como referencia y por qué?",
  "¿Es el arrendador una persona física o jurídica?",
  "¿Se cumplen las condiciones de la prórroga?",
  "¿Hay alguna regla transitoria aplicable?",
]);

function citaGrabada({ id, bloque, refDate, version, frases }: EjemploReal) {
  if (
    id !== "BOE-A-1994-26003" ||
    bloque !== "a9" ||
    refDate !== "2026-12-12" ||
    version.idNorma !== "BOE-A-2026-20823" ||
    version.fechaPublicacion !== "2026-10-07" ||
    version.fechaVigencia !== "2026-10-08"
  )
    return;
  const candidatas = frases.filter((f) => f.tema === "Persona jurídica");
  if (candidatas.length !== 1) return;
  const { cita } = candidatas[0];
  if (cita !== "o de siete años si el arrendador fuese persona jurídica") return;
  if (version.text.split(cita).length === 2) return cita;
}

export function casoAlquiler(datos: EjemploReal): CasoAlquiler | undefined {
  const cita = citaGrabada(datos);
  if (!cita) return;
  const { version, id, bloque } = datos;
  const clave = { redaccion: version.fechaVigencia, fijada: version.idNorma };
  const candidata = referenciaVersion(datos.versiones, clave);
  const coincide = candidata && indiceVersion([candidata], version) === 0;
  return Object.freeze({
    titulo: "Asunto ficticio 024 · Alquiler de vivienda",
    borrador: "El contrato dura siempre siete años",
    cita,
    referencia: datos.refDate,
    publicacion: version.fechaPublicacion,
    vigencia: version.fechaVigencia,
    disposicion: version.idNorma,
    consolidacion: datos.consolidacion,
    sello: datos.sello,
    fuente: "Artículo 9 de la Ley 29/1994 · BOE",
    enlaceBOE: enlaceBOE(id) + "#a9",
    ...(coincide ? { rutaFijada: rutaRedaccion(id, bloque, clave) } : {}),
    limite: "La cita no respalda la palabra “siempre”. Queda por revisar qué régimen corresponde.",
    pendientes,
  });
}

export const credito = "Fuente: Agencia Estatal Boletín Oficial del Estado";
export const sinSello = "Fecha de la copia no disponible";
export const sinRuta = "No se pudo identificar esta redacción en la copia";
export const advertencia =
  "La coincidencia se comprobó al cargar la portada. El enlace no garantiza que se conserve el texto.";

export function fechasInforme(caso: CasoAlquiler) {
  return [
    ["Publicación", caso.publicacion],
    ["Inicio de vigencia de la redacción", caso.vigencia],
    ["Referencia de la grabación", caso.referencia],
    ["Consolidación grabada", caso.consolidacion],
    ["Actualización de la copia de la norma", caso.sello],
  ] as const;
}

export function textoInforme(caso: CasoAlquiler): string {
  return [
    caso.titulo,
    "",
    "Borrador",
    `«${caso.borrador}»`,
    "",
    "Cita literal",
    `«${caso.cita}»`,
    "",
    caso.limite,
    "",
    "Procedencia y fechas",
    caso.fuente,
    "Disposición de la redacción · " + caso.disposicion,
    ...fechasInforme(caso).map(([rotulo, iso]) => (iso ? rotulo + " · " + fecha(iso) : sinSello)),
    credito,
    "Consultar el artículo en el BOE · " + caso.enlaceBOE,
    ...(caso.rutaFijada
      ? ["Abrir esta redacción en la copia (ruta relativa) · " + caso.rutaFijada, advertencia]
      : [sinRuta]),
    "",
    "Preguntas pendientes",
    ...caso.pendientes.map((pregunta) => "- " + pregunta),
    "",
  ].join("\n");
}
