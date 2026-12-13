import { fc, test } from '@fast-check/vitest';
import { expect, vi } from 'vitest';
import { marcarCambios, type Marca } from '../../src/comprobador/marcas';

// Las pruebas de tope recorren hasta 1800 ediciones; con la cobertura perTest de Stryker superan los 5 s por defecto.
vi.setConfig({ testTimeout: 60_000 });

const casos = { seed: 20261211 };
const igual = (texto: string): Marca => ({ tipo: 'igual', etiqueta: 'Sin cambios', texto });
const baja = (texto: string): Marca => ({ tipo: 'suprimido', etiqueta: 'Texto suprimido', texto });
const alta = (texto: string): Marca => ({ tipo: 'añadido', etiqueta: 'Texto añadido', texto });

function comprobar(original: string, comparada: string) {
  const marcas = marcarCambios(original, comparada);
  expect(marcarCambios(original, comparada)).toEqual(marcas);
  for (const [i, marca] of marcas.entries()) {
    expect(marca.texto).not.toBe('');
    expect(marca.tipo).not.toBe(marcas[i - 1]?.tipo);
    if (marca.tipo === 'suprimido') expect(marcas[i - 1]?.tipo).not.toBe('añadido');
  }
  const sin = (tipo: Marca['tipo']) => marcas.filter(m => m.tipo !== tipo).map(m => m.texto).join('');
  expect(sin('añadido')).toBe(original);
  expect(sin('suprimido')).toBe(comparada);
  return marcas;
}

test('vacíos, solo espacios y redacciones idénticas', () => {
  expect(marcarCambios('', '')).toEqual([]);
  expect(marcarCambios('', '  ')).toEqual([alta('  ')]);
  expect(marcarCambios('a b', '')).toEqual([baja('a b')]);
  const texto = ' \r\nArtículo 9. 🖊️\t';
  expect(marcarCambios(texto, texto)).toEqual([igual(texto)]);
});

test('inserciones y supresiones en los extremos y en el interior', () => {
  expect(marcarCambios('fin', 'al fin')).toEqual([alta('al '), igual('fin')]);
  expect(marcarCambios('antes\na b', 'antes\nb')).toEqual([igual('antes\n'), baja('a '), igual('b')]);
  expect(marcarCambios('a b', 'a')).toEqual([igual('a'), baja(' b')]);
  expect(marcarCambios('a', 'a b')).toEqual([igual('a'), alta(' b')]);
});

test('conserva el tramo interior y agrupa cada sustitución en orden de lectura', () => {
  const marcas = comprobar('Uno\tA rige B\nfin', 'Dos A rige B  FIN');
  expect(marcas.filter(m => m.tipo === 'igual')).toEqual([igual('A rige B')]);
  expect(marcas.filter(m => m.tipo === 'suprimido')).toEqual([baja('Uno\t'), baja('\nfin')]);
  expect(marcas.filter(m => m.tipo === 'añadido')).toEqual([alta('Dos '), alta('  FIN')]);
});

test.each([
  ['art.', 'art,'], ['  ', ' '], ['sí', 'si'], ['Á', 'A\u0301'], ['\r\n', '\n'],
  ['🖊️', '🖊'], ['<ins>ley</ins>', '<del>ley</del>'], ['Ley', 'ley'],
])('sustituye tokens literales %j y %j sin interpretarlos', (a, b) => {
  const marcas = comprobar(a, b);
  expect(marcas).toContainEqual(baja(a));
  expect(marcas).toContainEqual(alta(b));
});

test('un empate entre tokens repetidos es determinista y mínimo', () => {
  const marcas = comprobar('a b a', 'b a b');
  expect(coste(marcas)).toBe(4);
});

test('la longitud del texto no limita el tramo común', () => {
  const texto = 'Artículo 9. '.repeat(10000);
  expect(marcarCambios(texto, texto + 'Fin')).toEqual([igual(texto), alta('Fin')]);
});

test('1800 ediciones conservan el ancla y 1801 descartan incluso el prefijo, en ambos sentidos', () => {
  const cola = ' x'.repeat(900);
  const dentro = 'ancla' + cola;
  const fuera = dentro + ' ';
  expect(marcarCambios('ancla', dentro)).toEqual([igual('ancla'), alta(cola)]);
  expect(marcarCambios(dentro, 'ancla')).toEqual([igual('ancla'), baja(cola)]);
  expect(marcarCambios('ancla', fuera)).toEqual([baja('ancla'), alta(fuera)]);
  expect(marcarCambios(fuera, 'ancla')).toEqual([baja(fuera), alta('ancla')]);
});

test('a igual número de tokens cada sustitución cuesta dos, se pierden ambos extremos al exceder el tope', () => {
  const a = 'inicio' + ' x'.repeat(900) + ' fin';
  const b = 'inicio' + ' y'.repeat(900) + ' fin';
  const marcas = marcarCambios(a, b);
  expect(coste(marcas)).toBe(1800);
  expect(marcas.at(0)).toEqual(igual('inicio '));
  expect(marcas.at(-1)).toEqual(igual(' fin'));
  const largo = 'inicio' + ' x'.repeat(901) + ' fin';
  const otro = 'inicio' + ' y'.repeat(901) + ' fin';
  expect(marcarCambios(largo, otro)).toEqual([baja(largo), alta(otro)]);
  expect(marcarCambios(otro, largo)).toEqual([baja(otro), alta(largo)]);
});

const texto = fc.array(fc.oneof(
  fc.string(), fc.constantFrom('a', 'b', 'á', ' ', '  ', '\t', '\r\n', '\u00a0', '🖊️', '<p>'),
), { maxLength: 32 }).map(partes => partes.join(''));

test.prop([texto, texto], casos)('reconstruye literalmente ambas versiones con marcas compactas', (a, b) => {
  comprobar(a, b);
});

function tokens(s: string) {
  return s.match(/\s+|\S+/g) ?? [];
}

function coste(marcas: Marca[]) {
  return marcas.reduce((suma, m) => suma + (m.tipo === 'igual' ? 0 : tokens(m.texto).length), 0);
}

// Oráculo independiente por programación dinámica, solo para textos cortos.
function costeMinimo(a: string[], b: string[]) {
  const lcs = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (const [i, x] of a.entries()) {
    for (const [j, y] of b.entries()) {
      lcs[i + 1]![j + 1] = x === y ? lcs[i]![j]! + 1 : Math.max(lcs[i]![j + 1]!, lcs[i + 1]![j]!);
    }
  }
  return a.length + b.length - 2 * lcs[a.length]![b.length]!;
}

const corto = fc.array(fc.constantFrom('a', 'b', ' ', '\t', '\n'), { maxLength: 16 }).map(p => p.join(''));

test.prop([corto, corto], casos)('el coste coincide con la subsecuencia común máxima', (a, b) => {
  expect(coste(comprobar(a, b))).toBe(costeMinimo(tokens(a), tokens(b)));
});
