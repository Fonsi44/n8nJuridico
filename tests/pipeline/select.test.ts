// NUEVO-PORQUE: verifica la selección determinista por artículo y por redacción aplicable.
import { readFileSync } from 'node:fs';
import { fc, test as prueba } from '@fast-check/vitest';
import { expect, test } from 'vitest';
import { parseIsoDate, type Block, type BlockVersion } from '../../src/domain/types';
import { defaultPlan } from '../../src/pipeline/plan';
import { selectBlocks } from '../../src/pipeline/select';
import { parseBlock, parseFullText } from '../../src/sources/boe/parse';

const date = parseIsoDate('2020-01-01');
const version = (text: string, effective = '2020-01-01', published = effective, idNorma = 'BOE-A-2020-1'): BlockVersion => ({
  idNorma, fechaVigencia: parseIsoDate(effective), fechaPublicacion: parseIsoDate(published), text,
});
const block = (blockId: string, titulo: string, ...versions: BlockVersion[]): Block => ({
  source: 'boe', normaId: 'BOE-A-2020-1', blockId, titulo, versions,
});
const fixture = (name: string) => readFileSync(new URL(`../fixtures/boe/${name}`, import.meta.url), 'utf8');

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

test('encuentra el artículo dieciocho de la LPH con una referencia numérica', () => {
  const article = parseBlock('BOE-A-1960-10906', fixture('lph-adieciocho.xml'));
  expect(article.titulo).toBe('Artículo dieciocho');
  expect(select([article], '¿Qué dice el artículo 18 de la LPH?', [])).toEqual([article]);
});

test('selecciona los artículos 9 y 10 de la LAU con una sola mención plural', () => {
  const blocks = parseFullText('BOE-A-1994-26003', fixture('lau-texto.xml'));
  expect(select(blocks, '¿Qué dicen los artículos 9 y 10 de la LAU?', []).map(b => b.blockId))
    .toEqual(['a9', 'a10']);
});

test('mantiene los sufijos y el orden de la norma en una enumeración de artículos', () => {
  const third = block('a3', 'Artículo 3', version('Vivienda'));
  const ninth = block('a9', 'Artículo 9', version('Plazo'));
  const bis = block('a9-2', 'Artículo noveno bis', version('Renta'));
  const tenth = block('a10', 'Artículo 10. Prórroga', version('Plazo'));
  const annex = block('an', 'Anexo al artículo 9', version('Vivienda'));
  const unknown = block('au', 'Artículo adicional', version('Vivienda'));
  expect(select([third, ninth, bis, tenth, annex, unknown], '¿Arts. 09 BIS, 10 y 3?', []))
    .toEqual([third, bis, tenth]);
  expect(select([ninth, tenth], '¿Art. 9 y 10 años?', [])).toEqual([ninth]);
  expect(select([ninth, tenth], '¿Artículos 9 y 10a?', [])).toEqual([ninth]);
});

test('no confunde números sin mención de artículo y admite un máximo vacío', () => {
  const a9 = block('a9', 'Artículo 9', version('Vivienda'));
  const a2 = block('a2', 'Artículo 2', version('Plazo de renta'));
  const blocks = [a9, a2];
  expect(select(blocks, '¿Cuál es el plazo en 9 años?', ['renta'])).toEqual([a2]);
  expect(select(blocks, '¿art. 9?', ['vivienda'], 0)).toEqual([]);
  expect(select(blocks, '¿Vivienda?', ['vivienda'], -1)).toEqual([]);
});

function puntuar(blocks: Block[], keyTerms: string[], puntuacion?: Parameters<typeof selectBlocks>[5], max = 8) {
  return selectBlocks(blocks, { ...defaultPlan('', date), keyTerms }, '', date, max, puntuacion)
    .map(({ blockId }) => blockId);
}

test('descontarComunes antepone el término raro de la norma al que repiten casi todos sus bloques', () => {
  const blocks = [
    block('x1', '', version('Ley de arrendamientos urbanos: vivienda')),
    block('x2', '', version('arrendamientos urbanos, vivienda')),
    block('oro', '', version('Derecho de adquisición preferente')),
    block('x3', '', version('Arrendamientos urbanos')),
    block('x4', '', version('Objeto')),
  ];
  const terms = ['arrendamientos urbanos', 'vivienda', 'adquisición preferente'];
  expect(puntuar(blocks, terms, undefined, 2)).toEqual(['x1', 'x2']);
  expect(puntuar(blocks, terms, {}, 2)).toEqual(['x1', 'x2']);
  expect(puntuar(blocks, terms, { descontarComunes: false }, 2)).toEqual(['x1', 'x2']);
  expect(puntuar(blocks, terms, { descontarComunes: true }, 2)).toEqual(['oro', 'x1']);
  expect(puntuar(blocks, terms, { descontarComunes: true })).toEqual(['oro', 'x1', 'x2', 'x3']);
});

test('descontarComunes reordena sin descartar y empata por número de términos y orden de la norma', () => {
  const blocks = [
    block('a1', '', version('ley')),
    block('a2', '', version('ley y fianza')),
    block('a3', '', version('ley')),
    block('a4', '', version('ley, plazo y renta')),
    block('a5', '', version('ley y plazo')),
  ];
  expect(puntuar(blocks, ['ley', 'fianza', 'plazo', 'renta'], { descontarComunes: true }))
    .toEqual(['a4', 'a2', 'a5', 'a1', 'a3']);
  expect(puntuar(blocks, ['ley', 'fianza', 'plazo', 'renta'])).toEqual(['a4', 'a2', 'a5', 'a1', 'a3']);
  expect(puntuar(blocks, ['ley'], { descontarComunes: true })).toEqual(['a1', 'a2', 'a3', 'a4', 'a5']);
});

test('porPalabras casa cada palabra de contenido en singular o plural, sin tildes ni mayúsculas', () => {
  const oro = block('oro', '', version('Los DERECHOS de acceso, rectificación y supresión podrán ejercerse por representante'));
  const intereses = block('int', '', version('Los intereses de demora y tres meses'));
  const otro = block('otro', '', version('Objeto de la ley'));
  const blocks = [otro, oro, intereses];
  const terms = ['derecho de acceso', 'Derecho de Rectificacion'];
  expect(puntuar(blocks, terms)).toEqual([]);
  expect(puntuar(blocks, terms, { porPalabras: true })).toEqual(['oro']);
  expect(puntuar(blocks, ['interés de demora'], { porPalabras: true })).toEqual(['int']);
  expect(puntuar(blocks, ['mes'], { porPalabras: true })).toEqual(['int']);
  expect(puntuar(blocks, ['acceso supresión'], { porPalabras: true })).toEqual(['oro']);
});

test('porPalabras compara palabras enteras y deja la coincidencia literal a los términos sin contenido', () => {
  const contacto = block('c', '', version('Datos de contacto. Me consta'));
  const renta = block('r', '', version('Plazo de la renta'));
  const blocks = [contacto, renta];
  expect(puntuar(blocks, ['acto'])).toEqual(['c']);
  expect(puntuar(blocks, ['acto'], { porPalabras: true })).toEqual([]);
  expect(puntuar(blocks, ['mes'], { porPalabras: true })).toEqual([]);
  expect(puntuar(blocks, ['de la'], { porPalabras: true })).toEqual(['r']);
  expect(puntuar(blocks, ['renta del plazo'], { porPalabras: true })).toEqual(['r']);
  expect(puntuar(blocks, ['plazo de contacto'], { porPalabras: true })).toEqual([]);
  expect(puntuar([block('l', '', version('La ley orgánica'))], ['leyes orgánicas'], { porPalabras: true })).toEqual(['l']);
});

test('un término sin palabras no casa con un bloque sin texto y los términos se recortan y pasan a minúsculas', () => {
  const vacio = block('v', '', version(''));
  expect(puntuar([vacio], ['¿?'], { porPalabras: true })).toEqual([]);
  expect(puntuar([block('x', '', version('vivienda'))], [' VIVIENDA '])).toEqual(['x']);
});

test('descontarComunes desempata un mismo peso por el número de términos antes que por el orden', () => {
  const blocks = [
    block('gamma', '', version('gamma')),
    block('ab', '', version('alfa y beta')),
    block('a', '', version('alfa')),
    block('b', '', version('beta')),
  ];
  expect(puntuar(blocks, ['alfa', 'beta', 'gamma'], { descontarComunes: true })).toEqual(['ab', 'gamma', 'a', 'b']);
});

test('las dos variantes juntas cuentan la frecuencia con la misma coincidencia por palabras', () => {
  const blocks = [
    block('x1', '', version('Arrendamiento urbano de vivienda')),
    block('x2', '', version('arrendamientos urbanos, vivienda')),
    block('oro', '', version('Los derechos de adquisición preferente')),
    block('x3', '', version('arrendamientos urbanos')),
  ];
  const terms = ['arrendamientos urbanos', 'vivienda', 'derecho de adquisición preferente'];
  expect(puntuar(blocks, terms, { porPalabras: true }, 2)).toEqual(['x1', 'x2']);
  expect(puntuar(blocks, terms, { descontarComunes: true }, 2)).toEqual(['x2', 'x1']);
  expect(puntuar(blocks, terms, { porPalabras: true, descontarComunes: true }, 2)).toEqual(['oro', 'x1']);
});

test('las variantes no tocan la vía de números de artículo', () => {
  const nueve = block('a9', 'Artículo 9', version('objeto'));
  const otro = block('a1', 'Artículo 1', version('plazo mínimo de la vivienda'));
  const plan = { ...defaultPlan('artículo 9', date), keyTerms: ['vivienda'] };
  for (const puntuacion of [undefined, { porPalabras: true, descontarComunes: true }]) {
    expect(selectBlocks([otro, nueve], plan, '¿Qué dice el artículo 9?', date, 8, puntuacion)).toEqual([nueve]);
  }
});

const escritos = [
  ...['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
    'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
    'veintisiete', 'veintiocho', 'veintinueve'].map((palabra, i) => [palabra, i + 1] as const),
  ...['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo']
    .map((palabra, i) => [palabra, i + 1] as const),
];

test.each(escritos)('el artículo %s responde a la cita del número %i', (palabra, numero) => {
  const escrito = block('e', `Artículo ${palabra}`, version('texto'));
  const otro = block('o', `Artículo ${numero + 100}`, version('texto'));
  expect(select([otro, escrito], `¿Qué dice el artículo ${numero}?`, [])).toEqual([escrito]);
});

test('porPalabras exige una raíz de tres letras antes de quitar la -s o la -es', () => {
  const blocks = [block('caso', '', version('El caso')), block('mi', '', version('Mi parecer'))];
  expect(puntuar(blocks, ['casa'], { porPalabras: true })).toEqual([]);
  expect(puntuar(blocks, ['mies'], { porPalabras: true })).toEqual([]);
  expect(puntuar(blocks, ['casos'], { porPalabras: true })).toEqual(['caso']);
});

/** Copia literal de la puntuación por términos anterior a las variantes (vía sin número de artículo). */
function seleccionAnterior(blocks: Block[], keyTerms: string[], max: number) {
  const terms = [...new Set(keyTerms.map(term => term.trim().toLowerCase()).filter(Boolean))];
  return blocks.filter(({ blockId }) => blockId !== 'preambulo' && blockId !== 'firma').map(b => {
    const text = (b.versions[0]?.text ?? '').toLowerCase();
    return { b, score: terms.filter(term => text.includes(term)).length };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ b }) => b.blockId);
}

const palabra = fc.constantFrom('plazo', 'año', 'arrendamiento', 'de', 'los', 'renta', 'fianza', 'vivienda', 'Plazo', 'años');
prueba.prop([
  fc.array(fc.array(palabra, { maxLength: 8 }), { minLength: 1, maxLength: 12 }),
  fc.array(fc.array(palabra, { minLength: 1, maxLength: 3 }).map(p => p.join(' ')), { maxLength: 5 }),
  fc.integer({ min: 1, max: 10 }),
], { numRuns: 500 })('sin opciones selecciona igual que la puntuación anterior', (textos, keyTerms, max) => {
  const blocks = textos.map((t, i) => block(`a${i}`, `Artículo ${i}`, version(t.join(' '))));
  expect(puntuar(blocks, keyTerms, undefined, max)).toEqual(seleccionAnterior(blocks, keyTerms, max));
  expect(puntuar(blocks, keyTerms, {}, max)).toEqual(seleccionAnterior(blocks, keyTerms, max));
});

test('porPalabras desempate ordena el empate literal por términos casados por palabras, sin meter bloques sin literal', () => {
  const blocks = [
    block('a1', '', version('plazo de la renta')),
    block('a2', '', version('plazo de los derechos de acceso')),
    block('a3', '', version('derechos de acceso y de rectificación')),
    block('a4', '', version('plazo, fianza y renta')),
  ];
  const terms = ['plazo', 'derecho de acceso', 'fianza'];
  expect(puntuar(blocks, terms)).toEqual(['a4', 'a1', 'a2']);
  expect(puntuar(blocks, terms, { porPalabras: 'desempate' })).toEqual(['a4', 'a2', 'a1']);
  expect(puntuar(blocks, terms, { porPalabras: true })).toEqual(['a2', 'a4', 'a1', 'a3']);
});

/** Términos casados literalmente, como la puntuación anterior. */
function literales(b: Block, keyTerms: string[]) {
  const text = (b.versions[0]?.text ?? '').toLowerCase();
  return [...new Set(keyTerms.map(t => t.trim().toLowerCase()).filter(Boolean))].filter(t => text.includes(t)).length;
}

prueba.prop([
  fc.array(fc.array(palabra, { maxLength: 8 }), { minLength: 1, maxLength: 12 }),
  fc.array(fc.array(palabra, { minLength: 1, maxLength: 3 }).map(p => p.join(' ')), { maxLength: 5 }),
  fc.integer({ min: 1, max: 10 }),
], { numRuns: 500 })('desempate solo reordena dentro de cada empate literal', (textos, keyTerms, max) => {
  const blocks = textos.map((t, i) => block(`a${i}`, `Artículo ${i}`, version(t.join(' '))));
  const porId = new Map(blocks.map(b => [b.blockId, b]));
  const actual = puntuar(blocks, keyTerms, undefined, blocks.length);
  const desempate = puntuar(blocks, keyTerms, { porPalabras: 'desempate' }, blocks.length);
  const cuentas = (ids: string[]) => ids.map(id => literales(porId.get(id)!, keyTerms));
  expect(desempate.toSorted()).toEqual(actual.toSorted());
  expect(cuentas(desempate)).toEqual(cuentas(actual));
  // Dentro de cada empate literal, de más a menos términos casados por palabras.
  const terms = [...new Set(keyTerms.map(t => t.trim().toLowerCase()).filter(Boolean))];
  const porPalabras = (id: string) => terms.filter(t => puntuar([porId.get(id)!], [t], { porPalabras: true }).length === 1).length;
  desempate.slice(1).forEach((id, i) => {
    if (literales(porId.get(id)!, keyTerms) === literales(porId.get(desempate[i]!)!, keyTerms)) {
      expect(porPalabras(desempate[i]!)).toBeGreaterThanOrEqual(porPalabras(id));
    }
  });
  if (new Set(cuentas(actual)).size === actual.length) expect(desempate).toEqual(actual);
  expect(puntuar(blocks, keyTerms, { porPalabras: 'desempate' }, max)).toEqual(desempate.slice(0, max));
});

test('desempate no toca la vía de números de artículo', () => {
  const nueve = block('a9', 'Artículo 9', version('objeto'));
  const otro = block('a1', 'Artículo 1', version('plazo mínimo de la vivienda'));
  const plan = { ...defaultPlan('artículo 9', date), keyTerms: ['vivienda'] };
  expect(selectBlocks([otro, nueve], plan, '¿Qué dice el artículo 9?', date, 8, { porPalabras: 'desempate' })).toEqual([nueve]);
});
