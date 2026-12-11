// NUEVO-PORQUE: comprueba la selección y el orden de las migraciones.
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { expect, test, vi } from 'vitest';
import { migrate, pendingMigrations } from '../../src/cache/migrate';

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

test('ejecuta y registra la migración en la misma transacción y se salta una ya aplicada', async () => {
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async () => ({ rows: [] }));
  const dir = 'db/migrations';
  await migrate(pool, dir);
  expect(client.query.mock.calls).toEqual([
    ['BEGIN'],
    ['SELECT pg_advisory_xact_lock(607_001)'],
    [expect.stringContaining('CREATE TABLE IF NOT EXISTS schema_migrations')],
    ['COMMIT'],
    ['SELECT nombre FROM schema_migrations'],
    ['BEGIN'],
    ['SELECT pg_advisory_xact_lock(607_001)'],
    ['SELECT nombre FROM schema_migrations WHERE nombre = $1', ['001_init.sql']],
    [expect.stringContaining('CREATE TABLE source_blocks')],
    ['INSERT INTO schema_migrations (nombre) VALUES ($1)', ['001_init.sql']],
    ['COMMIT'],
  ]);
  client.query.mockClear();
  client.query.mockImplementation(async sql => ({
    rows: sql === 'SELECT nombre FROM schema_migrations' ? [{ nombre: '001_init.sql' }] : [],
  }));
  await migrate(pool, dir);
  expect(client.query).toHaveBeenCalledTimes(5);
  expect(client.release).toHaveBeenCalledTimes(2);
  await pool.end();
});

test('comprueba de nuevo el registro con el bloqueo tomado y revierte los fallos', async () => {
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async sql => ({
    rows: sql.startsWith('SELECT nombre FROM schema_migrations WHERE') ? [{ nombre: '001_init.sql' }] : [],
  }));
  await migrate(pool, 'db/migrations');
  expect(client.query).toHaveBeenCalledTimes(9);
  expect(client.query).toHaveBeenLastCalledWith('COMMIT');
  const failure = new Error('fallo SQL');
  client.query.mockImplementation(async sql => {
    if (sql.includes('CREATE TABLE source_blocks')) throw failure;
    return { rows: [] };
  });
  await expect(migrate(pool, 'db/migrations')).rejects.toBe(failure);
  expect(client.query).toHaveBeenLastCalledWith('ROLLBACK');
  expect(client.release).toHaveBeenCalledTimes(2);
  await pool.end();
});

test('la entrada CLI exige DATABASE_URL y cierra su pool después de migrar', async () => {
  const argv = process.argv[1];
  process.argv[1] = fileURLToPath(new URL('../../src/cache/migrate.ts', import.meta.url));
  const { pool, client } = mockConnection();
  client.query.mockImplementation(async () => ({ rows: [{ nombre: '001_init.sql' }] }));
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
