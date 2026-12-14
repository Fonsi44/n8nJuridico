// NUEVO-PORQUE: comprobar la consulta única y el cruce estricto de redacciones.
import { createHash } from 'node:crypto';
import pg from 'pg';
import { beforeEach, expect, test, vi } from 'vitest';
import { comprobarPosicion, crearOrdenArticulo, posicion } from '../../eval/articulo';
import { parseIsoDate } from '../../src/domain/types';
import type { ArticuloIndice, RespuestaIndice } from '../../src/indice/contrato';
import { buscarEnIndice } from '../../src/indice/proveedor';
import type { EntradaOrden } from '../../src/pipeline/run';

vi.mock('../../src/indice/proveedor', () => ({ buscarEnIndice: vi.fn() }));
const buscar = vi.mocked(buscarEnIndice);
beforeEach(() => { buscar.mockReset(); });
const pool = new pg.Pool();
const refDate = parseIsoDate('2014-05-01');
const hasta = parseIsoDate('2020-04-04');
const texto = ' \n Vivienda y PLAZO\t con tíldes. ';
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const version = { idNorma: 'reforma', fechaPublicacion: refDate, fechaVigencia: refDate, hasta, huellaPasaje: sha(texto) };
const entrada: EntradaOrden = {
  anulada: false, fechaDerogacion: parseIsoDate('2021-01-01'), huellaFicha: sha('ficha'),
  normaId: 'A', marcaFicha: 'm', copiaDerogada: true, refDate, keyTerms: [' ViviEnda ', '  ', 'PLAZO', 'vivienda', 'plazo '],
  bolsa: ['a','b','c'].map(blockId => ({ blockId, version, huellaRubrica: sha(blockId), elegible: true })),
};
const fila = (blockId: string, normaId = 'A'): ArticuloIndice => ({
  blockId, normaId, marcaCopia: 'm', copiaDerogada: true, parte: 2, pasaje: 'localizador',
  vigenteDesde: refDate, vigenteHasta: hasta, version: refDate + '~' + version.huellaPasaje.slice(0,12),
});
const ok = (...resultados: ArticuloIndice[]) => buscar.mockResolvedValue({ version: 1, resultados });

test('una consulta global por intento, cruza ambos ids, conserva posiciones, partes y huecos', async () => {
  ok(fila('a','B'), fila('c'), fila('fuera'), fila('a'), fila('b','B'));
  const orden = crearOrdenArticulo(pool);
  const otra = { ...entrada, normaId: 'B', keyTerms: ['vivienda', 'plazo'] };
  expect(await Promise.all([orden(entrada), orden(otra)])).toStrictEqual([['c','a'],['a','b']]);
  expect(buscar).toHaveBeenCalledExactlyOnceWith(pool, { texto: 'vivienda plazo', fecha: refDate, limite: 50 });
  expect(await crearOrdenArticulo(pool)(entrada)).toEqual(['c','a']);
  expect(buscar).toHaveBeenCalledTimes(2);
});

test('la bolsa vacía o sin términos no consulta, el resultado vacío sí', async () => {
  ok();
  const ordenar = crearOrdenArticulo(pool);
  expect(await ordenar({ ...entrada, bolsa: [] })).toEqual([]);
  expect(await crearOrdenArticulo(pool)({ ...entrada, keyTerms: [' ', '\t'] })).toEqual([]);
  expect(buscar).not.toHaveBeenCalled();
  expect(await ordenar(entrada)).toEqual([]);
  expect(buscar).toHaveBeenCalledTimes(1);
});

test('exige consulta estable incluso con respuesta vacía', async () => {
  ok();
  for (const cambio of [{ refDate: hasta }, { keyTerms: ['plazo','vivienda'] }, { keyTerms: [] }]) {
    const ordenar = crearOrdenArticulo(pool);
    await ordenar(entrada);
    await expect(ordenar({ ...entrada, ...cambio })).rejects.toThrow();
  }
  expect(buscar).toHaveBeenCalledTimes(3);
});

test('acepta final abierto e inicio inclusivo, incluso en la posición 50', async () => {
  ok(...Array.from({ length: 49 }, (_, i) => fila(String(i))), { ...fila('a'), vigenteHasta: null });
  const e = { ...entrada, bolsa: [{ ...entrada.bolsa[0]!, version: { ...version, hasta: null } }] };
  expect(await crearOrdenArticulo(pool)(e)).toEqual(['a']);
  expect(await crearOrdenArticulo(pool)({ ...e, refDate: hasta })).toEqual(['a']);
});

test('el proveedor caído nunca equivale a cero resultados', async () => {
  buscar.mockRejectedValue(new Error('secreto'));
  await expect(crearOrdenArticulo(pool)(entrada)).rejects.toThrow('Intento de orden de artículos inválido');
});

test.each([
  { marcaCopia: 'otra' }, { copiaDerogada: false }, { version: 'mal' }, { vigenteHasta: null },
  { vigenteHasta: '2021-01-01' }, { vigenteDesde: '2013-01-01' }, { parte: 0 }, { pasaje: '' },
  ...[texto.trim(), texto.replace('\n',''), texto.normalize('NFD')].map(t => ({ version: refDate + '~' + sha(t).slice(0,12) })),
])('invalida la contradicción %j', async cambio => {
  ok({ ...fila('a'), ...cambio });
  await expect(crearOrdenArticulo(pool)(entrada)).rejects.toThrow();
});

test.each([parseIsoDate('2000-01-01'), hasta, parseIsoDate('2021-01-01')])('fuera del intervalo en %s', async fecha => {
  ok(fila('a'));
  await expect(crearOrdenArticulo(pool)({ ...entrada, refDate: fecha })).rejects.toThrow();
});

test('rechaza versión ausente, huella truncada, identidad duplicada o campos extra', async () => {
  ok(fila('a'));
  for (const v of [null, { ...version, huellaPasaje: version.huellaPasaje.slice(0,12) }, { ...version, texto }]) {
    await expect(crearOrdenArticulo(pool)({ ...entrada, bolsa: [{ ...entrada.bolsa[0]!, version: v }] })).rejects.toThrow();
  }
  await expect(crearOrdenArticulo(pool)({ ...entrada, bolsa: entrada.bolsa.concat(entrada.bolsa) })).rejects.toThrow();
});

test('rechaza respuestas no v1, largas y duplicadas incluso fuera de la bolsa', async () => {
  for (const respuesta of [
    { version: 2, resultados: [] }, { version: 1, resultados: [], extra: true }, {},
    { version: 1, resultados: Array.from({ length: 51 }, (_, i) => fila(String(i))) },
    { version: 1, resultados: [fila('b'), { ...fila('b'), parte: 3 }] },
    { version: 1, resultados: [fila('x','B'), fila('x','B')] },
  ]) {
    buscar.mockResolvedValueOnce(respuesta as RespuestaIndice);
    await expect(crearOrdenArticulo(pool)(entrada)).rejects.toThrow();
  }
});

test('no confunde pares con separadores', async () => {
  ok(fila('a#b'), fila('b','A#a'));
  expect(await crearOrdenArticulo(pool)(entrada)).toEqual([]);
});

test('una clave rota fuera de bolsa tampoco certifica una consulta vacía', async () => {
  ok({ ...fila('otro'), version: 'sin clave' });
  await expect(crearOrdenArticulo(pool)(entrada)).rejects.toThrow();
});

test('exige huella íntegra y clave completa, sin aceptar prefijos o sufijos sobrantes', async () => {
  const valida = fila('a');
  for (const extra of ['0',' ']) {
    for (const huellaPasaje of [version.huellaPasaje + extra, extra + version.huellaPasaje]) {
      ok(valida);
      const bolsa = [{ ...entrada.bolsa[0]!, version: { ...version, huellaPasaje } }];
      await expect(crearOrdenArticulo(pool)({ ...entrada, bolsa })).rejects.toThrow();
    }
    for (const clave of [valida.version + extra, refDate + extra + valida.version, '2000-01-01~123456789abc']) {
      ok({ ...valida, version: clave, blockId: 'fuera' });
      await expect(crearOrdenArticulo(pool)(entrada)).rejects.toThrow();
    }
  }
});

test('la copia derogada admite historia anterior a la baja y posiciones sin evidencia', async () => {
  ok(fila('b'));
  for (const elegible of [true,false]) {
    const bolsa = entrada.bolsa.map(b => ({ ...b, elegible }));
    expect(await crearOrdenArticulo(pool)({ ...entrada, bolsa })).toEqual(['b']);
  }
  const bolsa = entrada.bolsa.map(b => ({ ...b, elegible: false }));
  expect(await crearOrdenArticulo(pool)({ ...entrada, bolsa, anulada: true, fechaDerogacion: null })).toEqual(['b']);
});

test('la ficha y cada miembro exigen forma estricta y elegibilidad compatible antes de consultar', async () => {
  ok();
  for (const cambio of [
    { anulada: true }, { anulada: undefined }, { fechaDerogacion: null }, { fechaDerogacion: undefined },
    { fechaDerogacion: refDate, copiaDerogada: false }, { fechaDerogacion: '2010-01-01' },
    { fechaDerogacion: '2021-02-29' }, { huellaFicha: undefined }, { huellaFicha: 'a'.repeat(63) },
    { huellaFicha: 'A'.repeat(64) }, { titulo: 'privado' },
    ...[{ version: null }, { elegible: undefined }, { elegible: 1 }, { huellaRubrica: undefined },
      { huellaRubrica: '0'.repeat(12) }, { titulo: 'privado' }].map(x => ({ bolsa: [{ ...entrada.bolsa[0], ...x }] })),
  ]) {
    await expect(crearOrdenArticulo(pool)({ ...entrada, ...cambio } as EntradaOrden)).rejects.toThrow('Intento de orden de artículos inválido');
  }
  expect(buscar).not.toHaveBeenCalled();
});

test('la posición debe corresponder a la norma y al inicio aun si coincide la clave corta', () => {
  const { pasaje, ...datos } = fila('b');
  const p = posicion.parse({ ...datos, puesto: 1, huellaParte: sha(pasaje) });
  comprobarPosicion(entrada,p);
  for (const cambio of [{ normaId: 'otra' }, { vigenteDesde: '2013-01-01' }]) {
    expect(() => comprobarPosicion(entrada, { ...p, ...cambio })).toThrow('Intento de orden de artículos inválido');
  }
});
