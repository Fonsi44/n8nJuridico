// NUEVO-PORQUE: reconstruir el índice histórico sin publicar tandas parciales ni alterar el chat.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { hoyEnMadrid } from '../server/deps';
import { crearTrozador, type BloqueParaIndice } from './trozos';

type BloqueCopiado = BloqueParaIndice & { marca: string };

export async function cargarIndiceVersiones(pool: pg.Pool): Promise<number> {
  const trocear = crearTrozador(hoyEnMadrid(), 'todas');
  const client = await pool.connect();
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    await client.query('DELETE FROM boe_trozos_versiones');
    await client.query(`
      DECLARE historia NO SCROLL CURSOR FOR
      SELECT d.doc_id AS "normaId", b.block_id AS "blockId", d.metadata->>'titulo' AS "tituloNorma",
             b.titulo AS "tituloBloque", COALESCE(d.metadata->'derogada' = 'true'::jsonb, false) AS derogada,
             b.versions, d.copy_updated_at AS marca
      FROM source_docs d JOIN source_blocks b USING (source, doc_id)
      WHERE d.source = 'boe' AND d.copy_updated_at = d.source_updated_at AND b.copy_position IS NOT NULL
      ORDER BY d.doc_id COLLATE "C", b.copy_position, b.block_id COLLATE "C"
    `);
    let total = 0;
    for (;;) {
      const { rows } = await client.query<BloqueCopiado>('FETCH FORWARD 128 FROM historia');
      if (!rows.length) break;
      const partes = rows.flatMap(b => trocear(b).map(t => ({ ...t, marca: b.marca })));
      await client.query(`
        INSERT INTO boe_trozos_versiones
          (id, norma_id, block_id, version, parte, vigente_desde, vigente_hasta,
           texto, sha256, derogada, norma_copy_updated_at)
        SELECT id, "normaId", "blockId", version, parte, "vigenteDesde", "vigenteHasta",
               texto, sha256, derogada, marca
        FROM json_to_recordset($1) AS t(
          id text, "normaId" text, "blockId" text, version text, parte int,
          "vigenteDesde" date, "vigenteHasta" date, texto text, sha256 text, derogada boolean, marca text)
      `, [JSON.stringify(partes)]);
      total += partes.length;
    }
    await client.query('COMMIT');
    return total;
  } finally {
    // Descartar la conexión revierte la sustitución si no se alcanzó el COMMIT.
    client.release(true);
  }
}

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Falta DATABASE_URL');
  const pool = new pg.Pool({ connectionString });
  try {
    const total = await cargarIndiceVersiones(pool);
    process.stdout.write(`Trozos históricos cargados: ${total}\n`);
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
