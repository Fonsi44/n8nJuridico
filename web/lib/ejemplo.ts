import { readFile } from "node:fs/promises";
import path from "node:path";
import { decodificar } from "./chat/flujo";
import { citasDe, foliar } from "./chat/folios";
import { leerBloque } from "./boe/normas";
import { actualizacion, dia } from "./boe/copia";
import type { Frase } from "./chat/contrato";
import type { Folio } from "./chat/folios";
import { referenciaDe } from "./chat/referencia";

async function abstencionGrabada() {
  const registro = await readFile(path.join(process.cwd(), "fixtures", "chat-abstencion-auditoria.sse"));
  const final = decodificar()(registro);
  if (final?.kind !== "abstention" || final.reason !== "auditoria") return;
  const candidatas = await Promise.all(
    final.candidates.map(async ({ id, titulo }) => ({ id, titulo, sello: await actualizacion(id) })),
  );
  return {
    mensaje: final.message,
    intentos: final.tried.map((i) => i.terms),
    candidatas,
    avisos: final.notices,
  };
}

// La demostración editorial solo se publica con el único folio y las cuatro frases
// auditadas que le corresponden. Nunca se muestra una respuesta parcial como íntegra.
function pasaje(f: Frase, folio: Folio) {
  if (f.kind !== "ok") throw new Error("La grabación contiene otra clase de frase.");
  const cita = citasDe(f, [folio])[0]?.cita;
  const { version, ref } = folio.evidencia;
  const final = "«" + cita + "» [" + ref + "]";
  const parrafo = version.text.split("\n").find((p) => cita && p.includes(cita));
  if (!cita || !parrafo || !f.text.endsWith(final))
    throw new Error("Revise el literal y su procedencia.");
  const inicio = parrafo.indexOf(cita);
  const antes = parrafo.slice(0, inicio);
  const despues = parrafo.slice(inicio + cita.length);
  return {
    afirmacion: f.text.slice(0, -final.length).trim(),
    original: f.text.slice(0, -(" [" + ref + "]").length),
    antes,
    cita,
    despues,
  };
}

const temas = [
  ["libremente pactada", "Pacto inicial"],
  ["prorrogará obligatoriamente", "Prórroga"],
  ["persona jurídica", "Persona jurídica"],
  ["treinta días", "Preaviso"],
] as const;

function frasesDe(grabadas: Frase[], folio: Folio) {
  if (grabadas.length !== temas.length) throw new Error("Cambió la grabación del ejemplo.");
  return grabadas.map((frase, i) => {
    const datos = pasaje(frase, folio);
    const [clave, tema] = temas[i];
    if (!datos.cita.includes(clave)) throw new Error("Revise los temas de la grabación.");
    return { ...datos, tema };
  });
}

export async function leerEjemplo() {
  const registro = await readFile(path.join(process.cwd(), "fixtures", "chat-respuesta.sse"));
  const resultado = decodificar()(registro);
  if (resultado?.kind !== "answer") return;
  const folios = foliar(resultado);
  const primerFolio = folios[0];
  if (folios.length !== 1 || !primerFolio) return;
  const { norma, block, version, refDate } = primerFolio.evidencia;
  const frases = frasesDe(resultado.audit.sentences, primerFolio);
  const [bloque, sello, abstencion] = await Promise.all([
    leerBloque(norma.id, block.blockId),
    actualizacion(norma.id),
    abstencionGrabada().catch(() => undefined),
  ]);
  if (!bloque || !frases.length) return;
  // El navegador público no necesita el identificador de conversación de la grabación.
  return {
    abstencion,
    referencia: referenciaDe(primerFolio.evidencia),
    id: norma.id,
    titulo: norma.titulo,
    consolidacion: dia(norma.fechaActualizacion),
    epigrafe: version.text.split("\n")[0],
    bloque: block.blockId,
    sello,
    frases,
    version,
    refDate,
    versiones: bloque.versiones,
    avisos: resultado.notices,
  };
}
export type EjemploReal = NonNullable<Awaited<ReturnType<typeof leerEjemplo>>>;
