import { readFileSync } from 'node:fs';
import { expect, vi } from 'vitest';
import { cargar, lau, test } from './copia';

test.skipIf(!process.env.DATABASE_URL)('carga atómica, repetible y con los índices de la migración', async ({ pool }) => {
  const snapshot = async () => (await pool.query('SELECT * FROM boe_trozos ORDER BY id')).rows;
  const extension = await pool.query("SELECT extnamespace::regnamespace::text AS esquema FROM pg_extension WHERE extname = 'unaccent'");
  expect(extension.rows).toEqual([{ esquema: 'public' }]);
  const count = await cargar(pool);
  const rows = await snapshot();
  expect(count).toBeGreaterThan(0);
  expect(rows).toHaveLength(count);
  expect(rows.every(row => row.norma_copy_updated_at === lau.fechaActualizacion)).toBe(true);
  // migrate ya ejecutó la 005 sobre la 004. Repetir el SQL con datos debe conservarlos.
  await pool.query(readFileSync('db/migrations/005_frescura_por_norma.sql', 'utf8'));
  expect(await snapshot()).toEqual(rows);
  expect(rows).toContainEqual(expect.objectContaining({
    norma_id: 'BOE-A-1994-26003', block_id: 'a11', parte: 1, sha256: expect.stringMatching(/^[0-9a-f]{64}$/),
    texto: expect.stringContaining('El arrendatario podrá desistir'), tsv: expect.stringContaining('desist'),
  }));
  // pg_indexes puede evaluar pg_get_indexdef sobre índices de otro test que ya se están borrando.
  const indices = await pool.query(`
    SELECT c.relname FROM pg_class c JOIN pg_am a ON a.oid = c.relam
    WHERE c.relnamespace = current_schema()::regnamespace AND a.amname = 'gin'
    ORDER BY c.relname`);
  expect(indices.rows).toEqual([
    { relname: 'boe_trozos_tsv_gin' }, { relname: 'boe_trozos_versiones_tsv_gin' }, { relname: 'source_docs_titulo_gin' },
  ]);
  await pool.query("INSERT INTO boe_trozos (id,norma_id,block_id,parte,texto,sha256) SELECT 'sobra', norma_id, block_id, parte, texto, sha256 FROM boe_trozos LIMIT 1");
  await cargar(pool);
  expect(await snapshot()).toEqual(rows);
  // Provoca el fallo después del borrado y del cambio de marca.
  await pool.query("UPDATE boe_copy_checkpoint SET started_at = started_at + interval '1 second'");
  await pool.query("ALTER TABLE boe_trozos ADD CONSTRAINT fallo CHECK (block_id <> 'a11') NOT VALID");
  await expect(cargar(pool)).rejects.toMatchObject({ constraint: 'fallo' });
  expect(await snapshot()).toEqual(rows);
  expect((await pool.query(`SELECT FROM boe_trozos_marca m, boe_copy_checkpoint c
    WHERE m.started_at < c.started_at`)).rowCount).toBe(1);
  await pool.query('DELETE FROM boe_copy_checkpoint');
  await expect(cargar(pool)).rejects.toThrow(/copia/);
  expect(await snapshot()).toEqual(rows);
});

test.skipIf(!process.env.DATABASE_URL)('la CLI exige una conexión explícita y carga el esquema indicado dos veces', async ({ pool }) => {
  const url = process.env.DATABASE_URL!;
  const ejecutar = async (conexion: string | undefined) => {
    vi.stubEnv('DATABASE_URL', conexion);
    vi.resetModules();
    await import('../../src/indice/cargar');
  };
  using log = vi.spyOn(console, 'log').mockImplementation(() => {});
  const argv = process.argv;
  try {
    process.argv = ['node', 'src/indice/cargar.ts'];
    await expect(ejecutar(undefined)).rejects.toThrow('Falta DATABASE_URL');
    await ejecutar(url);
    const snapshot = async () => (await pool.query('SELECT id, sha256 FROM boe_trozos ORDER BY id')).rows;
    const inicial = await snapshot();
    expect(inicial.length).toBeGreaterThan(0);
    expect(log).toHaveBeenCalledWith('Trozos cargados:', inicial.length);
    await ejecutar(url);
    expect(await snapshot()).toEqual(inicial);
  } finally {
    process.argv = argv;
    vi.resetModules();
  }
});
