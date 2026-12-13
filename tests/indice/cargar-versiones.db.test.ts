import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { cargar, lau, test } from './copia';

const conBase = test.skipIf(!process.env.DATABASE_URL);

conBase('la migración admite reaplicación y crea ambos índices en el esquema de la copia', async ({ pool }) => {
  const indices = async () => (await pool.query(`
    SELECT pg_get_indexdef(indexrelid) AS def FROM pg_index
    WHERE indrelid = 'boe_trozos_versiones'::regclass ORDER BY indexrelid
  `)).rows.map(row => row.def);
  const antes = await indices();
  expect(antes).toContainEqual(expect.stringContaining('USING gin (tsv)'));
  expect(antes).toContainEqual(expect.stringContaining('USING btree (norma_id, block_id, vigente_desde)'));
  await pool.query(readFileSync('db/migrations/006_a_indice_versiones.sql', 'utf8'));
  expect(await indices()).toEqual(antes);
});

conBase('carga todas las partes, conserva la frescura y busca por intervalo semiabierto', async ({ pool }) => {
  const { cargarIndiceVersiones } = await import('../../src/indice/cargar-versiones');
  const actual = async () => (await pool.query('SELECT * FROM boe_trozos ORDER BY id')).rows;
  const historico = async () => (await pool.query(`
    SELECT *, vigente_desde::text AS desde, vigente_hasta::text AS hasta
    FROM boe_trozos_versiones ORDER BY block_id, vigente_desde, parte
  `)).rows;
  await cargar(pool);
  const chat = await actual();
  expect(chat.length).toBeGreaterThan(0);
  await pool.query('DELETE FROM source_blocks');
  const version = (fechaVigencia: string, text: string) => ({
    idNorma: lau.id, fechaPublicacion: fechaVigencia, fechaVigencia, text,
  });
  const primera = version('2001-01-01', 'Fianza inicial');
  const segunda = version('2015-03-01', 'Fianza revisada');
  const tercera = version('2020-06-01', 'Fianza definitiva. ' + 'plazo '.repeat(1500));
  const futura = version('2099-01-01', 'Garantía futura');
  await pool.query(`UPDATE source_docs SET metadata = metadata || '{"derogada":true}'::jsonb`);
  await pool.query(`
    INSERT INTO source_blocks (source, doc_id, block_id, titulo, copy_position, versions) VALUES
      ('boe', $1, 'a1', 'Artículo 1', 1, $2),
      ('boe', $1, 'a2', 'Artículo 2', 2, $3),
      ('boe', $1, 'ajeno', 'Sin copiar', NULL, $3)
  `, [lau.id, JSON.stringify([tercera, primera, segunda]), JSON.stringify([futura])]);
  expect(await cargarIndiceVersiones(pool)).toBe(5);
  const filas = await historico();
  expect(filas).toHaveLength(5);
  for (const [i, v] of [primera, segunda, tercera, tercera, futura].entries()) {
    const bloque = i === 4 ? 'a2' : 'a1';
    const parte = i === 3 ? 2 : 1;
    const clave = v.fechaVigencia + '~' + createHash('sha256').update(v.text).digest('hex').slice(0, 12);
    expect(filas[i]).toMatchObject({
      id: `${lau.id}#${bloque}#${clave}#${parte}`, norma_id: lau.id, block_id: bloque, parte,
      version: clave, desde: v.fechaVigencia, hasta: [segunda, tercera][i]?.fechaVigencia ?? null,
      derogada: true, norma_copy_updated_at: lau.fechaActualizacion,
      sha256: createHash('sha256').update(filas[i].texto).digest('hex'),
    });
  }
  const buscar = async (fecha: string) => (await pool.query(`
    SELECT texto FROM boe_trozos_versiones
    WHERE tsv @@ plainto_tsquery('es_unaccent', 'fianza')
      AND vigente_desde <= $1 AND (vigente_hasta IS NULL OR $1 < vigente_hasta)
  `, [fecha])).rows;
  expect(await buscar('2015-02-28')).toEqual([{ texto: expect.stringContaining(primera.text) }]);
  expect(await buscar('2015-03-01')).toEqual([{ texto: expect.stringContaining(segunda.text) }]);
  expect(await buscar('2030-01-01')).toEqual([{ texto: expect.stringContaining('Fianza definitiva') }]);
  await cargarIndiceVersiones(pool);
  expect(await historico()).toEqual(filas);
  expect(await actual()).toEqual(chat);
  await pool.query("ALTER TABLE boe_trozos_versiones ADD CONSTRAINT fallo CHECK (block_id <> 'a2') NOT VALID");
  await expect(cargarIndiceVersiones(pool)).rejects.toMatchObject({ constraint: 'fallo' });
  expect(await historico()).toEqual(filas);
  await pool.query("UPDATE source_docs SET source_updated_at = 'pendiente'");
  expect(await cargarIndiceVersiones(pool)).toBe(0);
  expect(await historico()).toEqual([]);
});

conBase('suma varias tandas con la marca y la derogación de cada norma', async ({ pool }) => {
  const { cargarIndiceVersiones } = await import('../../src/indice/cargar-versiones');
  await pool.query('DELETE FROM source_blocks');
  await pool.query(`
    INSERT INTO source_docs (source, doc_id, metadata, source_updated_at, copy_updated_at)
    SELECT 'boe', 'N' || i, jsonb_build_object('titulo', 'Ley', 'derogada', i % 2 = 0),
           'marca' || i, 'marca' || i FROM generate_series(1, 150) i
  `);
  await pool.query(`
    INSERT INTO source_blocks (source, doc_id, block_id, titulo, copy_position, versions)
    SELECT 'boe', 'N' || i, 'a', 'Artículo', 1,
           '[{"fechaVigencia":"2020-01-01","text":"Texto"}]'::jsonb FROM generate_series(1, 150) i
  `);
  expect(await cargarIndiceVersiones(pool)).toBe(150);
  const coincidencias = await pool.query(`
    SELECT FROM boe_trozos_versiones t JOIN source_docs d ON t.norma_id = d.doc_id
    WHERE t.norma_copy_updated_at = d.copy_updated_at AND t.derogada = (d.metadata->>'derogada')::boolean
  `);
  expect(coincidencias.rowCount).toBe(150);
});
