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

export function selectBlocks(blocks: Block[], plan: SearchPlan, question: string, refDate: IsoDate, max: number): Block[] {
  if (max <= 0) return [];
  const eligible = blocks.filter(({ blockId }) => blockId !== 'preambulo' && blockId !== 'firma');
  const explicit = articleNumbers(question);
  const numbers = explicit.size > 0 ? explicit : articleNumbers(plan.standaloneQuestion);
  if (numbers.size > 0) return eligible.filter(block => matchesArticle(block, numbers)).slice(0, max);

  const terms = [...new Set(plan.keyTerms.map(term => term.trim().toLowerCase()).filter(Boolean))];
  return eligible.map(block => {
    const text = textAtDate(block, refDate);
    return { block, score: terms.filter(term => text.includes(term)).length };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ block }) => block);
}
