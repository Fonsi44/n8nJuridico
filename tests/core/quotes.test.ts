// NUEVO-PORQUE: comprueba la literalidad con el texto XML del artículo 9 de la LAU.
import { expect, test } from 'vitest';
import { verifyQuote } from '../../src/core/quotes';

const cuantia = 'La cuantía del contrato es < 500 euros y > 100 euros según el anexo.';

test('rechaza la cita que omite los límites de la cuantía', () => {
  expect(verifyQuote('La cuantía del contrato es 100 euros según el anexo', cuantia))
    .toEqual({ ok: false, reason: 'not_found' });
});

test('acepta los límites literales de la cuantía', () => {
  expect(verifyQuote('es < 500 euros y > 100 euros', cuantia)).toEqual({ ok: true });
});

const articulo9Lau =
  '\n        <p class="articulo">Artículo 9. Plazo mínimo.</p>\n        <p class="parrafo">1. La duración del arrendamiento será libremente pactada por las partes.</p>';
const cita = 'La duración del arrendamiento será libremente';
const inicio = 'La duración del arrendamiento';
const final = 'será libremente pactada por las partes.';

test.each([
  cita,
  '«La duración del\n  arrendamiento será libremente»',
  'Plazo mínimo. 1. La duración del arrendamiento',
  `… ${cita}`,
])('acepta la cita literal %j', (quote) => {
  expect(verifyQuote(quote, articulo9Lau)).toEqual({ ok: true });
});

test.each([
  'La duracion del arrendamiento será libremente',
  'la duración del arrendamiento será libremente',
  'La duración, del arrendamiento será libremente',
  `${cita} […] ${cita}`,
  `${cita} […] del arrendamiento será libremente pactada`,
])('rechaza la cita no literal %j', (quote) => {
  expect(verifyQuote(quote, articulo9Lau)).toEqual({ ok: false, reason: 'not_found' });
});

test.each(['[…]', '[...]', '…', '...'])('exige orden con el separador %j', (separator) => {
  expect(verifyQuote(`${inicio} ${separator} ${final}`, articulo9Lau)).toEqual({ ok: true });
  expect(verifyQuote(`${final} ${separator} ${inicio}`, articulo9Lau)).toEqual({
    ok: false,
    reason: 'not_found',
  });
});

test.each([
  'cinco años',
  'arrendamiento será libremente',
  '…',
  '',
  'Este fragmento no aparece en la fuente [...] cinco años',
])('da prioridad a la longitud mínima en %j', (quote) => {
  expect(verifyQuote(quote, articulo9Lau)).toEqual({ ok: false, reason: 'too_short' });
});

test('mide el mínimo en puntos de código', () => {
  const veinticuatro = '😀 abcd efgh ijklmnopqrst';
  const veinticinco = `${veinticuatro}u`;
  expect(verifyQuote(veinticuatro, veinticinco)).toEqual({ ok: false, reason: 'too_short' });
  expect(verifyQuote(veinticinco, veinticinco)).toEqual({ ok: true });
});

// Casos añadidos por la auditoría con Stryker (D27): todas las comillas exteriores y solo las exteriores.
test.each([
  ['“La duración del arrendamiento será libremente”'],
  ['„La duración del arrendamiento será libremente“'],
  ['"La duración del arrendamiento será libremente"'],
  ['  «La duración del arrendamiento será libremente»  '],
])('quita las comillas exteriores %s', (conComillas) => {
  expect(verifyQuote(conComillas, articulo9Lau)).toEqual({ ok: true });
});

test('una comilla solo al principio o solo al final no es exterior y se coteja', () => {
  expect(verifyQuote('«La duración del arrendamiento será libremente', articulo9Lau)).toEqual({ ok: false, reason: 'not_found' });
  expect(verifyQuote('La duración del arrendamiento será libremente»', articulo9Lau)).toEqual({ ok: false, reason: 'not_found' });
});

test('unas comillas interiores que llegan a un solo extremo no se quitan', () => {
  expect(verifyQuote('La duración del "arrendamiento será libremente"', articulo9Lau)).toEqual({ ok: false, reason: 'not_found' });
  expect(verifyQuote('"La duración del" arrendamiento será libremente', articulo9Lau)).toEqual({ ok: false, reason: 'not_found' });
});
