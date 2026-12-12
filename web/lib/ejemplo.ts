import { readFile } from "node:fs/promises";
import path from "node:path";
import { decodificar } from "./chat/flujo";
import { citasDe, foliar } from "./chat/folios";
import { leerBloque } from "./boe/normas";
import { actualizacion } from "./boe/copia";

export async function leerEjemplo() {
  const registro = await readFile(path.join(process.cwd(), "fixtures", "chat-respuesta.sse"));
  const resultado = decodificar()(registro);
  if (resultado?.kind !== "answer") return;
  const folios = foliar(resultado);
  const primerFolio = folios[0];
  if (!primerFolio) return;
  const { norma, block, version, refDate } = primerFolio.evidencia;
  const frases = resultado.audit.sentences
    .filter((f) => f.kind === "ok")
    .flatMap((f) => {
      const cita = citasDe(f, folios).find((c) => c.numero === primerFolio.numero)?.cita;
      if (!cita) return [];
      return [{ cita, afirmacion: f.text.split("«" + cita + "»")[0].trim() }];
    });
  const [bloque, sello] = await Promise.all([
    leerBloque(norma.id, block.blockId),
    actualizacion(norma.id),
  ]);
  if (!bloque || !frases.length) return;
  // El navegador público no necesita el identificador de conversación de la grabación.
  return {
    id: norma.id,
    titulo: norma.titulo,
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
