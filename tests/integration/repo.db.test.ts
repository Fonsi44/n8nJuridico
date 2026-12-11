// NUEVO-PORQUE: comprueba las migraciones y la persistencia contra Postgres real.
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { expect, test } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import { createPgCacheRepo } from '../../src/cache/repo';
import { parseBlock } from '../../src/sources/boe/parse';

test.skipIf(!process.env.DATABASE_URL)('migra dos veces, conserva versiones y expira búsquedas', async () => {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const docId = `test-${randomUUID()}`;
  try {
    await migrate(pool, 'db/migrations');
    const before = await pool.query('SELECT * FROM schema_migrations ORDER BY nombre');
    expect(before.rows).toContainEqual({ nombre: '001_init.sql', aplicada: expect.any(Date) });
    await migrate(pool, 'db/migrations');
    expect((await pool.query('SELECT * FROM schema_migrations ORDER BY nombre')).rows).toEqual(before.rows);

    const repo = createPgCacheRepo(pool);
    const xml = await readFile(new URL('../fixtures/boe/lau-a9.xml', import.meta.url), 'utf8');
    const block = parseBlock(docId, xml);
    expect(block.versions.length).toBeGreaterThan(0);
    await repo.putBlock(block);
    expect(await repo.getBlock('boe', docId, block.blockId)).toEqual({ block, fetchedAt: expect.any(Date) });
    await repo.putBlock(block);
    const count = await pool.query<{ total: number }>(
      'SELECT count(*)::int AS total FROM source_blocks WHERE source = $1 AND doc_id = $2 AND block_id = $3',
      ['boe', docId, block.blockId],
    );
    expect(count.rows).toEqual([{ total: 1 }]);

    await repo.putSearch('boe', docId, [], 60_000);
    expect(await repo.getSearch('boe', docId)).toEqual([]);
    await repo.putSearch('boe', docId, [], -1);
    expect(await repo.getSearch('boe', docId)).toBeNull();
  } finally {
    try {
      await pool.query('DELETE FROM source_blocks WHERE source = $1 AND doc_id = $2', ['boe', docId]);
      await pool.query('DELETE FROM search_cache WHERE source = $1 AND query_hash = $2', ['boe', docId]);
    } finally {
      await pool.end();
    }
  }
});
