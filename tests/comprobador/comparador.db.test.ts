import type { Pool } from 'pg';
import { ZodError } from 'zod';
import { expect } from 'vitest';
import { compararRedacciones } from '../../src/comprobador/comparador';
import { blocks, lau, test } from '../indice/copia';

const conBase = test.skipIf(!process.env.DATABASE_URL);
const consulta = { normaId: lau.id, blockId: 'a9', fecha: '2015-01-01' };
const dosFechas = { ...consulta, compararCon: '2024-01-01' };
const ruta = '/normas/BOE-A-1994-26003?bloque=a9';

conBase('art. 9 LAU en 2015 y 2024: dos literales completos del XML de la misma revisión', async ({ pool }) => {
  const versiones = blocks.find(b => b.blockId === 'a9')!.versions;
  expect(versiones).toHaveLength(9);
  const antes = versiones.find(v => v.idNorma === 'BOE-A-2013-5941')!.text;
  const despues = versiones.find(v => v.idNorma === 'BOE-A-2019-3108')!.text;
  expect([antes.length, despues.length]).toEqual([3273, 3292]);
  const r = await compararRedacciones(pool, { ...dosFechas, marcaCopia: '20261113T084105Z' });
  expect(r).toEqual({
    version: 1, estado: 'consulta', normaId: 'BOE-A-1994-26003', blockId: 'a9', marcaCopia: '20261113T084105Z',
    original: {
      estado: 'vigente', fecha: consulta.fecha, texto: antes, idNorma: 'BOE-A-2013-5941',
      vigenteDesde: '2013-06-06', fechaPublicacion: '2013-06-05', vigenteHasta: '2018-12-19',
      publicacion: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2013-5941',
      estaRedaccion: ruta + '&redaccion=2013-06-06&fijada=BOE-A-2013-5941#articulo', ultimaDisponible: null,
    },
    comparada: {
      estado: 'vigente', fecha: dosFechas.compararCon, texto: despues, idNorma: 'BOE-A-2019-3108',
      vigenteDesde: '2019-03-06', fechaPublicacion: '2019-03-05', vigenteHasta: '2026-10-01',
      publicacion: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2019-3108',
      estaRedaccion: ruta + '&redaccion=2019-03-06&fijada=BOE-A-2019-3108#articulo', ultimaDisponible: null,
    },
    marcas: expect.any(Array),
  });
  if (r.estado !== 'consulta' || !r.marcas) throw new Error('Faltan las marcas');
  const etiquetas = { igual: 'Sin cambios', suprimido: 'Texto suprimido', añadido: 'Texto añadido' };
  for (const m of r.marcas) {
    expect(m.etiqueta).toBe(etiquetas[m.tipo]);
    expect(m.texto).not.toBe('');
  }
  expect(r.marcas.filter(m => m.tipo !== 'añadido').map(m => m.texto).join('')).toBe(antes);
  expect(r.marcas.filter(m => m.tipo !== 'suprimido').map(m => m.texto).join('')).toBe(despues);
});

async function resolver(pool: Pool, entrada: unknown) {
  const r = await compararRedacciones(pool, entrada);
  if (r.estado !== 'consulta') throw new Error(r.estado);
  return r;
}

const primera = {
  fechaVigencia: '2013-06-06', fechaPublicacion: '2013-06-05', idNorma: 'BOE-A-2013-5941', text: ' A \n',
};
const segunda = {
  fechaVigencia: '2019-03-06', fechaPublicacion: '2019-03-05', idNorma: 'BOE-A-2019-3108', text: ' B \n',
};

async function versiones(pool: Pool, lista: unknown[]) {
  await pool.query("UPDATE source_blocks SET versions = $1 WHERE block_id = 'a9'", [JSON.stringify(lista)]);
}

async function ficha(pool: Pool, cambios: Record<string, unknown>) {
  await pool.query('UPDATE source_docs SET metadata = $1', [{ ...lau, ...cambios }]);
}

conBase('una fecha, misma redacción y vuelta atrás conservan el orden y los blancos', async ({ pool }) => {
  await versiones(pool, [segunda, primera]);
  const simple = await resolver(pool, consulta);
  expect(simple).toMatchObject({ comparada: null, marcas: null, original: { texto: primera.text } });
  const misma = await resolver(pool, { ...consulta, compararCon: '2016-01-01' });
  expect(misma.marcas).toEqual([{ tipo: 'igual', etiqueta: 'Sin cambios', texto: primera.text }]);
  const inversa = await resolver(pool, { ...consulta, fecha: dosFechas.compararCon, compararCon: consulta.fecha });
  expect(inversa.original).toMatchObject({ fecha: '2024-01-01', texto: segunda.text });
  expect(inversa.comparada).toEqual(simple.original);
  expect(inversa.marcas).toContainEqual({ tipo: 'suprimido', etiqueta: 'Texto suprimido', texto: 'B' });
  expect(inversa.marcas).toContainEqual({ tipo: 'añadido', etiqueta: 'Texto añadido', texto: 'A' });
});

conBase('límites exclusivos y última versión por vigencia, publicación, id y texto', async ({ pool }) => {
  await versiones(pool, [segunda, { ...segunda, fechaPublicacion: '2018-01-01', idNorma: 'Z', text: 'X' },
    { ...segunda, idNorma: 'BOE-A-2019-3107', text: 'Y' }, primera]);
  const r = await resolver(pool, { ...consulta, fecha: primera.fechaVigencia, compararCon: segunda.fechaVigencia });
  expect(r.original).toMatchObject({ texto: primera.text, vigenteHasta: segunda.fechaVigencia, ultimaDisponible: null });
  expect(r.comparada).toMatchObject({ texto: segunda.text, vigenteHasta: null,
    estaRedaccion: ruta + '&redaccion=2019-03-06&fijada=BOE-A-2019-3108#articulo',
    ultimaDisponible: '/normas/BOE-A-1994-26003?bloque=a9#articulo' });

  const futura = { ...segunda, fechaVigencia: '2099-12-01', idNorma: 'sin BOE', text: 'Futura' };
  await versiones(pool, [primera, futura, segunda, { ...futura, text: 'Anterior' }]);
  const futuraConsulta = await resolver(pool, { ...consulta, fecha: '2099-11-30', compararCon: '2100-01-01' });
  expect(futuraConsulta.original).toMatchObject({ texto: segunda.text, vigenteHasta: '2099-12-01', ultimaDisponible: null });
  expect(futuraConsulta.comparada).toMatchObject({ texto: 'Futura', estaRedaccion: null, publicacion: null,
    ultimaDisponible: ruta + '#articulo' });
  for (const lado of [futuraConsulta.original, futuraConsulta.comparada]) {
    if (lado?.estado !== 'vigente') throw new Error('Falta el literal');
    expect(JSON.stringify([lado.publicacion, lado.estaRedaccion, lado.ultimaDisponible])).not.toMatch(/2099-11-30|2100-01-01/);
  }
});

conBase('sin bloque, marca antigua, revisión incompleta y ausencia de punto de avance', async ({ pool }) => {
  const falta = { version: 1, estado: 'copia_no_disponible' };
  expect(await compararRedacciones(pool, { ...consulta, blockId: 'no-existe' }))
    .toEqual({ version: 1, estado: 'bloque_no_localizado' });
  expect(await compararRedacciones(pool, { ...consulta, marcaCopia: 'antigua' })).toEqual(falta);
  expect(await compararRedacciones(pool, { ...consulta, normaId: 'BOE-A-1000-1' })).toEqual(falta);
  await pool.query("UPDATE source_docs SET copy_updated_at = 'otra'");
  expect(await compararRedacciones(pool, consulta)).toEqual(falta);
  await pool.query('UPDATE source_docs SET copy_updated_at = source_updated_at; DELETE FROM boe_copy_checkpoint');
  expect(await compararRedacciones(pool, consulta)).toEqual(falta);
});

conBase('texto vacío, solo blancos o falta de versiones nunca generan marcas ni literales', async ({ pool }) => {
  const vacio = { estado: 'sin_texto', fecha: consulta.fecha };
  const vacio2 = { ...vacio, fecha: dosFechas.compararCon };
  await versiones(pool, [{ ...primera, text: '' }, segunda]);
  const a = await resolver(pool, dosFechas);
  expect(a.original).toEqual(vacio);
  expect(a.comparada).toMatchObject({ texto: segunda.text });
  expect(a.marcas).toBeNull();
  await versiones(pool, [primera, { ...segunda, text: ' \t\n' }]);
  const b = await resolver(pool, dosFechas);
  expect(b.comparada).toEqual(vacio2);
  expect(b.marcas).toBeNull();
  await versiones(pool, [{ ...primera, text: ' ' }]);
  const c = await resolver(pool, dosFechas);
  expect(c.original).toEqual(vacio);
  expect(c.comparada).toEqual(vacio2);
  expect(c.marcas).toBeNull();
  await versiones(pool, []);
  const d = await resolver(pool, consulta);
  expect(d.original).toEqual({ estado: 'no_vigente_en_fecha', fecha: consulta.fecha });
  expect(d.marcas).toBeNull();
});

conBase('anulación y derogaciones conservan el motivo, sin atribuirles texto aplicable', async ({ pool }) => {
  const fecha = consulta.fecha;
  await ficha(pool, { anulada: true });
  expect((await resolver(pool, consulta)).original).toEqual({ estado: 'norma_anulada', fecha });
  await ficha(pool, { derogada: true, fechaDerogacion: null });
  expect((await resolver(pool, consulta)).original).toEqual({ estado: 'norma_derogada_sin_fecha', fecha });
  const desde = '2016-04-04';
  await ficha(pool, { derogada: true, fechaDerogacion: desde });
  const r = await resolver(pool, { ...consulta, compararCon: desde });
  expect(r.original).toMatchObject({ estado: 'vigente', vigenteHasta: desde });
  expect(r.comparada).toEqual({ estado: 'norma_derogada', fecha: desde, desde });
  expect(r.marcas).toBeNull();
  await ficha(pool, {});
  await versiones(pool, [{ ...segunda, text: 'Artículo 9. (Derogado)' }, primera]);
  const articulo = await resolver(pool, dosFechas);
  expect(articulo.comparada).toEqual({ estado: 'articulo_derogado', fecha: '2024-01-01', desde: '2019-03-06' });
  expect(articulo.marcas).toBeNull();
});

conBase('error técnico uniforme ante contradicción, datos mal formados o fallo de lectura', async ({ pool }) => {
  const fallo = new Error('No se pudo consultar la copia del BOE');
  for (const cambios of [{ id: 'BOE-A-1900-1' }, { source: 'otra' }, { fechaActualizacion: '' }]) {
    await ficha(pool, cambios);
    await expect(compararRedacciones(pool, consulta)).rejects.toEqual(fallo);
  }
  await ficha(pool, { fechaActualizacion: '  ' });
  await expect(compararRedacciones(pool, { ...consulta, marcaCopia: 'otra' })).rejects.toEqual(fallo);
  await ficha(pool, {});
  await versiones(pool, [{ ...primera, fechaVigencia: 'dato privado' }]);
  await expect(compararRedacciones(pool, consulta)).rejects.toEqual(fallo);
  await pool.query('DROP TABLE source_blocks');
  await expect(compararRedacciones(pool, consulta)).rejects.toEqual(fallo);
  await expect(compararRedacciones(pool, { ...consulta, fecha: '2015-02-30' })).rejects.toBeInstanceOf(ZodError);
  await expect(compararRedacciones(pool, { ...consulta, texto: 'libre' })).rejects.toBeInstanceOf(ZodError);
});

conBase('una clave de bloque duplicada en una copia dañada impide seleccionar el primero', async ({ pool }) => {
  await pool.query(`
    ALTER TABLE source_blocks DROP CONSTRAINT source_blocks_pkey;
    INSERT INTO source_blocks SELECT * FROM source_blocks WHERE block_id = 'a9';
  `);
  await expect(compararRedacciones(pool, consulta)).rejects.toThrow('No se pudo consultar la copia del BOE');
});
