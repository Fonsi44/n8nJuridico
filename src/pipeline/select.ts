// NUEVO-PORQUE: elige los bloques pertinentes por número de artículo o por texto en la fecha consultada.
import { normalizeArticleNumber } from '../core/normalize';
import { versionEnFecha } from '../core/vigencia';
import type { Block, IsoDate } from '../domain/types';
import type { SearchPlan } from './plan';

const SUFFIX = String.raw`(?:\s*(?:bis|ter|quater|quinquies|sexies|septies|octies|novies|decies))?`;
const NUMBER_END = String.raw`(?![\p{L}\p{N}])`;
const NUMBER = String.raw`[0-9]+${SUFFIX}${NUMBER_END}`;
const NUMBER_LIST = String.raw`${NUMBER}(?:(?:\s*,\s*|\s+(?:y|e|o|u)\s+)${NUMBER})*`;
const SINGULAR = String.raw`(?:art[ií]culo\s+|art(?:\.\s*|\s+))`;
const PLURAL = String.raw`(?:art[ií]culos\s+|arts(?:\.\s*|\s+))`;
const ARTICLE = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${PLURAL}${NUMBER_LIST}|${SINGULAR}${NUMBER})`, 'giu');
const ARTICLE_NUMBER = new RegExp(NUMBER, 'giu');
const ARTICLE_TITLE = new RegExp(String.raw`^(?:${SINGULAR}|${PLURAL})((?:[0-9]+|\p{L}+)${SUFFIX})${NUMBER_END}`, 'iu');

const CARDINALS = [
  'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
  'veintisiete', 'veintiocho', 'veintinueve',
];
const ORDINALS = ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo'];
const WRITTEN_NUMBERS = new Map(
  [CARDINALS, ORDINALS].flatMap(words => words.map((word, index) => [word, String(index + 1)] as const)),
);

function articleNumbers(question: string): Set<string | null> {
  return new Set([...question.normalize('NFC').matchAll(ARTICLE)].flatMap(([mention]) =>
    Array.from(mention.matchAll(ARTICLE_NUMBER), ([number]) => normalizeArticleNumber(number))));
}

function matchesArticle(block: Block, numbers: ReadonlySet<string | null>): boolean {
  const title = ARTICLE_TITLE.exec(block.titulo.trim().normalize('NFC'))?.[1];
  if (title === undefined) return false;
  const number = title.replace(/^\p{L}+/u, word => WRITTEN_NUMBERS.get(word.toLowerCase()) ?? word);
  return numbers.has(normalizeArticleNumber(number));
}

// La misma regla que resolveVigencia (un solo sitio): se puntúa la redacción que llegará al auditor.
function textAtDate(block: Block, refDate: IsoDate): string {
  return versionEnFecha(block.versions, refDate)?.text.toLowerCase() ?? '';
}

/** Variantes de puntuación para la reejecución sin API. Apagadas por defecto: sin ellas la selección no cambia. */
export interface PuntuacionSeleccion {
  /** B: dentro de la norma, pesa cada término por log(bloques / bloques que lo contienen). Reordena, no descarta. */
  descontarComunes?: boolean;
  /**
   * A: un término casa si cada palabra de cuatro letras o más aparece como palabra, en singular o plural, sin tildes.
   * Límites conocidos (P3 de la revisora): el plural en -ces no casa con su singular en -z (luces/luz, jueces/juez),
   * y las palabras de menos de cuatro letras (ley, mes, IVA) se ignoran dentro de un término de varias palabras.
   * A2d ('desempate'): entran y se ordenan los bloques como en la literal, y solo el empate literal se resuelve por
   * el número de términos que casan por palabras. Nunca mete un bloque sin término literal.
   */
  porPalabras?: boolean | 'desempate';
}

function palabras(texto: string): string[] {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/** La palabra y sus formas sin la -s o la -es final, si queda una raíz de al menos tres letras. */
function formas(palabra: string): string[] {
  return [palabra, ...['s', 'es'].flatMap(fin =>
    palabra.endsWith(fin) && palabra.length - fin.length >= 3 ? [palabra.slice(0, -fin.length)] : [])];
}

function casarLiteral(texto: string) {
  return (termino: string) => texto.includes(termino);
}

function casarPorPalabras(texto: string) {
  const presentes = new Set(palabras(texto).flatMap(formas));
  return (termino: string) => {
    // Las palabras de menos de cuatro letras (de, del, los, por…) no distinguen; sin ninguna, el término casa literal.
    const contenido = palabras(termino).filter(p => p.length >= 4);
    if (contenido.length === 0) return texto.includes(termino);
    return contenido.every(p => formas(p).some(forma => presentes.has(forma)));
  };
}

function pesos(casados: readonly { casa: readonly boolean[] }[], terms: readonly string[], descontar: boolean): number[] {
  return terms.map((_, i) => descontar ? Math.log(casados.length / casados.filter(({ casa }) => casa[i]).length) : 1);
}

export function selectBlocks(
  blocks: Block[], plan: SearchPlan, question: string, refDate: IsoDate, max: number, puntuacion: PuntuacionSeleccion = {},
): Block[] {
  if (max <= 0) return [];
  const eligible = blocks.filter(({ blockId }) => blockId !== 'preambulo' && blockId !== 'firma');
  const explicit = articleNumbers(question);
  const numbers = explicit.size > 0 ? explicit : articleNumbers(plan.standaloneQuestion);
  if (numbers.size > 0) return eligible.filter(block => matchesArticle(block, numbers)).slice(0, max);

  const terms = [...new Set(plan.keyTerms.map(term => term.trim().toLowerCase()).filter(Boolean))];
  const casar = puntuacion.porPalabras === true ? casarPorPalabras : casarLiteral;
  const desempatar = puntuacion.porPalabras === 'desempate';
  const casados = eligible.map(block => {
    const texto = textAtDate(block, refDate);
    return { block, casa: terms.map(casar(texto)), desempate: desempatar ? terms.filter(casarPorPalabras(texto)).length : 0 };
  });
  const peso = pesos(casados, terms, puntuacion.descontarComunes === true);
  return casados.map(({ block, casa, desempate }) => ({
    block,
    desempate,
    cuenta: casa.filter(Boolean).length,
    score: peso.reduce((total, p, i) => casa[i] ? total + p : total, 0),
  }))
    .filter(({ cuenta }) => cuenta > 0)
    .sort((a, b) => b.score - a.score || b.cuenta - a.cuenta || b.desempate - a.desempate)
    .slice(0, max)
    .map(({ block }) => block);
}
