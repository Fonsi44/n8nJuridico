// NUEVO-PORQUE: valida el plan del modelo y aporta una búsqueda local de respaldo.
import { z } from 'zod';
import { parseIsoDate, type IsoDate, type SourceId } from '../domain/types';

export interface SearchPlan {
  standaloneQuestion: string;
  ambito: string;
  refDate: IsoDate;
  normasCandidatas: string[];
  searches: { source: SourceId; tituloWords: string[]; textoPhrases: string[] }[];
  keyTerms: string[];
}

const schema = z.strictObject({
  standaloneQuestion: z.string(),
  ambito: z.string(),
  refDate: z.iso.date().transform(parseIsoDate),
  normasCandidatas: z.array(z.string()),
  searches: z.array(z.strictObject({
    source: z.literal('boe'),
    tituloWords: z.array(z.string()),
    textoPhrases: z.array(z.string()),
  })).min(1).max(5),
  keyTerms: z.array(z.string()),
});

export const SearchPlanSchema: z.ZodType<SearchPlan> = schema;

const unsupported = new Set(['minItems', 'maxItems', 'minLength', 'maxLength', 'minimum', 'maximum', 'pattern']);

export const PLAN_JSON_SCHEMA: Record<string, unknown> = z.toJSONSchema(schema, {
  io: 'input',
  // Zod visita cada nodo al producir el esquema, incluidos los objetos de los arrays.
  override: ({ jsonSchema }) => {
    for (const key of unsupported) delete jsonSchema[key];
  },
});

export function parsePlan(raw: string, today: IsoDate): SearchPlan | null {
  try {
    const json = raw.trim().replace(/^```json([\s\S]*)```$/i, '$1');
    const candidate: unknown = JSON.parse(json);
    if (candidate === null || typeof candidate !== 'object') return null;
    const result = SearchPlanSchema.safeParse({ refDate: today, ...candidate });
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

const stopwords = new Set([
  'acerca', 'alguna', 'alguno', 'algunas', 'algunos', 'ambos', 'antes', 'aunque', 'contra', 'cuales', 'cuáles',
  'cuando', 'cuándo', 'cuanta', 'cuánta', 'cuantas', 'cuántas', 'cuanto', 'cuánto', 'cuantos', 'cuántos',
  'desde', 'después', 'donde', 'dónde', 'durante', 'ellas', 'ellos', 'entre', 'estas', 'estos',
  'existe', 'hasta', 'hacia', 'luego', 'mientras', 'misma', 'mismo', 'mismas', 'mismos', 'muchas',
  'muchos', 'nuestra', 'nuestras', 'nuestro', 'nuestros', 'otras', 'otros', 'podría', 'porque',
  'puede', 'pueden', 'quien', 'quién', 'quienes', 'quiénes', 'según', 'sobre', 'también', 'tanto',
  'tener', 'tiene', 'tienen', 'todas', 'todos', 'usted', 'ustedes', 'varias', 'varios',
]);

export function defaultPlan(question: string, today: IsoDate): SearchPlan {
  const words = question.normalize('NFC').toLowerCase().match(/\p{L}{5,}/gu) ?? [];
  const keyTerms = [...new Set(words.filter((word) => !stopwords.has(word)))];
  const textoPhrases = keyTerms.toSorted((a, b) => [...b].length - [...a].length).slice(0, 2);

  return {
    standaloneQuestion: question,
    ambito: 'general',
    refDate: today,
    normasCandidatas: [],
    searches: [{ source: 'boe', tituloWords: [], textoPhrases }],
    keyTerms,
  };
}
