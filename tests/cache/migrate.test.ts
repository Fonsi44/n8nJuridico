// NUEVO-PORQUE: comprueba la selección y el orden de las migraciones.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { migrate, pendingMigrations } from '../../src/cache/migrate';

const dir = 'db/migrations';
const migrationNames = (await readdir(dir, { withFileTypes: true }))
  .filter(file => file.isFile() && file.name.endsWith('.sql'))
  .map(file => file.name)
  .sort();
const appliedRows = migrationNames.map(nombre => ({ nombre }));
const listApplied = 'SELECT nombre FROM schema_migrations';
const lookupMigration = 'SELECT nombre FROM schema_migrations WHERE nombre = $1';
const lock = 'SELECT pg_advisory_xact_lock(607_001)';
const bootstrap = [
  ['BEGIN'],
  [lock],
  [expect.stringContaining('CREATE TABLE IF NOT EXISTS schema_migrations')],
  ['COMMIT'],
  [listApplied],
];

test('ordena los SQL pendientes por nombre y omite los aplicados', () => {
  const files = ['010_final.sql', 'README.md', '002_segunda.sql', '001_init.sql', '003.sql.bak'];
  expect(pendingMigrations(files, new Set(['001_init.sql']))).toEqual(['002_segunda.sql', '010_final.sql']);
  expect(pendingMigrations(files, new Set(files))).toEqual([]);
});

function mockConnection() {
  const pool = new pg.Pool();
  const client = {
    query: vi.fn<(sql: string, values?: string[]) => Promise<{ rows: object[] }>>(),
    release: vi.fn(),
  };
  vi.spyOn(pool, 'connect').mockImplementation(async () => client);
  return { pool, client };
}

test('ejecuta y registra cada migración en su transacción y omite las ya aplicadas', async () => {
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async () => ({ rows: [] }));
  const transactions = await Promise.all(migrationNames.map(async name => [
    ['BEGIN'],
    [lock],
    [lookupMigration, [name]],
    [await readFile(join(dir, name), 'utf8')],
    ['INSERT INTO schema_migrations (nombre) VALUES ($1)', [name]],
    ['COMMIT'],
  ]));
  await migrate(pool, dir);
  expect(client.query.mock.calls).toEqual([...bootstrap, ...transactions.flat()]);
  client.query.mockClear();
  client.query.mockImplementation(async sql => ({
    rows: sql === listApplied ? appliedRows : [],
  }));
  await migrate(pool, dir);
  expect(client.query.mock.calls).toEqual(bootstrap);
  expect(client.release).toHaveBeenCalledTimes(2);
  await pool.end();
});

test('comprueba de nuevo el registro con el bloqueo tomado y revierte los fallos', async () => {
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async (sql, values) => ({
    rows: sql === lookupMigration ? [{ nombre: values?.[0] }] : [],
  }));
  await migrate(pool, dir);
  expect(client.query.mock.calls).toEqual([
    ...bootstrap,
    ...migrationNames.flatMap(name => [['BEGIN'], [lock], [lookupMigration, [name]], ['COMMIT']]),
  ]);
  client.query.mockClear();
  const [first] = migrationNames;
  if (!first) throw new Error('Se necesita una migración SQL para probar la reversión');
  const firstSql = await readFile(join(dir, first), 'utf8');
  const failure = new Error('fallo SQL');
  client.query.mockImplementation(async sql => {
    if (sql === firstSql) throw failure;
    return { rows: [] };
  });
  await expect(migrate(pool, dir)).rejects.toBe(failure);
  expect(client.query.mock.calls).toEqual([
    ...bootstrap, ['BEGIN'], [lock], [lookupMigration, [first]], [firstSql], ['ROLLBACK'],
  ]);
  expect(client.release).toHaveBeenCalledTimes(2);
  await pool.end();
});

test('la entrada CLI exige DATABASE_URL y cierra su pool después de migrar', async () => {
  const argv = process.argv[1];
  process.argv[1] = fileURLToPath(new URL('../../src/cache/migrate.ts', import.meta.url));
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async sql => ({ rows: sql === listApplied ? appliedRows : [] }));
  const connect = vi.spyOn(pg.Pool.prototype, 'connect').mockImplementation(async () => client);
  const end = vi.spyOn(pg.Pool.prototype, 'end').mockImplementation(async () => {});
  try {
    vi.stubEnv('DATABASE_URL', undefined);
    vi.resetModules();
    await expect(import('../../src/cache/migrate')).rejects.toThrow('Falta DATABASE_URL');
    expect(connect).not.toHaveBeenCalled();

    vi.stubEnv('DATABASE_URL', 'postgres://chat:chat@127.0.0.1:5433/chat');
    vi.resetModules();
    await import('../../src/cache/migrate');
    expect(connect).toHaveBeenCalledTimes(1);
    expect(client.query.mock.calls).toEqual(bootstrap);
    expect(client.release).toHaveBeenCalledTimes(1);
    expect(end).toHaveBeenCalledTimes(1);
  } finally {
    if (argv === undefined) delete process.argv[1];
    else process.argv[1] = argv;
    vi.unstubAllEnvs();
    connect.mockRestore();
    end.mockRestore();
    await pool.end();
  }
});
