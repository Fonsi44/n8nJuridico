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

const temporal = /(?<![\p{L}\p{N}/-])(?:(?:(\d{4}-\d{2}-\d{2})|(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})|(?:(\d{1,2})\s+de\s+)?(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\s+(?:de|del)\s+(\d{4}))(?![\p{L}\p{N}/-])|(\d{4})(?:(\s+[ou]\s+(?:\d{1,3}(?:[. \u2009\u00a0\u202f]\d{3})+|\d+))?(,\d{1,2})?\s*(%|eur(?:os?)?|€)(?![\p{L}\p{N}-])|(?![\p{L}\p{N}/-])))/gu;
const periodoTarifa = /^\s*\/(?:\s*(días?|semanas?|mes(?:es)?|años?)(?![\p{L}\p{M}\p{N}/-]))?/u;
const prefijoArticulo = /(?<![\p{L}\p{N}])(?:(?:art[ií]culos?|art)\s+|(?:arts?\.|artº)\s*)(?:\d+(?:\s*,\s*|\s+[yeaou]\s+))*$/u;
const posibleAnio = /(?<![\p{L}\p{N}])(?:smi|iva|en|desde|durante|para|(?:año|ejercicio)(?:\s+del?)?|(?:a\s+(?:partir|comienzos|finales)|antes|después|al\s+cierre|en\s+(?:torno|el\s+curso))\s+del?)\s+$/u;
// «de» o «del» solo indican cantidad si los rige una magnitud.
const cuantitativo = /(?<![\p{L}\p{N}])(?:(?:multa|recargo|smi|alquiler|importe|salario|cuantía|precio|tipo)\s+del?|hasta|al\s+menos|como\s+máximo|como\s+mínimo)\s+$/u;
const meses = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const dosDigitos = (n: string | number) => String(n).padStart(2, '0');

function cantidadAmbigua(antes: string, despues: string, unidad: string, alternativa?: string, decimal?: string): boolean {
  // La unidad compartida no basta para descartar el primer año de «2018 o 2019 euros».
  if (alternativa) return !cuantitativo.test(antes);
  if (decimal) return false;
  const periodo = periodoTarifa.exec(despues);
  if (unidad !== '%' && periodo?.[1]) return false;
  // Una barra sin período conserva la duda aunque la unidad parezca suficiente por sí sola.
  return posibleAnio.test(antes) || (periodo !== null && !cuantitativo.test(antes));
}

function fechasExplicitas(texto: string): (string | null)[] {
  const normalizado = texto.normalize('NFC').toLowerCase();
  return Array.from(normalizado.matchAll(temporal)).flatMap<string | null>(coincidencia => {
    const [, iso, diaNumerico, mesNumerico, anioNumerico, diaLiteral, mesLiteral,
      anioLiteral, anio, alternativa, decimal, unidad] = coincidencia;
    if (iso) return iso;
    if (anioNumerico) return `${anioNumerico}-${dosDigitos(mesNumerico!)}-${dosDigitos(diaNumerico!)}`;
    if (anioLiteral) {
      const mes = meses.indexOf(mesLiteral!.replace('setiembre', 'septiembre')) + 1;
      const anioMes = `${anioLiteral}-${dosDigitos(mes)}`;
      return diaLiteral ? `${anioMes}-${dosDigitos(diaLiteral)}` : anioMes;
    }
    const antes = normalizado.slice(0, coincidencia.index);
    if (prefijoArticulo.test(antes) || /€\s*$/u.test(antes)) return [];
    if (!unidad) return anio!;
    const despues = normalizado.slice(coincidencia.index + coincidencia[0].length);
    return cantidadAmbigua(antes, despues, unidad, alternativa, decimal) ? null : [];
  });
}

export function validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null {
  const fechas = new Set(mensajesUsuario.flatMap(fechasExplicitas));
  if (fechas.size > 1) return null;
  const [fecha] = fechas;
  if (fecha === undefined) return hoy;
  return fecha !== null && propuesta.startsWith(fecha) ? propuesta : null;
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

type TurnoPlan = { role: 'user' | 'assistant'; content: string };

/**
 * Turnos que ve el planificador (#0328).
 * - Los del usuario van enteros: el chat ya los limita a 4000 caracteres (server/chat.ts) y
 *   `validarFechaDelPlan` los lee enteros, así que una fecha o una negación tras un corte se perderían
 *   para el plan pero no para la validación.
 * - Las respuestas del asistente se cortan a 2000 caracteres.
 * - El verificador no recibe turnos; solo la pregunta autónoma.
 */
export function historialParaPlan(history: readonly TurnoPlan[]): TurnoPlan[] {
  return history.slice(-6).map(({ role, content }) => ({ role, content: role === 'user' ? content : content.slice(0, 2000) }));
}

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
