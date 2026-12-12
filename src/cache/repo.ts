// NUEVO-PORQUE: persiste la caché de fuentes y valida sus datos en la frontera de lectura.
import type { Pool, PoolClient } from 'pg';
import { z } from 'zod';
import type { RepositorioCopiaBoe } from '../sources/boe/copia';
import { parseIsoDate, type Block, type NormaMeta, type SourceId } from '../domain/types';

export interface CacheRepo {
  getCopiaNorma?(source: SourceId, id: string, desde: Date): Promise<{ norma: NormaMeta; blocks: Block[] } | null>;
  getBlock(source: SourceId, normaId: string, blockId: string): Promise<{ block: Block; fetchedAt: Date } | null>;
  putBlock(block: Block): Promise<void>;
  getNorma(source: SourceId, id: string): Promise<{ meta: NormaMeta; fetchedAt: Date } | null>;
  putNorma(meta: NormaMeta, block?: Block): Promise<void>;
  getSearch(source: SourceId, queryHash: string): Promise<NormaMeta[] | null>;
  putSearch(source: SourceId, queryHash: string, results: NormaMeta[], ttlMs: number): Promise<void>;
}

const sourceId = z.literal('boe');
const isoDate = z.string().transform(parseIsoDate);
const normaMeta = z.object({
  source: sourceId,
  id: z.string(),
  titulo: z.string(),
  rango: z.string(),
  ambito: z.string(),
  fechaVigencia: isoDate.nullable(),
  vigenciaAgotada: z.boolean(),
  fechaDerogacion: isoDate.nullable(),
  derogada: z.boolean().optional(),
  anulada: z.boolean(),
  fechaActualizacion: z.string(),
  url: z.string(),
  urlEli: z.string().nullable(),
});
const blockData = z.object({
  source: sourceId,
  normaId: z.string(),
  blockId: z.string(),
  titulo: z.string(),
  versions: z.array(z.object({
    idNorma: z.string(),
    fechaPublicacion: isoDate,
    fechaVigencia: isoDate,
    text: z.string(),
  })),
});
const fetchedAt = z.date();
const searchResults = z.array(normaMeta);

const clocks = new WeakMap<CacheRepo, () => Date>();

export function cacheNow(repo: CacheRepo): Date {
  return clocks.get(repo)?.() ?? new Date();
}

export function sourceUpdateDate(stamp: string): Date | null {
  const iso = stamp.replace(
    /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/,
    '$1-$2-$3T$4:$5:$6.000Z',
  );
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) && date.toISOString() === iso ? date : null;
}

// source_updated_at conserva también las marcas compactas de las fichas anteriores.
const storedUpdate = String.raw`regexp_replace(source_docs.source_updated_at,
  '^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$', '\1-\2-\3T\4:\5:\6.000Z')`;
const canonicalUpdate = String.raw`^([+-]\d{6}|\d{4})-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{3}Z$`;

async function putPgBlock(db: Pool | PoolClient, block: Block): Promise<void> {
  await db.query(
    `INSERT INTO source_blocks (source, doc_id, block_id, titulo, versions)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (source, doc_id, block_id) DO UPDATE
     SET titulo = EXCLUDED.titulo, versions = EXCLUDED.versions, fetched_at = EXCLUDED.fetched_at`,
    [block.source, block.normaId, block.blockId, block.titulo, JSON.stringify(block.versions)],
  );
}

async function inPgNormaTransaction<T>(
  pool: Pool, meta: NormaMeta, write: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Toma el bloqueo antes de que el UPSERT obtenga su vista de los bloques de la norma.
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1), hashtext($2))', [meta.source, meta.id]);
    const written = await write(client);
    await client.query('COMMIT');
    return written;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function upsertPgNorma(client: PoolClient, meta: NormaMeta): Promise<boolean> {
  const { rows } = await client.query(
    `WITH accepted AS (
       INSERT INTO source_docs (source, doc_id, metadata, source_updated_at)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (source, doc_id) DO UPDATE
       SET metadata = EXCLUDED.metadata, fetched_at = EXCLUDED.fetched_at, source_updated_at = EXCLUDED.source_updated_at
       WHERE source_docs.source_updated_at = EXCLUDED.source_updated_at
         OR $5::timestamptz >= (
           SELECT CASE WHEN stamp ~ '${canonicalUpdate}' AND pg_input_is_valid(stamp, 'timestamptz')
                       THEN stamp::timestamptz ELSE '-infinity'::timestamptz END
           FROM (VALUES (${storedUpdate})) AS previous(stamp)
         )
       RETURNING 1
     ), obsolete AS (
       DELETE FROM source_blocks
       WHERE source = $1 AND doc_id = $2 AND EXISTS (SELECT FROM accepted) AND COALESCE(
         (SELECT source_updated_at <> $4 FROM source_docs WHERE source = $1 AND doc_id = $2),
         $5::timestamptz IS NULL OR fetched_at < $5::timestamptz
       )
     )
     SELECT 1 FROM accepted`,
    [meta.source, meta.id, JSON.stringify(meta), meta.fechaActualizacion, sourceUpdateDate(meta.fechaActualizacion)],
  );
  return rows.length > 0;
}

async function putPgNorma(pool: Pool, meta: NormaMeta, block?: Block): Promise<void> {
  await inPgNormaTransaction(pool, meta, async client => {
    if (await upsertPgNorma(client, meta) && block) await putPgBlock(client, block);
  });
}

export function createPgBoeCopyRepo(pool: Pool): RepositorioCopiaBoe {
  return {
    async fechaUltimaCopia() {
      const { rows: [row] } = await pool.query<{ started_at: Date }>(
        'SELECT started_at FROM boe_copy_checkpoint WHERE singleton',
      );
      return row?.started_at ?? null;
    },
    async revisionCopiada(id) {
      const { rows: [row] } = await pool.query<{ copy_updated_at: string }>(
        `SELECT copy_updated_at FROM source_docs
         WHERE source = 'boe' AND doc_id = $1 AND source_updated_at = copy_updated_at`, [id],
      );
      return row?.copy_updated_at ?? null;
    },
    guardar: (meta, bloques) => inPgNormaTransaction(pool, meta, async client => {
      if (!await upsertPgNorma(client, meta)) return false;
      const clave = [meta.source, meta.id];
      await client.query('DELETE FROM source_blocks WHERE source = $1 AND doc_id = $2', clave);
      await client.query(
        `INSERT INTO source_blocks (source, doc_id, block_id, titulo, versions, copy_position)
         SELECT $1, $2, block_id, titulo, versions, posicion
         FROM jsonb_to_recordset($3::jsonb) AS b(block_id text, titulo text, versions jsonb, posicion integer)`,
        [...clave, JSON.stringify(bloques.map(({ blockId, titulo, versions }, posicion) => ({
          block_id: blockId, titulo, versions, posicion,
        })))],
      );
      await client.query(
        'UPDATE source_docs SET copy_updated_at = $3 WHERE source = $1 AND doc_id = $2',
        [...clave, meta.fechaActualizacion],
      );
      return true;
    }),
    async marcarCopia(inicio) {
      await pool.query(
        `INSERT INTO boe_copy_checkpoint (started_at) VALUES ($1)
         ON CONFLICT (singleton) DO UPDATE
         SET started_at = GREATEST(boe_copy_checkpoint.started_at, EXCLUDED.started_at)`, [inicio],
      );
    },
    async bytesDisco() {
      const { rows: [row] } = await pool.query<{ bytes: string }>(
        "SELECT pg_total_relation_size('source_docs') + pg_total_relation_size('source_blocks') AS bytes",
      );
      return Number(row!.bytes);
    },
  };
}

export function createPgCacheRepo(pool: Pool): CacheRepo {
  return {
    async getCopiaNorma(source, id, desde) {
      // Una sola vista MVCC para ficha, texto y punto de avance.
      const { rows: [row] } = await pool.query<{ metadata: unknown; blocks: unknown }>(
        `SELECT d.metadata, ARRAY(
           SELECT jsonb_build_object('source', $1::text, 'normaId', $2::text,
             'blockId', b.block_id, 'titulo', b.titulo, 'versions', b.versions)
           FROM source_blocks b
           WHERE b.source = d.source AND b.doc_id = d.doc_id AND b.copy_position IS NOT NULL
           ORDER BY b.copy_position
         ) AS blocks
         FROM source_docs d
         JOIN boe_copy_checkpoint c ON c.singleton AND c.started_at > $3 AND c.started_at <= now()
         WHERE d.source = $1 AND d.doc_id = $2 AND d.source_updated_at = d.copy_updated_at`,
        [source, id, desde],
      );
      return row ? { norma: normaMeta.parse(row.metadata), blocks: blockData.array().parse(row.blocks) } : null;
    },
    async getBlock(source, normaId, blockId) {
      const { rows: [row] } = await pool.query<{ titulo: unknown; versions: unknown; fetched_at: unknown }>(
        'SELECT titulo, versions, fetched_at FROM source_blocks WHERE source = $1 AND doc_id = $2 AND block_id = $3',
        [source, normaId, blockId],
      );
      return row ? {
        block: blockData.parse({ source, normaId, blockId, titulo: row.titulo, versions: row.versions }),
        fetchedAt: fetchedAt.parse(row.fetched_at),
      } : null;
    },
    putBlock: block => putPgBlock(pool, block),
    async getNorma(source, id) {
      const { rows: [row] } = await pool.query<{ metadata: unknown; fetched_at: unknown }>(
        'SELECT metadata, fetched_at FROM source_docs WHERE source = $1 AND doc_id = $2',
        [source, id],
      );
      return row ? { meta: normaMeta.parse(row.metadata), fetchedAt: fetchedAt.parse(row.fetched_at) } : null;
    },
    putNorma: (meta, block) => putPgNorma(pool, meta, block),
    async getSearch(source, queryHash) {
      const { rows: [row] } = await pool.query<{ results: unknown }>(
        'SELECT results FROM search_cache WHERE source = $1 AND query_hash = $2 AND expires_at > statement_timestamp()',
        [source, queryHash],
      );
      return row ? searchResults.parse(row.results) : null;
    },
    async putSearch(source, queryHash, results, ttlMs) {
      await pool.query(
        `INSERT INTO search_cache (source, query_hash, results, expires_at)
         VALUES ($1, $2, $3, statement_timestamp() + $4::double precision * interval '1 millisecond')
         ON CONFLICT (source, query_hash) DO UPDATE
         SET results = EXCLUDED.results, expires_at = EXCLUDED.expires_at`,
        [source, queryHash, JSON.stringify(results), ttlMs],
      );
    },
  };
}

function key(...parts: string[]): string {
  return JSON.stringify(parts);
}

function canReplaceUpdate(stamp: string, previous: string, updatedAt: Date | null): boolean {
  if (stamp === previous) return true;
  const oldUpdate = sourceUpdateDate(previous);
  return updatedAt !== null && (oldUpdate === null || updatedAt >= oldUpdate);
}

export function createMemoryCacheRepo(now: () => Date = () => new Date()): CacheRepo {
  const blocks = new Map<string, { block: Block; fetchedAt: Date }>();
  const normas = new Map<string, { meta: NormaMeta; fetchedAt: Date }>();
  const searches = new Map<string, { results: NormaMeta[]; expiresAt: number }>();
  const saveBlock = (block: Block) => {
    blocks.set(key(block.source, block.normaId, block.blockId), {
      block: structuredClone(block), fetchedAt: new Date(now()),
    });
  };

  const repo: CacheRepo = {
    async getBlock(source, normaId, blockId) {
      const entry = blocks.get(key(source, normaId, blockId));
      return entry ? { block: blockData.parse(entry.block), fetchedAt: new Date(entry.fetchedAt) } : null;
    },
    async putBlock(block) {
      saveBlock(block);
    },
    async getNorma(source, id) {
      const entry = normas.get(key(source, id));
      return entry ? { meta: normaMeta.parse(entry.meta), fetchedAt: new Date(entry.fetchedAt) } : null;
    },
    async putNorma(meta, block) {
      const docKey = key(meta.source, meta.id);
      const old = normas.get(docKey);
      const updatedAt = sourceUpdateDate(meta.fechaActualizacion);
      if (old && !canReplaceUpdate(meta.fechaActualizacion, old.meta.fechaActualizacion, updatedAt)) return;
      for (const [blockKey, { block: stored, fetchedAt }] of blocks) {
        if (stored.source !== meta.source || stored.normaId !== meta.id) continue;
        const obsolete = old
          ? old.meta.fechaActualizacion !== meta.fechaActualizacion
          : updatedAt === null || fetchedAt < updatedAt;
        if (obsolete) blocks.delete(blockKey);
      }
      normas.set(docKey, { meta: structuredClone(meta), fetchedAt: new Date(now()) });
      if (block) saveBlock(block);
    },
    async getSearch(source, queryHash) {
      const entry = searches.get(key(source, queryHash));
      return entry && entry.expiresAt > now().getTime() ? searchResults.parse(entry.results) : null;
    },
    async putSearch(source, queryHash, results, ttlMs) {
      searches.set(key(source, queryHash), {
        results: structuredClone(results), expiresAt: now().getTime() + ttlMs,
      });
    },
  };
  clocks.set(repo, now);
  return repo;
}
