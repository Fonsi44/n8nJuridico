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

// F4-FECHAMARCO (#0316). Una fecha es marco si introduce la consulta: «En febrero de 2012,» al empezar una frase o
// «a 2 de marzo de 2017» con día. Con día, solo tras el título de una norma o versión de una lista cerrada, con a lo
// sumo dos complementos «de <palabra>» («el artículo de formulación de cuentas a», «el texto refundido vigente a»):
// una cadena libre («que vence a», «sin saldo a») no fija la versión. «a fecha de» exige ese título delante.
// Un año suelto tras «aprobado en» o «cerrado en» solo identifica el texto o el ejercicio. Con un marco que no sea
// posterior a hoy y solo años así, anteriores a él, la fecha de referencia es el marco, y solo si todos los mensajes
// del usuario son claramente retrospectivos (esRetrospectivo): ante la duda, null, que es pedir la fecha.
type Fecha = { fecha: string; marco: boolean; atributo: boolean };
const marcoConMes = /(?:^|[¿¡,.;:]\s*)en\s+$/u;
const tituloDeNorma = 'art[ií]culos?|normas?|ley(?:es)?|textos?|versi(?:[oó]n|ones)|redacci(?:[oó]n|ones)|reglamentos?|decretos?|c[oó]digos?|normativa';
const marcoConDia = new RegExp(
  String.raw`(?<![\p{L}\p{N}])(?:${tituloDeNorma})(?:\s+\d+)?(?:\s+(?:refundid|consolidad)[oa]s?)?(?:\s+(?:vigentes?|en\s+vigor))?`
  + String.raw`(?:\s+del?(?:\s+(?:la|el|los|las))?\s+\p{L}+){0,2}\s+a(?:\s+fecha\s+de)?\s+$`, 'u');
const anioDeAtributo = /(?<![\p{L}\p{N}])(?:aprobad|cerrad)[oa]s?\s+en\s+$/u;
// «vigente» o «en vigor» seguidos de «a <día> de» fijan la versión de entonces, no la comparan con el presente.
const comparaConHoy = /(?<![\p{L}\p{N}])(?:hoy|ahora|actual(?:es|mente)?|en\s+la\s+actualidad|este\s+año|(?:vigentes?|en\s+vigor)(?!\s+a\s+(?:fecha\s+de\s+)?\d{1,2}\s+de\s))(?![\p{L}\p{N}])/u;
// P2-C. Una repregunta que pide otra versión («tras la reforma», «la última versión», «la versión anterior», «desde
// entonces», «este mes», «ayer») no habla del marco: la fecha queda por precisar. Lista cerrada de señales, leída en
// todo mensaje que no lleve el marco; la lista no es exhaustiva y lo que no esté en ella conserva el marco.
const pideOtraVersion = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:`
  + String.raw`tras|despu[eé]s|luego|antes|ayer|hace|posterior(?:es|mente)?|(?:versi(?:[oó]n|ones)|redacci(?:[oó]n|ones))\s+anterior(?:es)?|siguientes?|sucesiv[oa]s?|`
  + String.raw`m[aá]s\s+tarde|a\s+continuaci[oó]n|desde\s+(?:entonces|ah[ií]|aquel)|a\s+partir\s+de\s+(?:entonces|ah[ií])|`
  + String.raw`nuev[oa]s?|original(?:es)?|definitiv[oa]s?|(?:reformad|actualizad|modificad|derogad)[oa]s?|reformas?|enmiendas?|cambios?|`
  + String.raw`modificaci(?:[oó]n|ones)|reciente(?:s|mente)?|[uú]ltim[oa]s?\s+(?:versi(?:[oó]n|ones)|redacci(?:[oó]n|ones)|actualizaci(?:[oó]n|ones))|[uú]ltimamente|todav[ií]a|a[uú]n|ya\s+no|de\s+momento|`
  + String.raw`hasta\s+la\s+fecha|a\s+la\s+fecha|en\s+(?:el\s+)?(?:presente|curso)|pasad[oa]s?|`
  + String.raw`(?:est[aeo]s?|es[eao]s?)\s+(?:mism[oa]s?\s+)?(?:mes(?:es)?|trimestres?|semestres?|semanas?|ejercicios?|a[nñ]os?|d[ií]as?|momentos?)`
  + String.raw`)(?![\p{L}\p{N}])`, 'u');

// Un texto es retrospectivo si tiene una sola interrogativa, la sigue como mucho tres palabras y un verbo en pasado de
// una lista cerrada, y tras el verbo no hay comas ni conjunciones ni nada después de la última cifra. Las formas
// de presente no se detectan una a una: lo que no encaja en esa forma no es retrospectivo.
const interrogativo = /(?<![\p{L}\p{N}])(?:qué|cuál(?:es)?|cuánt[oa]s?|cómo|quién(?:es)?|dónde|cuándo)(?![\p{L}\p{N}])/gu;
const conjuncion = String.raw`(?:y|e|o|u|pero|sino|aunque|mientras|cuando|si|que|porque|pues|además|también)(?![\p{L}\p{N}])`;
const verbosEnPasado = 'era|eran|estaba|estaban|había|habían|tenía|tenían|decía|decían|exigía|exigían|establecía|establecían|fijaba|fijaban|'
  + 'preveía|preveían|regulaba|regulaban|enumeraba|enumeraban|disponía|disponían|señalaba|señalaban|requería|requerían|permitía|'
  + 'permitían|prohibía|obligaba|contemplaba|imponía|recogía|incluía|determinaba|reconocía|consideraba|suponía|correspondía|podía|debía';
const conConjuncion = new RegExp(String.raw`(?<![\p{L}\p{N}])${conjuncion}`, 'u');
const hastaElVerbo = new RegExp(String.raw`^(?:\s+\p{L}+){0,3}?\s+(?:${verbosEnPasado})(?![\p{L}\p{N}])(.*)$`, 'su');

function esRetrospectivo(mensaje: string): boolean {
  const texto = mensaje.normalize('NFC').toLowerCase();
  const interrogativos = Array.from(texto.matchAll(interrogativo));
  if (interrogativos.length !== 1 || (texto.match(/\?/gu) ?? []).length > 1) return false;
  const { index, 0: palabra } = interrogativos[0]!;
  const tras = hastaElVerbo.exec(texto.slice(index + palabra.length));
  // Una repregunta empieza a menudo por «¿Y …?»: esa «y» inicial no une dos cláusulas.
  if (tras === null || conConjuncion.test(texto.replace(/^\s*¿?\s*y\s+/u, '')) || /[,;:]/u.test(tras[1]!)) return false;
  return !/\d/u.test(texto) || /\d[\s?!.]*$/u.test(texto);
}

function fechaLiteral(coincidencia: RegExpMatchArray): string | undefined {
  const [, iso, diaNumerico, mesNumerico, anioNumerico, diaLiteral, mesLiteral, anioLiteral] = coincidencia;
  if (iso) return iso;
  if (anioNumerico) return `${anioNumerico}-${dosDigitos(mesNumerico!)}-${dosDigitos(diaNumerico!)}`;
  if (!anioLiteral) return undefined;
  const mes = meses.indexOf(mesLiteral!.replace('setiembre', 'septiembre')) + 1;
  const anioMes = `${anioLiteral}-${dosDigitos(mes)}`;
  return diaLiteral ? `${anioMes}-${dosDigitos(diaLiteral)}` : anioMes;
}

/** Fechas explícitas del texto; null si una cifra puede ser un año o una cantidad. */
function fechasExplicitas(texto: string): (Fecha | null)[] {
  const normalizado = texto.normalize('NFC').toLowerCase();
  return Array.from(normalizado.matchAll(temporal)).flatMap<Fecha | null>(coincidencia => {
    const [anio, alternativa, decimal, unidad] = coincidencia.slice(8);
    const antes = normalizado.slice(0, coincidencia.index);
    const literal = fechaLiteral(coincidencia);
    const marco = (fecha: string) => marcoConMes.test(antes) || (fecha.length === 10 && marcoConDia.test(antes));
    if (literal) return { fecha: literal, marco: marco(literal), atributo: false };
    if (prefijoArticulo.test(antes) || /€\s*$/u.test(antes)) return [];
    if (!unidad) return { fecha: anio!, marco: false, atributo: anioDeAtributo.test(antes) };
    const despues = normalizado.slice(coincidencia.index + coincidencia[0].length);
    return cantidadAmbigua(antes, despues, unidad, alternativa, decimal) ? null : [];
  });
}

/** El primer marco, si la propuesta no es posterior a hoy, las demás fechas son años de aprobación o de cierre
 * anteriores a él, nadie pregunta por hoy y todos los mensajes del usuario son retrospectivos. */
function fechaMarco(encontradas: readonly Fecha[], propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): string | null {
  const marco = encontradas.find(f => f.marco)?.fecha;
  if (!marco || propuesta > hoy || !mensajesUsuario.every(esRetrospectivo)
    || mensajesUsuario.some(m => comparaConHoy.test(m.normalize('NFC').toLowerCase()))
    || mensajesUsuario.some(m => !fechasExplicitas(m).some(f => f?.marco) && pideOtraVersion.test(m.normalize('NFC').toLowerCase()))) return null;
  return encontradas.every(({ fecha, atributo }) => fecha === marco || (atributo && fecha < marco.slice(0, 4))) ? marco : null;
}

export function validarFechaDelPlan(propuesta: IsoDate, hoy: IsoDate, mensajesUsuario: readonly string[]): IsoDate | null {
  const encontradas = mensajesUsuario.flatMap(fechasExplicitas);
  if (encontradas.length === 0) return hoy;
  const validas = encontradas.filter(f => f !== null);
  if (validas.length < encontradas.length) return null;
  const fechas = new Set(validas.map(({ fecha }) => fecha));
  // N305: una sola fecha, sea un año suelto o lleve mes, día o ISO, de un año posterior al de hoy deja la fecha por precisar.
  // Cualquier fecha del año de hoy, aunque sea posterior a hoy, conserva su valor.
  const unica = validas[0]!.fecha;
  const fecha = fechas.size === 1 ? (unica.slice(0, 4) > hoy.slice(0, 4) ? null : unica) : fechaMarco(validas, propuesta, hoy, mensajesUsuario);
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
