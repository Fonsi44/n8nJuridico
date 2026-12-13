import { z } from 'zod';

export const ambitos = ['nacional', 'autonomico', 'local'] as const;
export const identificador = z.string().min(1).refine(valor => valor === valor.trim());

const boletin = z.strictObject({
  fuente: identificador,
  version: identificador,
  confirmado: z.boolean(),
  fechas: z.array(z.iso.date()).refine(fechas => new Set(fechas).size === fechas.length),
});

const anual = z.strictObject({
  anio: z.int().min(1).max(9999),
  ccaa: identificador,
  municipio: identificador,
  version: identificador,
  nacional: boletin,
  autonomico: boletin,
  local: boletin,
}).refine(entrada => ambitos.every(ambito =>
  entrada[ambito].fechas.every(fecha => Number(fecha.slice(0, 4)) === entrada.anio)
));

// La edición no desambigua dos calendarios de la misma sede y año.
export const calendario = z.array(anual).refine(entradas => {
  const claves = entradas.map(({ anio, ccaa, municipio }) => JSON.stringify([anio, ccaa, municipio]));
  return new Set(claves).size === entradas.length;
});
export type Calendario = z.infer<typeof calendario>;
