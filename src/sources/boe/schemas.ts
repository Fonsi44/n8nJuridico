// NUEVO-PORQUE: valida las respuestas JSON del BOE antes de convertirlas a metadatos jurídicos.
import { z } from 'zod';

const descripcion = z.object({ texto: z.string() });
const indicador = z.enum(['S', 'N']);
const estado = z.object({ code: z.literal('200') });

const norma = z.object({
  identificador: z.string().min(1),
  titulo: z.string().min(1),
  rango: descripcion,
  ambito: descripcion,
  fecha_vigencia: z.string().nullish(),
  fecha_actualizacion: z.string().min(1),
  vigencia_agotada: indicador,
  url_eli: z.url().nullish(),
});

// Sin resultados, el BOE devuelve "data": "" en lugar de una lista vacía (comprobado el 2026-12-11).
export const searchSchema = z.object({ status: estado, data: z.union([z.array(norma), z.literal('').transform(() => [])]) });

export const metadataSchema = z.object({
  status: estado,
  data: z.tuple([norma.extend({
    fecha_derogacion: z.string().nullish(),
    estatus_derogacion: indicador.nullish(),
    estatus_anulacion: indicador,
  })]),
});
