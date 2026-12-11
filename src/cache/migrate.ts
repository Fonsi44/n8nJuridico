// NUEVO-PORQUE: aplica cada migración SQL una vez y registra su nombre junto con el cambio.
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg, { type Pool, type PoolClient } from 'pg';

export function pendingMigrations(files: readonly string[], applied: ReadonlySet<string>): string[] {
  return files.filter(file => file.endsWith('.sql') && !applied.has(file)).sort();
}

async function transaction(client: PoolClient, run: () => Promise<void>): Promise<void> {
  await client.query('BEGIN');
  try {
    await run();
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

export async function migrate(pool: Pool, dir: string): Promise<void> {
  const files = await readdir(dir, { withFileTypes: true });
  const client = await pool.connect();
  try {
    // Mismo bloqueo para la creación del registro y para cada migración concurrente.
    await transaction(client, async () => {
      await client.query('SELECT pg_advisory_xact_lock(607_001)');
      await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
        nombre text PRIMARY KEY, aplicada timestamptz NOT NULL DEFAULT now()
      )`);
    });
    const { rows } = await client.query<{ nombre: string }>('SELECT nombre FROM schema_migrations');
    for (const name of pendingMigrations(files.filter(file => file.isFile()).map(file => file.name),
      new Set(rows.map(row => row.nombre)))) {
      await transaction(client, async () => {
        await client.query('SELECT pg_advisory_xact_lock(607_001)');
        const existing = await client.query('SELECT nombre FROM schema_migrations WHERE nombre = $1', [name]);
        if (existing.rows.length > 0) return;

        await client.query(await readFile(join(dir, name), 'utf8'));
        await client.query('INSERT INTO schema_migrations (nombre) VALUES ($1)', [name]);
      });
    }
  } finally {
    client.release();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Falta DATABASE_URL para ejecutar las migraciones');
  const pool = new pg.Pool({ connectionString });
  try {
    await migrate(pool, 'db/migrations');
  } finally {
    await pool.end();
  }
}
