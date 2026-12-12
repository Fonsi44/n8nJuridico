import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { afterEach, expect, test, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';

const urlProyecto = process.env.DATABASE_URL;
const argv = process.argv;
const codigoPrevio = process.exitCode;

afterEach(() => {
  process.argv = argv;
  process.exitCode = codigoPrevio;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

async function invocar(...args: string[]) {
  vi.resetModules();
  process.argv = ['node', 'exportar-cli.ts', ...args];
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  error.mockClear();
  await import('../../src/indice/exportar-cli');
  return { codigo: process.exitCode, error: error.mock.lastCall?.[0] };
}

test.each([
  { args: ['salida.jsonl'], error: 'Uso:' },
  { args: ['--fecha', '2026-12-12'], error: 'Uso:' },
  { args: ['salida.jsonl', 'extra', '--fecha', '2026-12-12'], error: 'Uso:' },
  { args: ['salida.jsonl', '--fecha', '2026-02-30'], error: 'Fecha de calendario' },
  { args: ['salida.jsonl', '--fecha', '2026-12-12'], error: 'Falta DATABASE_URL' },
])('la CLI rechaza $args sin abrir Postgres', async ({ args, error }) => {
  vi.stubEnv('DATABASE_URL', ' ');
  expect(await invocar(...args)).toEqual({ codigo: 1, error: expect.stringContaining(error) });
});

test.skipIf(!urlProyecto)('exporta por fecha en orden estable desde un esquema propio de Postgres', async () => {
  const url = new URL(urlProyecto!);
  expect(url.hostname).toBe('127.0.0.1');
  expect(url.port).toBe('5433');
  const esquema = 'trozos_' + randomUUID().replaceAll('-', '');
  const admin = new pg.Pool({ connectionString: url.href });
  url.searchParams.set('options', `-c search_path=${esquema}`);
  const pool = new pg.Pool({ connectionString: url.href });
  const dir = await mkdtemp(join(tmpdir(), 'trozos-'));
  const salida = join(dir, 'salida.jsonl');
  const manifiesto = salida + '.manifest.json';
  const fecha = '2026-12-12';
  const version = (text: string, fechaVigencia = '2020-01-01') => ({
    idNorma: 'BOE-A-2020-1', fechaPublicacion: fechaVigencia, fechaVigencia, text,
  });
  const filas = [
    ['boe', 'B', 'pr', 1, [version('Preámbulo B')]],
    ['boe', 'A', 'a', 2, [version('Futuro', '2027-01-01'), version('Actual', '2024-01-01'), version('Antiguo')]],
    ['boe', 'A', 'df', 3, [version('Solo futuro', '2027-01-01')]],
    ['boe', 'A', 'z', 1, [version('Disposición A')]],
    ['boe', 'A', 'en-cache', null, [version('Caché parcial')]],
    ['boe', 'C', 'obsoleto', 1, [version('Copia invalidada')]],
    ['otra', 'A', 'otra-fuente', 1, [version('Otra fuente')]],
  ] as const;

  try {
    await admin.query(`CREATE SCHEMA ${esquema}`);
    vi.stubEnv('DATABASE_URL', url.href);
    const args = [salida, '--fecha', fecha];
    expect(await invocar(...args)).toMatchObject({ codigo: 1, error: expect.stringContaining('source_docs') });
    await expect(readFile(salida)).rejects.toMatchObject({ code: 'ENOENT' });
    await migrate(pool, 'db/migrations');
    for (const [source, id, derogada, copia] of [
      ['boe', 'B', true, 'actual'], ['boe', 'A', undefined, 'actual'],
      ['boe', 'C', false, 'obsoleta'], ['otra', 'A', false, 'actual'],
    ] as const) {
      await pool.query(
        'INSERT INTO source_docs (source, doc_id, metadata, source_updated_at, copy_updated_at) VALUES ($1, $2, $3, $4, $5)',
        [source, id, { titulo: `Norma ${id}`, derogada }, 'actual', copia],
      );
    }
    for (const [source, norma, bloque, posicion, versions] of filas) {
      await pool.query(
        'INSERT INTO source_blocks (source, doc_id, block_id, titulo, copy_position, versions) VALUES ($1, $2, $3, $4, $5, $6)',
        [source, norma, bloque, `Bloque ${bloque}`, posicion, JSON.stringify(versions)],
      );
    }
    expect(await invocar(...args)).toMatchObject({ codigo: 0 });
    const fichero = await readFile(salida);
    const partes = fichero.toString().trimEnd().split('\n').map(linea => JSON.parse(linea));
    expect(partes.map(({ id, texto, derogada, fechaVigencia }) => [id, texto, derogada, fechaVigencia])).toEqual([
      ['A#z#1', 'Norma A › Bloque z\nDisposición A', false, '2020-01-01'],
      ['A#a#1', 'Norma A › Bloque a\nActual', false, '2024-01-01'],
      ['B#pr#1', 'Norma B › Bloque pr\nPreámbulo B', true, '2020-01-01'],
    ]);
    const recibo = await readFile(manifiesto);
    expect(JSON.parse(recibo.toString())).toEqual({
      fechaReferencia: fecha, trozos: 3, sha256: createHash('sha256').update(fichero).digest('hex'),
    });
    expect(await invocar(...args)).toMatchObject({ codigo: 0 });
    expect(await readFile(salida)).toEqual(fichero);
    expect(await readFile(manifiesto)).toEqual(recibo);
    await mkdir(salida + '.tmp');
    expect(await invocar(...args)).toMatchObject({ codigo: 1, error: expect.stringContaining('EEXIST') });
    expect(await readFile(salida)).toEqual(fichero);
    expect(await readFile(manifiesto)).toEqual(recibo);
    await rm(salida + '.tmp', { recursive: true });

    expect(await invocar(salida, '--fecha', '2027-01-01')).toMatchObject({ codigo: 0 });
    expect((await readFile(salida, 'utf8')).trimEnd().split('\n').map(linea => JSON.parse(linea).texto)).toEqual([
      'Norma A › Bloque z\nDisposición A',
      'Norma A › Bloque a\nFuturo',
      'Norma A › Bloque df\nSolo futuro',
      'Norma B › Bloque pr\nPreámbulo B',
    ]);
  } finally {
    await pool.end();
    try {
      await admin.query(`DROP SCHEMA IF EXISTS ${esquema} CASCADE`);
    } finally {
      await admin.end();
      await rm(dir, { recursive: true, force: true });
    }
  }
});
