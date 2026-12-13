import { expect, test } from 'vitest';
import { consultaIndice, respuestaIndice } from '../../src/indice/contrato';

const consulta = { texto: 'renta', fecha: '2024-02-29', limite: 1 };
const articulo = {
  normaId: 'BOE-A-1994-26003', blockId: 'a1', version: '2020-01-01~abc', parte: 1,
  pasaje: 'La renta', vigenteDesde: '2020-01-01', vigenteHasta: null,
  copiaDerogada: false, marcaCopia: '20241201',
};
const respuesta = { version: 1, resultados: [articulo] };

test('admite fechas civiles, ambos límites y la respuesta v1', () => {
  expect(consultaIndice.parse(consulta)).toEqual(consulta);
  expect(consultaIndice.parse({ ...consulta, limite: 50 }).limite).toBe(50);
  expect(respuestaIndice.parse(respuesta)).toEqual(respuesta);
});

test.each([
  { fecha: '29/02/2024' }, { fecha: '2023-02-29' }, { texto: '   ' },
  { limite: 0 }, { limite: 51 }, { limite: 1.5 }, { otro: true },
])('rechaza la consulta con %j', cambio => {
  expect(consultaIndice.safeParse({ ...consulta, ...cambio }).success).toBe(false);
});

test('exige versión 1 y objetos cerrados, también dentro de la lista', () => {
  for (const cambio of [{ version: 2 }, { extra: 1 }]) {
    expect(respuestaIndice.safeParse({ ...respuesta, ...cambio }).success).toBe(false);
  }
  for (const cambio of [
    { extra: 1 }, { parte: 0 }, { parte: 1.5 }, { vigenteDesde: 'ayer' }, { vigenteHasta: 'mañana' },
    { normaId: '' }, { blockId: '' }, { version: '' }, { pasaje: '' }, { marcaCopia: '' },
  ]) {
    expect(respuestaIndice.safeParse({ version: 1, resultados: [{ ...articulo, ...cambio }] }).success).toBe(false);
  }
});
