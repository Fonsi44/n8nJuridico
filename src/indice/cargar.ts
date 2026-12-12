// NUEVO-PORQUE: reconstruye el índice textual de la copia sin publicar tandas a medias.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { hoyEnMadrid } from '../server/deps';
import { crearTrozador, type BloqueParaIndice } from './trozos';

export async function cargarIndice(pool: pg.Pool): Promise<number> {
  const trocear = crearTrozador(hoyEnMadrid());
  const client = await pool.connect();
  let total = 0;
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ');
    // La marca y el cursor comparten instantánea. Postgres conserva los microsegundos de la marca.
    const marca = await client.query(`
      INSERT INTO boe_trozos_marca (started_at)
      SELECT started_at FROM boe_copy_checkpoint
      ON CONFLICT (singleton) DO UPDATE SET started_at = EXCLUDED.started_at
    `);
    if (!marca.rowCount) throw new Error('Falta la marca de la copia del BOE');
    await client.query('DELETE FROM boe_trozos');
    await client.query(`
      DECLARE copia NO SCROLL CURSOR FOR
      SELECT d.doc_id AS "normaId", b.block_id AS "blockId", d.metadata->>'titulo' AS "tituloNorma",
             b.titulo AS "tituloBloque", COALESCE(d.metadata->'derogada' = 'true'::jsonb, false) AS derogada,
             b.versions, d.copy_updated_at AS norma_copy_updated_at
      FROM source_docs d JOIN source_blocks b USING (source, doc_id)
      WHERE d.source = 'boe' AND d.copy_updated_at = d.source_updated_at AND b.copy_position IS NOT NULL
      ORDER BY d.doc_id COLLATE "C", b.copy_position, b.block_id COLLATE "C"
    `);
    for (;;) {
      const { rows } = await client.query<BloqueParaIndice & { norma_copy_updated_at: string }>('FETCH FORWARD 512 FROM copia');
      if (!rows.length) break;
      const trozos = rows.flatMap(bloque => trocear(bloque).map(trozo => ({
        ...trozo, norma_copy_updated_at: bloque.norma_copy_updated_at,
      })));
      await client.query(`
        INSERT INTO boe_trozos (id, norma_id, block_id, parte, texto, sha256, norma_copy_updated_at)
        SELECT id, "normaId", "blockId", parte, texto, sha256, norma_copy_updated_at
        FROM json_to_recordset($1) AS t(id text, "normaId" text, "blockId" text, parte int, texto text, sha256 text, norma_copy_updated_at text)
      `, [JSON.stringify(trozos)]);
      total += trozos.length;
    }
    await client.query('COMMIT');
    return total;
  } finally {
    // Al descartar la conexión también se revierte cualquier transacción que no llegó a COMMIT.
    client.release(true);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Falta DATABASE_URL');
  const pool = new pg.Pool({ connectionString });
  try {
    console.log('Trozos cargados:', await cargarIndice(pool));
  } finally {
    await pool.end();
  }
}
