// NUEVO-PORQUE: verifica la selección determinista por artículo y por redacción aplicable.
import { expect, test } from 'vitest';
import { parseIsoDate, type Block, type BlockVersion } from '../../src/domain/types';
import { defaultPlan } from '../../src/pipeline/plan';
import { selectBlocks } from '../../src/pipeline/select';

const date = parseIsoDate('2020-01-01');
const version = (text: string, effective = '2020-01-01', published = effective, idNorma = 'BOE-A-2020-1'): BlockVersion => ({
  idNorma, fechaVigencia: parseIsoDate(effective), fechaPublicacion: parseIsoDate(published), text,
});
const block = (blockId: string, titulo: string, ...versions: BlockVersion[]): Block => ({
  source: 'boe', normaId: 'BOE-A-2020-1', blockId, titulo, versions,
});

function select(blocks: Block[], question: string, keyTerms: string[], max = 8) {
  const plan = { ...defaultPlan(question, date), keyTerms };
  return selectBlocks(blocks, plan, question, date, max);
}

test('por texto cuenta términos distintos sin distinguir mayúsculas y desempata por orden de la norma', () => {
  const repeats = block('a4', 'Artículo 4', version('VIVIENDA vivienda vivienda'));
  const best = block('a9', 'Artículo 9', version('Plazo mínimo de la vivienda'));
  const tie = block('a1', 'Artículo 1', version('VIVIENDA'));
  const noMatch = block('a2', 'Vivienda. Plazo mínimo.', version('Objeto'));
  const preamble = block('preambulo', '', version('Vivienda plazo mínimo'));
  const signature = block('firma', '', version('Vivienda plazo mínimo'));
  const blocks = [preamble, signature, repeats, best, tie, noMatch];
  expect(select(blocks, '¿Cuál es el plazo?', ['VIVIENDA', 'vivienda', 'plazo mínimo', ''], 2)).toEqual([best, repeats]);
  expect(select(blocks, '¿Cuál es el plazo?', ['vivienda', 'plazo mínimo'])).toEqual([best, repeats, tie]);
  expect(blocks).toEqual([preamble, signature, repeats, best, tie, noMatch]);
});

test('las variantes repetidas de un término no alteran la relevancia y una palabra vacía no puntúa', () => {
  const first = block('a1', '', version('Vivienda'));
  const second = block('a2', '', version('Plazo mínimo y renta'));
  const unrelated = block('a3', '', version('Objeto'));
  expect(select([first, second, unrelated], '', ['vivienda', 'VIVIENDA', 'plazo mínimo', 'renta', ' ']))
    .toEqual([second, first]);
});

test('puntúa la redacción disponible en la fecha pedida y sus desempates de vigencia', () => {
  const future = block('a1', 'Artículo 1', version('alquiler vivienda', '2020-01-02'));
  const superseded = block('a2', 'Artículo 2', version('alquiler', '2018-01-01'), version('objeto'));
  const applicable = block('a3', 'Artículo 3', version('sin término', '2018-01-01'),
    version('alquiler', '2020-01-01', '2019-12-31'), version('objeto', '2020-01-02'));
  const laterPublication = block('a4', 'Artículo 4',
    version('objeto', '2020-01-01', '2019-12-29'), version('alquiler', '2020-01-01', '2019-12-30'));
  const laterId = block('a5', 'Artículo 5',
    version('objeto', '2020-01-01', '2020-01-01', 'BOE-A-2020-1'),
    version('alquiler', '2020-01-01', '2020-01-01', 'BOE-A-2020-2'));
  const finalTie = block('a6', 'Artículo 6', version('alquiler menor'), version('z sin coincidencia'));
  expect(select([future, superseded, applicable, laterPublication, laterId, finalTie], '', ['alquiler']))
    .toEqual([applicable, laterPublication, laterId]);
});

test('reconoce ceros iniciales, sufijos, abreviaturas y varias menciones explícitas', () => {
  const a9 = block('a9', 'Artículo 9', version('Vivienda'));
  const bis = block('a9-2', 'Artículo 9 bis', version('Renta'));
  const a10 = block('a10', 'Artículo 10. Prórroga', version('Plazo'));
  const annex = block('an', 'Anexo al artículo 9', version('Vivienda'));
  const blocks = [a10, annex, bis, a9];
  expect(select(blocks, '¿art. 009 de la ley?', ['renta'])).toEqual([a9]);
  expect(select(blocks, '¿Artículo 09 BIS y art 10?', ['vivienda'])).toEqual([a10, bis]);
  expect(select(blocks, '¿Artículo 09 BIS y art 10?', [], 1)).toEqual([a10]);
  expect(select(blocks, '¿art. 11?', ['plazo'])).toEqual([]);
});

test('no confunde números sin mención de artículo y admite un máximo vacío', () => {
  const a9 = block('a9', 'Artículo 9', version('Vivienda'));
  const a2 = block('a2', 'Artículo 2', version('Plazo de renta'));
  const blocks = [a9, a2];
  expect(select(blocks, '¿Cuál es el plazo en 9 años?', ['renta'])).toEqual([a2]);
  expect(select(blocks, '¿art. 9?', ['vivienda'], 0)).toEqual([]);
  expect(select(blocks, '¿Vivienda?', ['vivienda'], -1)).toEqual([]);
});
