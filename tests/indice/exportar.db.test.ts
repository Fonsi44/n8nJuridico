import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import pg from 'pg';
import { afterEach, expect, test, vi } from 'vitest';
import { migrate } from '../../src/cache/migrate';

import { parseIsoDate } from '../../src/domain/types';
import { exportarCopia } from '../../src/indice/exportar';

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
    ['boe', 'L', 'a9', 7, [version('Duración mínima')], 'Artículo 9'],
    ['boe', 'L', 'tiii', 11, [version('TÍTULO III\nDe los arrendamientos para uso distinto')], 'TÍTULO III'],
    ['boe', 'L', 'pr', 1, [version('Preámbulo de la LAU')], 'Preámbulo'],
    ['boe', 'L', 'ti', 2, [version('TÍTULO I\nÁmbito de la ley')], 'TÍTULO I'],
    ['boe', 'L', 'a1', 3, [version('Ámbito de aplicación')], 'Artículo 1'],
    ['boe', 'L', 'tii', 4, [
      version('TÍTULO II\nDe los arrendamientos de vivienda'),
      version('TÍTULO II\nNueva redacción', '2027-01-01'),
    ], 'TÍTULO II'],
    ['boe', 'L', 'ci', 5, [version('CAPÍTULO I\nNormas generales')], 'CAPÍTULO I'],
    ['boe', 'L', 'cii', 6, [version('CAPÍTULO II\nDe la duración del contrato')], 'CAPÍTULO II'],
    ['boe', 'L', 'cf', 8, [version('CAPÍTULO III\nFuturo', '2027-01-01')], 'CAPÍTULO III'],
    ['boe', 'L', 'a4', 9, [version('CAPÍTULO I\nReglas citadas en un artículo')], 'Artículo 4'],
    ['boe', 'L', 'vacío', 10, [version(' \t\n')], 'Artículo vacío'],
    ['boe', 'L', 'a29', 12, [version('Enajenación')], 'Artículo 29'],
    ['boe', 'L', 'adicional', 13, [version('Régimen especial')], 'Disposición adicional primera'],
    ['boe', 'M', 'pr', 1, [version('Otra ley')], 'Preámbulo'],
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
      ['boe', 'L', false, 'actual'], ['boe', 'M', false, 'actual'],
    ] as const) {
      await pool.query(
        'INSERT INTO source_docs (source, doc_id, metadata, source_updated_at, copy_updated_at) VALUES ($1, $2, $3, $4, $5)',
        [source, id, { titulo: id === 'L' ? 'Ley de Arrendamientos Urbanos' : `Norma ${id}`, derogada }, 'actual', copia],
      );
    }
    for (const [source, norma, bloque, posicion, versions, titulo = `Bloque ${bloque}`] of filas) {
      await pool.query(
        'INSERT INTO source_blocks (source, doc_id, block_id, titulo, copy_position, versions) VALUES ($1, $2, $3, $4, $5, $6)',
        [source, norma, bloque, titulo, posicion, JSON.stringify(versions)],
      );
    }
    expect(await invocar(...args)).toMatchObject({ codigo: 0 });
    const fichero = await readFile(salida);
    const partes = fichero.toString().trimEnd().split('\n').map(linea => JSON.parse(linea));
    expect(partes.map(({ id, texto, derogada, fechaVigencia }) => [id, texto, derogada, fechaVigencia])).toEqual([
      ['A#z#1', 'Norma A › Bloque z\nDisposición A', false, '2020-01-01'],
      ['A#a#1', 'Norma A › Bloque a\nActual', false, '2024-01-01'],
      ['B#pr#1', 'Norma B › Bloque pr\nPreámbulo B', true, '2020-01-01'],
      ['L#pr#1', 'Ley de Arrendamientos Urbanos › Preámbulo\nPreámbulo de la LAU', false, '2020-01-01'],
      ['L#a1#1', 'Ley de Arrendamientos Urbanos › TÍTULO I Ámbito de la ley › Artículo 1\nÁmbito de aplicación', false, '2020-01-01'],
      ['L#a9#1', 'Ley de Arrendamientos Urbanos › TÍTULO II De los arrendamientos de vivienda › CAPÍTULO II De la duración del contrato › Artículo 9\nDuración mínima', false, '2020-01-01'],
      ['L#a4#1', 'Ley de Arrendamientos Urbanos › TÍTULO II De los arrendamientos de vivienda › CAPÍTULO II De la duración del contrato › Artículo 4\nCAPÍTULO I\nReglas citadas en un artículo', false, '2020-01-01'],
      ['L#a29#1', 'Ley de Arrendamientos Urbanos › TÍTULO III De los arrendamientos para uso distinto › Artículo 29\nEnajenación', false, '2020-01-01'],
      ['L#adicional#1', 'Ley de Arrendamientos Urbanos › Disposición adicional primera\nRégimen especial', false, '2020-01-01'],
      ['M#pr#1', 'Norma M › Preámbulo\nOtra ley', false, '2020-01-01'],
    ]);
    const recibo = await readFile(manifiesto);
    expect(JSON.parse(recibo.toString())).toEqual({
      fechaReferencia: fecha, trozos: 10, sha256: createHash('sha256').update(fichero).digest('hex'),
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
      'Ley de Arrendamientos Urbanos › Preámbulo\nPreámbulo de la LAU',
      'Ley de Arrendamientos Urbanos › TÍTULO I Ámbito de la ley › Artículo 1\nÁmbito de aplicación',
      'Ley de Arrendamientos Urbanos › TÍTULO II Nueva redacción › CAPÍTULO II De la duración del contrato › Artículo 9\nDuración mínima',
      'Ley de Arrendamientos Urbanos › TÍTULO II Nueva redacción › CAPÍTULO III Futuro › Artículo 4\nCAPÍTULO I\nReglas citadas en un artículo',
      'Ley de Arrendamientos Urbanos › TÍTULO III De los arrendamientos para uso distinto › Artículo 29\nEnajenación',
      'Ley de Arrendamientos Urbanos › Disposición adicional primera\nRégimen especial',
      'Norma M › Preámbulo\nOtra ley',
    ]);

    const largo = 'x'.repeat(8001);
    await pool.query("UPDATE source_blocks SET versions = $1 WHERE doc_id = 'A' AND block_id = 'a'",
      [JSON.stringify([version('Futuro', '2027-01-01'), version(largo), version('Actual', '2024-01-01')])]);
    await exportarCopia(pool, salida, parseIsoDate(fecha), 'todas');
    const historico = await readFile(salida, 'utf8');
    const lineas = historico.trimEnd().split('\n').map(linea => JSON.parse(linea));
    expect(lineas).toHaveLength(14);
    const clave = '2020-01-01~' + createHash('sha256').update(largo).digest('hex').slice(0, 12);
    expect(lineas.slice(1, 5)).toMatchObject([
      { id: `A#a#${clave}#1`, version: clave, vigenteHasta: '2024-01-01' },
      { id: `A#a#${clave}#2`, version: clave, vigenteHasta: '2024-01-01' },
      { vigenteDesde: '2024-01-01', vigenteHasta: '2027-01-01', sha256: partes[1].sha256 },
      { vigenteDesde: '2027-01-01', vigenteHasta: null },
    ]);
    expect(JSON.parse(await readFile(manifiesto, 'utf8'))).toEqual({
      fechaReferencia: fecha, trozos: 14, sha256: createHash('sha256').update(historico).digest('hex'),
    });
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
