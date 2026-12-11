// NUEVO-PORQUE: comprueba la vigencia histórica con las redacciones oficiales del a38.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { resolveVigencia } from '../../../src/core/vigencia';
import { parseIsoDate } from '../../../src/domain/types';
import { parseFullText, parseMetadata } from '../../../src/sources/boe/parse';

it('reconoce las dos derogaciones del artículo 38 y los periodos vigentes', () => {
  const fixture = (name: string) => readFileSync(new URL(`../../fixtures/boe/${name}`, import.meta.url), 'utf8');
  const norma = parseMetadata(JSON.parse(fixture('lau-metadatos.json')));
  const bloque = parseFullText(norma.id, fixture('lau-texto.xml')).find(b => b.blockId === 'a38');
  expect(bloque).toBeDefined();
  if (!bloque) throw new Error('Falta el a38 en la LAU');
  const vigencia = (date: string) => resolveVigencia(norma, bloque, parseIsoDate(date));

  expect(vigencia('2000-06-01')).toMatchObject({
    kind: 'vigente', version: { text: expect.stringMatching(/^Artículo 38\. Competencia\./) },
  });
  expect(vigencia('2010-01-01')).toEqual({ kind: 'articulo_derogado', desde: '2001-01-08' });
  expect(vigencia('2026-10-01')).toMatchObject({
    kind: 'vigente', version: { text: expect.stringMatching(/^Artículo 38\. Sujetos responsables\./) },
  });
  expect(vigencia('2026-10-05')).toEqual({ kind: 'articulo_derogado', desde: '2026-10-02' });
  expect(vigencia('2026-12-11')).toMatchObject({
    kind: 'vigente', version: { text: expect.stringMatching(/^Artículo 38\. Sujetos responsables\./) },
  });
});
