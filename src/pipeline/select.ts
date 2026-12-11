// NUEVO-PORQUE: elige los bloques pertinentes por número de artículo o por texto en la fecha consultada.
import { normalizeArticleNumber } from '../core/normalize';
import { versionEnFecha } from '../core/vigencia';
import type { Block, IsoDate } from '../domain/types';
import type { SearchPlan } from './plan';

const ARTICLE = /(?<![\p{L}\p{N}])(?:art[ií]culos?\s+|arts?\.\s*|arts?\s+)([0-9]+(?:\s*(?:bis|ter|quater|quinquies|sexies|septies|octies|novies|decies))?)(?![\p{L}\p{N}])/giu;

function articleNumbers(question: string): Set<string | null> {
  return new Set(Array.from(question.normalize('NFC').matchAll(ARTICLE),
    ([, number = '']) => normalizeArticleNumber(number)));
}

function matchesArticle(block: Block, numbers: ReadonlySet<string | null>): boolean {
  const [article] = block.titulo.trim().normalize('NFC').matchAll(ARTICLE);
  return article?.index === 0 && numbers.has(normalizeArticleNumber(article[1] ?? ''));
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
