import { expect, test } from 'vitest';
import {
  politicaRetencion, vencimiento, type Categoria, type PoliticaRetencion,
} from '../../../src/expediente/claves/retencion';

const politica: PoliticaRetencion = Object.freeze({
  originales: 35, pasajes: 30, derivados: 60, temporales: 0, registros: 1,
  copiasDatos: 35, copiasClaves: 30,
});
const origen = new Date('2024-12-31T23:30:00.000Z');

test.each(Object.keys(politica))('exige %s en días enteros seguros sin convertir', campo => {
  const parcial: Record<string, unknown> = { ...politica };
  delete parcial[campo];
  expect(politicaRetencion.safeParse(parcial).success).toBe(false);
  for (const valor of [-1, 0.5, NaN, Infinity, -Infinity, 2 ** 53, '2', null, true]) {
    const base = { ...politica, copiasClaves: 0 };
    expect(politicaRetencion.safeParse({ ...base, [campo]: valor }).success).toBe(false);
  }
});

test('solo exige que la ventana de claves sea menor que la de datos', () => {
  expect(politicaRetencion.parse(politica)).toEqual(politica);
  expect(politicaRetencion.safeParse({ ...politica, extra: 1 }).success).toBe(false);
  for (const [copiasDatos, copiasClaves] of [[30, 35], [35, 35], [0, 0]]) {
    expect(politicaRetencion.safeParse({ ...politica, copiasDatos, copiasClaves }).success).toBe(false);
  }
  const cero = {
    originales: 0, pasajes: 0, derivados: 0, temporales: 0, registros: 0,
    copiasDatos: 1, copiasClaves: 0,
  };
  expect(politicaRetencion.parse(cero)).toEqual(cero);
  expect(politicaRetencion.parse({ ...cero, registros: Number.MAX_SAFE_INTEGER }).registros)
    .toBe(Number.MAX_SAFE_INTEGER);
});

test.each<[Categoria, string]>([
  ['originales', '2025-02-04'], ['pasajes', '2025-01-30'], ['derivados', '2025-03-01'],
  ['temporales', '2024-12-31'], ['registros', '2025-01-01'],
])('usa el plazo de %s y devuelve otra fecha sin alterar el origen', (categoria, esperado) => {
  const fecha = vencimiento(categoria, origen, politica);
  expect(fecha).not.toBe(origen);
  expect(fecha.toISOString()).toBe(esperado + 'T23:30:00.000Z');
  expect(origen.toISOString()).toBe('2024-12-31T23:30:00.000Z');
  expect(vencimiento(categoria, origen, { ...politica, [categoria]: 0 })).toEqual(origen);
});

test.each([
  ['2024-02-28', '2024-02-29'], ['2024-03-30', '2024-03-31'], ['2024-10-26', '2024-10-27'],
])('conserva la hora UTC desde %s', (inicio, fin) => {
  const hora = 'T14:12:34.567Z';
  expect(vencimiento('registros', new Date(inicio + hora), politica).toISOString()).toBe(fin + hora);
});

test('valida los tres argumentos en cada llamada sin exponer datos del despacho', () => {
  for (const campo of ['copiasDatos', 'copiasClaves', 'clientePrivado', 'constructor']) {
    expect(() => vencimiento(campo as Categoria, origen, politica)).toThrow(/^Retención inválida$/);
  }
  for (const fecha of [new Date(NaN), 'clientePrivado', 0, null]) {
    expect(() => vencimiento('pasajes', fecha as Date, politica)).toThrow(/^Retención inválida$/);
  }
  const parcial: Partial<PoliticaRetencion> = { ...politica };
  expect(vencimiento('pasajes', origen, parcial as PoliticaRetencion)).toBeInstanceOf(Date);
  delete parcial.registros;
  for (const datos of [parcial, { ...politica, clientePrivado: 1 }, { ...politica, copiasClaves: 35 }]) {
    expect(() => vencimiento('pasajes', origen, datos as PoliticaRetencion)).toThrow(/^Retención inválida$/);
  }
});

test('acepta el último instante representable y rechaza el desbordamiento', () => {
  const limite = new Date(8.64e15);
  expect(vencimiento('temporales', limite, politica)).toEqual(limite);
  expect(() => vencimiento('registros', limite, politica)).toThrow(/^Retención inválida$/);
});
