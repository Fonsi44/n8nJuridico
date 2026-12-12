// NUEVO-PORQUE: el chat y el evaluador solo consultan la copia local del BOE.
import type { Pool } from 'pg';
import { createPgCacheRepo } from '../../cache/repo';
import type { NormaMeta } from '../../domain/types';
import { SourceUnavailableError, type SourceConnector } from '../types';
import { rankNormas } from './parse';

function terminos(valores: string[]) {
  return valores.map(valor => valor.replace(/[¿?¡!"]/g, '').trim()).filter(Boolean);
}

export function createLocalBoeConnector(pool: Pool): SourceConnector {
  const marcaVigente = `
    FROM boe_copy_checkpoint c JOIN boe_trozos_marca m ON m.started_at >= c.started_at
  `;
  const repo = createPgCacheRepo(pool);

  async function leer(id: string) {
    // getCopiaNorma valida ficha y bloques en una misma lectura, sin caducidad por TTL.
    const copia = await repo.getCopiaNorma!('boe', id, new Date(0));
    if (!copia || !(await pool.query('SELECT 1 ' + marcaVigente)).rowCount) {
      throw new SourceUnavailableError('boe', 503);
    }
    return copia;
  }

  return {
    source: 'boe',
    async search({ tituloWords, textoPhrases }, limit) {
      const titulo = terminos(tituloWords).join(' ');
      const frases = terminos(textoPhrases);
      const filtros: string[] = [];
      const valores: string[] = [];
      if (titulo) {
        valores.push(titulo);
        filtros.push("d.titulo_tsv @@ plainto_tsquery('es_unaccent', $1)");
      }
      // Cada frase puede aparecer en un trozo distinto, nunca a caballo entre dos trozos.
      // Calcula los ids una vez por frase. Un EXISTS correlacionado repetía el GIN por cada título.
      for (const frase of frases) {
        const n = valores.push(frase);
        filtros.push(`d.doc_id = ANY(ARRAY(
          SELECT DISTINCT t.norma_id FROM boe_trozos t
          WHERE t.tsv @@ phraseto_tsquery('es_unaccent', $${n})
        ))`);
      }
      // Una sola instantánea distingue cero resultados de la ausencia de una marca válida.
      const { rows: [fila] } = await pool.query<{ normas: NormaMeta[] }>(`
        SELECT ARRAY(
          SELECT d.metadata FROM source_docs d
          WHERE d.source = 'boe' AND d.copy_updated_at = d.source_updated_at
            AND ${filtros.join(' AND ') || 'FALSE'}
          ORDER BY d.doc_id
        ) AS normas ${marcaVigente}
      `, valores);
      if (!fila) throw new SourceUnavailableError('boe', 503);
      return rankNormas(fila.normas).slice(0, limit);
    },
    async getIndex(id) {
      return (await leer(id)).blocks.map(({ blockId, titulo }) => ({ blockId, titulo }));
    },
    async getBlock(id, blockId) {
      const block = (await leer(id)).blocks.find(b => b.blockId === blockId);
      if (!block) throw new SourceUnavailableError('boe', 503);
      return block;
    },
    async getMetadata(id) {
      return (await leer(id)).norma;
    },
    async getFullText(id) {
      return (await leer(id)).blocks;
    },
  };
}
