// NUEVO-PORQUE: comprobar la misma frontera en las dos instalaciones independientes de Zod.
import type { Pool } from 'pg';
import { expect, vi } from 'vitest';
import * as nucleo from '../../src/indice/contrato';
import { buscarEnIndice } from '../../src/indice/proveedor';
import * as web from '../../web/lib/nucleo/contrato-indice';
import { test } from '../indice/copia';

const conBase = test.skipIf(!process.env.DATABASE_URL);
// La configuración incluye tipos de la pantalla Ficha, que compila el tsconfig propio de web.
// Cargarla en ejecución mantiene aquí solo el contrato de intercambio entre ambas raíces.
type Proveedor = (entrada: web.ConsultaIndice) => Promise<unknown>;
type Consumidor = (entrada: unknown) => Promise<web.RespuestaIndice>;
const rutaConfiguracion = '../../web/config/indice';
const { indicePorFecha }: {
  indicePorFecha: (proveedor: Proveedor) => Consumidor | undefined;
} = await import(rutaConfiguracion);
const consulta = { texto: '  pension ', fecha: '2024-02-29', limite: 1 };
const articulo = {
  normaId: 'A', blockId: 'a1', version: 'v1', parte: 1, pasaje: 'pensión',
  vigenteDesde: '2020-01-01', vigenteHasta: null, copiaDerogada: true, marcaCopia: 'm1',
};
const respuesta = { version: 1, resultados: [articulo] };

type Esquema = { safeParse: (dato: unknown) => { success: boolean; data?: unknown } };
function cotejar(origen: Esquema, copia: Esquema, datos: unknown[]) {
  for (const dato of datos) {
    const a = origen.safeParse(dato);
    const b = copia.safeParse(dato);
    expect(b.success).toBe(a.success);
    if (a.success) expect(b.data).toStrictEqual(a.data);
  }
}

test('ambos contratos deciden igual y entregan los mismos valores analizados', () => {
  cotejar(nucleo.consultaIndice, web.consultaIndice, [
    consulta, { ...consulta, texto: ' ' }, { ...consulta, pagina: 1 },
    { ...consulta, fecha: '2023-02-29' }, { ...consulta, fecha: '29/02/2024' },
    ...[0, 1, 1.5, '1', 50, 51].map(limite => ({ ...consulta, limite })),
  ]);
  const { copiaDerogada, ...resto } = articulo;
  cotejar(nucleo.respuestaIndice, web.respuestaIndice, [
    respuesta, { version: 1, resultados: [] }, { resultados: [] },
    { ...respuesta, version: '1' }, { ...respuesta, version: 2 }, { ...respuesta, extra: true },
    { version: 1, resultados: [{ ...resto, derogada: copiaDerogada }] },
    ...[{ version: 1 }, { extra: true }, { vigenteDesde: 'ayer' }, { vigenteHasta: '2023-02-29' },
      { vigenteHasta: '2024-02-29' }, { parte: 0 }, { marcaCopia: '' }]
      .map(cambio => ({ version: 1, resultados: [{ ...articulo, ...cambio }] })),
  ]);
});

function consumidor(pool: Pool) {
  vi.stubEnv('WEB_BUSQUEDA_TEXTO', '1');
  const buscar = indicePorFecha(async entrada => {
    const recibida: nucleo.ConsultaIndice = JSON.parse(JSON.stringify(entrada));
    const salida = await buscarEnIndice(pool, recibida);
    return JSON.parse(JSON.stringify(salida));
  });
  if (!buscar) throw Error('Falta el consumidor de índice v1');
  return buscar;
}

async function preparar(pool: Pool) {
  await pool.query(`
    INSERT INTO source_docs (source, doc_id, metadata, source_updated_at, copy_updated_at)
    VALUES ('boe', 'A', '{}', 'm1', 'm1'), ('boe', 'B', '{}', 'm1', 'm1'),
           ('boe', 'C', '{}', 'm2', 'm2');
    DROP TABLE boe_trozos;
  `);
}

async function insertar(pool: Pool, fila: nucleo.ArticuloIndice) {
  const { normaId, blockId, version, parte, vigenteDesde, vigenteHasta, pasaje } = fila;
  await pool.query(`
    INSERT INTO boe_trozos_versiones
      (id, norma_id, block_id, version, parte, vigente_desde, vigente_hasta,
       texto, sha256, derogada, norma_copy_updated_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'huella', true, 'm1')
  `, [[normaId, blockId, version, parte].join('#'), normaId, blockId, version, parte,
    vigenteDesde, vigenteHasta, pasaje]);
}

conBase('distingue la tabla sin cargar de una búsqueda sin coincidencias', { timeout: 35_000 }, async ({ pool }) => {
  const buscar = consumidor(pool);
  await expect(buscar(consulta)).rejects.toEqual(Error('Índice no disponible.'));
  await preparar(pool);
  await insertar(pool, articulo);
  expect(await buscar({ ...consulta, texto: 'alquiler' })).toStrictEqual({ version: 1, resultados: [] });
});

conBase('cambia de versión el día exacto y excluye copias desactualizadas', { timeout: 35_000 }, async ({ pool }) => {
  await preparar(pool);
  const anterior = { ...articulo, vigenteHasta: consulta.fecha };
  const siguiente = { ...articulo, version: 'v2', vigenteDesde: consulta.fecha };
  await insertar(pool, anterior);
  await insertar(pool, siguiente);
  await insertar(pool, { ...articulo, normaId: 'C' });
  const buscar = consumidor(pool);
  const entrada = { ...consulta, limite: 10 };
  expect(await buscar({ ...entrada, fecha: '2024-02-28' })).toStrictEqual({ version: 1, resultados: [anterior] });
  expect(await buscar(entrada)).toStrictEqual({ version: 1, resultados: [siguiente] });
  await pool.query("UPDATE source_docs SET source_updated_at = 'm2' WHERE doc_id = 'A'");
  expect(await buscar(entrada)).toStrictEqual({ version: 1, resultados: [] });
});

conBase('ordena y limita por artículo tras elegir la mejor parte', { timeout: 35_000 }, async ({ pool }) => {
  await preparar(pool);
  const mejor = { ...articulo, normaId: 'B', parte: 2, pasaje: 'pensión pensión' };
  const otro = { ...articulo, blockId: 'a2' };
  await insertar(pool, { ...mejor, parte: 3 });
  await insertar(pool, mejor);
  await insertar(pool, { ...articulo, normaId: 'B' });
  await insertar(pool, otro);
  await insertar(pool, articulo);
  const buscar = consumidor(pool);
  expect(await buscar({ ...consulta, limite: 3 })).toStrictEqual({ version: 1, resultados: [mejor, articulo, otro] });
  expect(await buscar({ ...consulta, limite: 2 })).toStrictEqual({ version: 1, resultados: [mejor, articulo] });
});
