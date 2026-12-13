import { expect, test } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { consultaComparador, enlacePublicacion, enlaceRedaccion, vigenteHasta, respuestaComparador } from '../../src/comprobador/comparador';

const normaId = 'BOE-A-1994-26003';
const fecha = '2015-01-01';
const consulta = { normaId, blockId: 'a9', fecha };
const original = {
  fecha, estado: 'vigente', texto: 'Ley', idNorma: 'BOE-A-2013-5941',
  fechaPublicacion: '2013-06-05', vigenteDesde: '2013-06-06', vigenteHasta: null,
  publicacion: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2013-5941',
  estaRedaccion: '/normas/BOE-A-1994-26003?bloque=a9&redaccion=2013-06-06&fijada=BOE-A-2013-5941#articulo',
  ultimaDisponible: '/normas/BOE-A-1994-26003?bloque=a9#articulo',
};
const igual = { tipo: 'igual', etiqueta: 'Sin cambios', texto: 'Ley' };
const respuesta = {
  version: 1, estado: 'consulta', normaId, blockId: 'a9', marcaCopia: 'r1',
  original, comparada: original, marcas: [igual],
};

test('consulta estricta, identificadores acotados, fechas de calendario y revisión opcional', () => {
  expect(consultaComparador.parse(consulta)).toEqual(consulta);
  expect(consultaComparador.safeParse({ ...consulta, compararCon: '2024-02-29', marcaCopia: 'r1' }).success).toBe(true);
  for (const cambio of [
    { texto: 'libre' }, { normaId: 'https://boe.es' }, { normaId: 'BOE-a-1994-1' },
    { normaId: 'BOE-A-1994-' + '1'.repeat(190) }, { blockId: 'https://boe.es' }, { blockId: '' },
    { blockId: 'a 9' }, { blockId: 'a?9' }, { blockId: 'a#9' }, { blockId: 'a'.repeat(201) },
    { fecha: '2015-02-30' }, { compararCon: '2015-02-30' }, { marcaCopia: '' },
  ]) expect(consultaComparador.safeParse({ ...consulta, ...cambio }).success).toBe(false);
});

test('la respuesta exige marcas accesibles solo con dos textos y objetos cerrados', () => {
  expect(respuestaComparador.parse(respuesta)).toEqual(respuesta);
  for (const cambio of [
    { extra: 1 }, { version: 2 }, { marcaCopia: '' }, { original: { ...original, extra: 1 } },
    { original: { ...original, texto: '  ' } }, { marcas: [] }, { marcas: null },
    { comparada: null }, { original: { estado: 'sin_texto', fecha } },
    { comparada: { estado: 'no_vigente_en_fecha', fecha } },
    { marcas: [{ ...igual, etiqueta: 'Texto añadido' }] }, { marcas: [{ ...igual, extra: 1 }] },
  ]) expect(respuestaComparador.safeParse({ ...respuesta, ...cambio }).success).toBe(false);
  for (const marca of [igual, { tipo: 'añadido', etiqueta: 'Texto añadido' },
    { tipo: 'suprimido', etiqueta: 'Texto suprimido' }]) {
    expect(respuestaComparador.safeParse({ ...respuesta, marcas: [{ ...marca, texto: '' }] }).success).toBe(false);
  }
  for (const estado of ['copia_no_disponible', 'bloque_no_localizado']) {
    expect(respuestaComparador.parse({ version: 1, estado })).toEqual({ version: 1, estado });
    expect(respuestaComparador.safeParse({ version: 1, estado, marcas: null }).success).toBe(false);
  }
});

test('solo disposiciones BOE con una a seis cifras tienen publicación oficial', () => {
  expect(enlacePublicacion('BOE-A-2013-5941')).toBe('https://www.boe.es/diario_boe/txt.php?id=BOE-A-2013-5941');
  expect(enlacePublicacion('BOE-A-2019-3108')).toBe('https://www.boe.es/diario_boe/txt.php?id=BOE-A-2019-3108');
  for (const id of ['BOE-Z-0000-0', 'BOE-B-2024-123456']) {
    expect(enlacePublicacion(id)).toBe('https://www.boe.es/diario_boe/txt.php?id=' + id);
  }
  for (const id of ['', 'https://boe.es', 'BOE-A-2000-1234567', 'BOE-a-2013-1', 'BOE-1-2013-1',
    'BOE-A-2013-', 'BOE-AA-2013-1', 'BOE-A-201-1', 'BOE-A-20131-1', 'BOE-A-2013-1&x', 'xBOE-A-2013-1']) {
    expect(enlacePublicacion(id)).toBeNull();
  }
});

const desde = parseIsoDate('2013-06-06');
const v = { fechaVigencia: desde, fechaPublicacion: parseIsoDate('2013-06-05'), idNorma: original.idNorma, text: 'Ley' };
const otra = { ...v, fechaVigencia: parseIsoDate('2019-03-06') };

test('el retorno fija la pareja y exige que exista una única vez', () => {
  expect(enlaceRedaccion(normaId, 'a9', v, [otra, { ...v }, { ...v, idNorma: 'otra' }])).toBe(original.estaRedaccion);
  expect(enlaceRedaccion(normaId, 'a9', v, [otra])).toBeNull();
  expect(enlaceRedaccion(normaId, 'a9', v, [{ ...v, idNorma: 'otra' }])).toBeNull();
  expect(enlaceRedaccion(normaId, 'a9', v, [v, { ...v, text: 'Otro' }])).toBeNull();
  const especial = { ...v, idNorma: 'A &B#' };
  expect(enlaceRedaccion('N /', 'a +&á', especial, [especial]))
    .toBe('/normas/N%20%2F?bloque=a%20%2B%26%C3%A1&redaccion=2013-06-06&fijada=A+%26B%23#articulo');
});

test('fin exclusivo por la fecha superior más próxima, acotada por la derogación', () => {
  const proxima = parseIsoDate('2015-01-01');
  const anteriores = [{ ...v, fechaVigencia: parseIsoDate('2000-01-01') }, v, { ...v }];
  const versiones = [otra, ...anteriores, { ...v, fechaVigencia: proxima }];
  expect(vigenteHasta(versiones, desde, null)).toBe(proxima);
  expect(vigenteHasta(versiones.toReversed(), desde, otra.fechaVigencia)).toBe(proxima);
  expect(vigenteHasta(versiones, desde, parseIsoDate('2014-12-31'))).toBe('2014-12-31');
  expect(vigenteHasta(anteriores, desde, null)).toBeNull();
  expect(vigenteHasta([], desde, proxima)).toBe(proxima);
});

test('la respuesta no admite enlaces ajenos a la disposición y el bloque ni fechas privadas', () => {
  for (const cambio of [
    { publicacion: 'https://otro.example' },
    { publicacion: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2019-3108' },
    { estaRedaccion: original.estaRedaccion.replace('2013-06-06', fecha) },
    { ultimaDisponible: original.ultimaDisponible.replace('a9', 'a8') },
  ]) {
    const comparada = { ...original, ...cambio };
    expect(respuestaComparador.safeParse({ ...respuesta, comparada }).success).toBe(false);
  }
  expect(respuestaComparador.safeParse({ ...respuesta, original: { ...original, publicacion: 'otra' } }).success).toBe(false);
});

test('fronteras admitidas de los identificadores y separadores rechazados', () => {
  const larga = { ...consulta, normaId: 'BOE-A-1994-' + '1'.repeat(189), blockId: 'a'.repeat(200) };
  expect(consultaComparador.parse(larga)).toEqual(larga);
  for (const id of ['BOE-A-1994-', 'BOE-A-1994-2a', 'BOE-AA-1994-2', 'BOE-A-199-2', 'xBOE-A-1994-2']) {
    expect(consultaComparador.safeParse({ ...consulta, normaId: id }).success).toBe(false);
  }
  for (const id of ['a/9', ' ', 'a9?', '#9']) {
    expect(consultaComparador.safeParse({ ...consulta, blockId: id }).success).toBe(false);
  }
});
