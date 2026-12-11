// NUEVO-PORQUE: comprueba la suma persistida en Postgres con una tabla temporal aislada.
import pg from 'pg';
import { expect, test } from 'vitest';
import { migrate } from '../../src/cache/migrate';
import { createPgSpendStore } from '../../src/llm/budget';

test.skipIf(!process.env.DATABASE_URL)('persiste dos cargos y suma su coste en Postgres', async () => {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    await migrate(pool, 'db/migrations');
    await pool.query('CREATE TEMP TABLE llm_spend (LIKE public.llm_spend)');
    await pool.query('ALTER TABLE llm_spend ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY');
    await pool.query('ALTER TABLE llm_spend ALTER COLUMN at SET DEFAULT now()');
    const store = createPgSpendStore(pool);
    expect(await store.totalEur()).toBe(0);
    const entry = { provider: 'anthropic', model: 'claude-haiku-5-5', inTok: 1000, outTok: 500 };
    await store.add({ ...entry, eur: 0.00315 });
    await store.add({ ...entry, eur: 0.0063 });
    expect(await store.totalEur()).toBe(0.00945);
  } finally {
    await pool.end();
  }
});
