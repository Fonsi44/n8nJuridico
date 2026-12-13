import type { Pool } from 'pg';
import { expect } from 'vitest';
import { ZodError } from 'zod';
import { buscarEnIndice } from '../../src/indice/proveedor';
import { SourceUnavailableError } from '../../src/sources/types';
import { test } from './copia';

const conBase = test.skipIf(!process.env.DATABASE_URL);
const consulta = { texto: 'pension', fecha: '2024-01-01', limite: 10 };

async function preparar(pool: Pool) {
  await pool.query(`
    INSERT INTO source_docs (source, doc_id, metadata, source_updated_at, copy_updated_at)
    VALUES ('boe', 'A', '{}', 'm1', 'm1'), ('boe', 'B', '{}', 'm1', 'm1'),
           ('boe', 'C', '{}', 'm2', 'm2');
    DROP TABLE boe_trozos;
  `);
}

async function insertar(pool: Pool, norma: string, bloque: string, version: string,
  desde: string, hasta: string | null, parte = 1, texto = 'pensión') {
  await pool.query(`
    INSERT INTO boe_trozos_versiones
      (id, norma_id, block_id, version, parte, vigente_desde, vigente_hasta,
       texto, sha256, derogada, norma_copy_updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'huella', true, 'm1')
  `, [[norma, bloque, version, parte].join('#'), norma, bloque, version, parte, desde, hasta, texto]);
}

conBase('una tabla vacía da 503 y la consulta inválida se rechaza antes de buscar', async ({ pool }) => {
  await expect(buscarEnIndice(pool, { ...consulta, limite: 0 })).rejects.toThrow(ZodError);
  const fallo = buscarEnIndice(pool, consulta);
  await expect(fallo).rejects.toThrow(SourceUnavailableError);
  await expect(fallo).rejects.toMatchObject({ source: 'boe', status: 503 });
});

conBase('recupera solo la redacción del intervalo [desde, hasta), incluso derogada en la copia', async ({ pool }) => {
  await preparar(pool);
  await insertar(pool, 'A', 'a1', 'v1', '2020-01-01', '2021-01-01');
  await insertar(pool, 'A', 'a1', 'v2', '2021-01-01', '2022-01-01');
  await insertar(pool, 'A', 'a1', 'v3', '2022-01-01', null);
  const buscar = (fecha: string) => buscarEnIndice(pool, { ...consulta, fecha });
  expect(await buscar('2019-12-31')).toEqual({ version: 1, resultados: [] });
  for (const [fecha, version, vigenteDesde, vigenteHasta] of [
    ['2020-12-31', 'v1', '2020-01-01', '2021-01-01'],
    ['2021-01-01', 'v2', '2021-01-01', '2022-01-01'],
    ['2022-01-01', 'v3', '2022-01-01', null],
    ['2099-12-31', 'v3', '2022-01-01', null],
  ] as const) {
    expect(await buscar(fecha)).toEqual({ version: 1, resultados: [{
      normaId: 'A', blockId: 'a1', version, parte: 1, pasaje: 'pensión',
      vigenteDesde, vigenteHasta, copiaDerogada: true, marcaCopia: 'm1',
    }] });
  }
  expect((await buscarEnIndice(pool, { ...consulta, texto: 'alquiler' })).resultados).toEqual([]);
});

conBase('desempata fechas por el intervalo del cargador y descarta la marca antigua', async ({ pool }) => {
  await preparar(pool);
  await insertar(pool, 'A', 'a1', 'v1', consulta.fecha, consulta.fecha);
  await insertar(pool, 'A', 'a1', 'v2', consulta.fecha, null);
  await insertar(pool, 'C', 'a1', 'v3', consulta.fecha, null);
  expect((await buscarEnIndice(pool, consulta)).resultados).toMatchObject([{ version: 'v2' }]);
});

conBase('elige la mejor parte, limita artículos y ordena empates por norma, bloque y parte', async ({ pool }) => {
  await preparar(pool);
  await insertar(pool, 'B', 'a1', 'v', consulta.fecha, null, 3, 'pensión pensión');
  await insertar(pool, 'B', 'a1', 'v', consulta.fecha, null, 2, 'pensión pensión');
  await insertar(pool, 'B', 'a1', 'v', consulta.fecha, null);
  await insertar(pool, 'A', 'a2', 'v', consulta.fecha, null);
  await insertar(pool, 'A', 'a1', 'v', consulta.fecha, null);
  const orden = [
    { normaId: 'B', blockId: 'a1', parte: 2, pasaje: 'pensión pensión' },
    { normaId: 'A', blockId: 'a1' }, { normaId: 'A', blockId: 'a2' },
  ];
  expect((await buscarEnIndice(pool, consulta)).resultados).toMatchObject(orden);
  expect((await buscarEnIndice(pool, { ...consulta, limite: 2 })).resultados).toMatchObject(orden.slice(0, 2));
});

conBase('valida también el resultado de Postgres', async ({ pool }) => {
  await preparar(pool);
  await insertar(pool, 'A', 'a1', 'v', consulta.fecha, null, 0);
  await expect(buscarEnIndice(pool, consulta)).rejects.toThrow(ZodError);
});

conBase('una actualización de la fuente pendiente de copiar invalida incluso una marca coincidente', async ({ pool }) => {
  await preparar(pool);
  await insertar(pool, 'A', 'a1', 'v', consulta.fecha, null);
  await pool.query("UPDATE source_docs SET source_updated_at = 'm2' WHERE doc_id = 'A'");
  expect(await buscarEnIndice(pool, consulta)).toEqual({ version: 1, resultados: [] });
});
