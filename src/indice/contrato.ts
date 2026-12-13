// NUEVO-PORQUE: compartir con la web el contrato versionado de búsqueda por fecha jurídica.
import { z } from 'zod';

export const consultaIndice = z.strictObject({
  texto: z.string().trim().min(1),
  fecha: z.iso.date(),
  limite: z.int().min(1).max(50),
});

const campo = z.string().min(1);
const articuloIndice = z.strictObject({
  normaId: campo,
  blockId: campo,
  version: campo,
  parte: z.int().positive(),
  pasaje: campo,
  vigenteDesde: z.iso.date(),
  vigenteHasta: z.iso.date().nullable(),
  copiaDerogada: z.boolean(),
  marcaCopia: campo,
});

export const respuestaIndice = z.strictObject({
  version: z.literal(1),
  resultados: z.array(articuloIndice),
});

export type ConsultaIndice = z.infer<typeof consultaIndice>;
/** copiaDerogada refleja la norma en la copia, no a la fecha consultada.
 * marcaCopia corresponde a norma_copy_updated_at. El pasaje solo sirve para localizar el artículo. */
export type ArticuloIndice = z.infer<typeof articuloIndice>;
export type RespuestaIndice = z.infer<typeof respuestaIndice>;
