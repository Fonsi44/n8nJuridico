// NUEVO-PORQUE: localizar artículos por su redacción a fecha jurídica sin consultar el índice del chat.
import type { Pool } from 'pg';
import { SourceUnavailableError } from '../sources/types';
import { consultaIndice, respuestaIndice, type ConsultaIndice, type RespuestaIndice } from './contrato';

/** Para citar hay que recuperar el texto de la copia a la fecha jurídica. */
export async function buscarEnIndice(pool: Pool, consulta: ConsultaIndice): Promise<RespuestaIndice> {
  const { texto, fecha, limite } = consultaIndice.parse(consulta);
  // plainto_tsquery exige los términos significativos sin interpretar operadores del usuario.
  // EXISTS y ARRAY comparten instantánea: sin carga no hay fila, sin coincidencias hay lista vacía.
  const { rows: [fila] } = await pool.query<{ resultados: unknown[] }>(`
    WITH busqueda AS (SELECT plainto_tsquery('es_unaccent', $1) AS q),
    articulos AS (
      SELECT DISTINCT ON (t.norma_id, t.block_id)
        t.norma_id AS "normaId", t.block_id AS "blockId", t.version, t.parte,
        t.texto AS pasaje, t.vigente_desde AS "vigenteDesde", t.vigente_hasta AS "vigenteHasta",
        t.derogada AS "copiaDerogada", t.norma_copy_updated_at AS "marcaCopia",
        ts_rank_cd(t.tsv, q) AS rango
      FROM boe_trozos_versiones t
      JOIN source_docs d ON d.source = 'boe' AND d.doc_id = t.norma_id
        AND d.copy_updated_at = t.norma_copy_updated_at
        AND d.copy_updated_at = d.source_updated_at
      CROSS JOIN busqueda
      WHERE t.tsv @@ q AND t.vigente_desde <= $2::date
        AND (t.vigente_hasta IS NULL OR t.vigente_hasta > $2::date)
      ORDER BY t.norma_id, t.block_id, rango DESC, t.parte, t.id
    )
    SELECT ARRAY(
      SELECT to_jsonb(a) - 'rango' FROM articulos a
      ORDER BY rango DESC, "normaId", "blockId"
      LIMIT $3
    ) AS resultados
    WHERE EXISTS (SELECT FROM boe_trozos_versiones)
  `, [texto, fecha, limite]);
  if (!fila) throw new SourceUnavailableError('boe', 503);
  return respuestaIndice.parse({ version: 1, resultados: fila.resultados });
}
