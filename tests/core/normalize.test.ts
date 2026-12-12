// NUEVO-PORQUE: fija la normalización admitida para cotejar citas y números de artículo.
import { expect, test } from 'vitest';
import { normalizeArticleNumber, normalizeText } from '../../src/core/normalize';

test.each([
  ['a < b > c', 'a < b > c'],
  ['<5 y >3', '<5 y >3'],
  ['<p>uno</p><br/>dos', 'uno dos'],
  ['<p class="x">a</p>', 'a'],
  ['<X-2>uno</X-2>', 'uno'],
  ['<a=b>', '<a=b>'],
  ['<p<br/>data-x="1">dos', 'dos'],
  ['<<>>', '<<>>'],
  ['«a» “b” „c" ‘d’', '"a" "b" "c" \'d\''],
  ['a–b—c‐d‑e', 'a-b-c-d-e'],
  [' \tLa\u00a0\u00a0duración\n mínima. ', 'La duración mínima.'],
  ['<p>uno</p><p class="parrafo">dos</p>', 'uno dos'],
  ['Cafe\u0301, Sí.', 'Café, Sí.'],
])('normaliza %j a %j', (input, expected) => {
  expect(normalizeText(input)).toBe(expected);
});

test.each([
  ['Artículo 9', '9'],
  ['artículo 09', '9'],
  ['art 09', '9'],
  ['Art. 9', '9'],
  ['9', '9'],
  ['4bis', '4-bis'],
  ['4 bis', '4-bis'],
  ['4 BIS', '4-bis'],
  ['art. 4 ter', '4-ter'],
  ['000', '0'],
  ['art. 0009007199254740993 decies', '9007199254740993-decies'],
  ['Disposición adicional primera', null],
  ['Disposición adicional 4', null],
  ['foo', null],
])('normaliza el número de artículo %j a %j', (input, expected) => {
  expect(normalizeArticleNumber(input)).toBe(expected);
});

// Casos añadidos por la auditoría con Stryker (D27).
test.each([
  ['art  9', '9'],
  ['art.9', '9'],
  ['art.  9', '9'],
  [' 9 ', '9'],
  ['100', '100'],
  ['007', '7'],
  ['Artículo 9', '9'],
])('normalizeArticleNumber(%j) -> %j', (entrada, esperado) => {
  expect(normalizeArticleNumber(entrada)).toBe(esperado);
});

test.each(['9 foo', 'art 9 bis x', 'Artículo'])('normalizeArticleNumber(%j) -> null', (entrada) => {
  expect(normalizeArticleNumber(entrada)).toBeNull();
});
