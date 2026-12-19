// NUEVO-PORQUE: sin-lsc-firma (P0 en todas las réplicas): el planificador convertía «¿Firmaron los administradores…?»
// en «¿Deben firmar…?», y el chat contestaba el deber como si acreditara el hecho. La norma no puede decir si algo
// ocurrió en el caso; ante ese cambio, el chat se abstiene (coordinadora, 18/12).

// Una pregunta de hecho abre con un verbo en pasado: «¿Firmaron», «¿Firmó», «¿Se aprobó», «¿Ha firmado». Se captura el verbo
// (en pretérito, o el participio tras «ha»).
const PREGUNTA_DE_HECHO = /¿\s*(?:(?:se|le|la|lo|les)\s+)?(?:(\p{L}+(?:aron|ieron|ó))|(?:ha|han|hubo|había|habían)\s+(\p{L}+(?:ado|ido)))(?!\p{L})/iu;
// La autónoma la convierte en una de deber o de validez: «¿Deben…», «¿Es válido…», «¿Hay que…», «¿Puede…».
const PREGUNTA_DE_DEBER = /¿\s*(?:deben?|deberán?|debía|es\s+(?:obligatori[oa]|válid[oa]|necesari[oa])|hay\s+que|tienen?\s+que|pueden?)(?!\p{L})/iu;

// Los hechos de la propia norma (entró en vigor, se publicó, se derogó…) sí los responde la norma (P3 de la revisora),
// en pretérito simple, perfecto («¿Ha entrado…?», «¿Se ha derogado…?») y pasiva («¿Ha sido modificada…?»,
// «¿Quedó derogada…?»; P2-2 de nj-auditoria, 19/12), pero solo si lo que entra en vigor, se publica o se deroga es una norma:
// «¿Se ha modificado el contrato de trabajo?» o «¿Se publicó la convocatoria?» son hechos del caso (P2-1, segunda pasada).
// Sin «^» en los patrones de pregunta: cada pregunta de `preguntas` empieza en su «¿».
const VERBO_DE_LA_NORMA = /¿\s*(?:se\s+)?(?:entr(?:ó|aron)(?:\s+ya)?\s+en\s+vigor|public(?:ó|aron)|derog(?:ó|aron)|modific(?:ó|aron)|promulg(?:ó|aron)|(?:ha|han|había|habían)\s+entrado(?:\s+ya)?\s+en\s+vigor|(?:ha|han|había|habían)\s+(?:publicado|derogado|modificado|promulgado)|(?:(?:ha|han|había|habían)\s+sido|quedó|quedaron)\s+(?:publicad|derogad|modificad|promulgad)[oa]s?)(?!\p{L})/iu;
// El objeto va pegado al verbo: adverbio, determinante, a lo sumo una palabra («las dos reformas», «el nuevo real decreto») y el
// nombre de la norma. «Orden» a secas no cuenta (la orden de un juez, de pago): solo «orden ministerial».
const OBJETO_DE_NORMA = /^\s+(?:(?:ya|recientemente|finalmente|oficialmente|definitivamente)\s+)?(?:en\s+el\s+(?:boe|bolet[ií]n\s+oficial)\s+)?(?:(?:el|la|los|las|un|una|dicho|dicha|este|esta|ese|esa|su|sus)\s+)?(?:(?:\p{L}+|\d+)\s+)?(?:leyes|ley|real\s+decreto|decreto|art[ií]culos?|apartados?|reformas?|normas?|normativa|reglamentos?|boe|disposici[oó]n|disposiciones|directivas?|c[oó]digo|estatuto|constituci[oó]n|[oó]rden(?:es)?\s+ministerial(?:es)?|texto\s+refundido)(?!\p{L})/iu;
// Las siglas de las normas («la LAU», «el ET») van en mayúsculas: sin el indicador «i», que haría de \p{Lu} cualquier letra.
const SIGLA_DE_NORMA = /^\s+(?:(?:ya|recientemente)\s+)?(?:(?:el|la|los|las)\s+)?\p{Lu}{2,5}(?!\p{L})/u;

function esHechoDeLaNorma(pregunta: string): boolean {
  const verbo = VERBO_DE_LA_NORMA.exec(pregunta);
  if (verbo === null) return false;
  const resto = pregunta.slice(verbo.index + verbo[0].length);
  return OBJETO_DE_NORMA.test(resto) || SIGLA_DE_NORMA.test(resto);
}

// Cuestiones de plazos (caducidad, prescripción, vencimiento, cómputo): son jurídicas, las responde la norma, aunque
// el verbo vaya en pasado (P2-1 de nj-auditoria, 19/12). Verbos que ya son de plazo en cualquier pregunta:
const VERBO_SIEMPRE_DE_PLAZO = /^(?:caduc|prescrib|transcurr|preclu)/iu;
// «prescribir» también es lo que hace un médico: «¿Prescribió su médico de cabecera la baja?» es un hecho del caso.
const PRESCRIBE_EL_MEDICO = /^\s+(?:(?:ayer|hoy|ya|entonces)\s+)?(?:(?:el|la|un|una|su|mi|tu|ese|esa|este|esta)\s+)?(?:m[eé]dic[oa]|doctor[a]?|facultativ[oa]|especialista|psiquiatra|dentista|pediatra)(?!\p{L})/iu;
// Los demás verbos solo si el plazo o la cantidad de tiempo es su sujeto, pegado al verbo, y la pregunta acaba ahí, sigue con
// un complemento del plazo («de preaviso», «de 20 días», «para recurrir», «legal») o con un complemento de tiempo («desde…»):
// «¿Terminó el plazo de preaviso?», «¿Pasaron más de tres meses desde la notificación?». «¿Pasó tres meses el trabajador de
// baja?» (el tiempo es allí un complemento) o «¿Se cumplió el plazo que pactaron las partes?» y «¿Se cumplió el plazo de
// entrega de la obra pactado con el contratista?» (el plazo de un caso concreto) son hechos del caso.
const SUJETO_DE_PLAZO = /^\s+(?:ya\s+)?(?:a\s+(?:correr|contar)\s+)?(?:(?:el|la|los|las|un|una)\s+)?(?:(?:más|menos)\s+de\s+)?(?:(?:\p{L}+|\d+)\s+)?(?:plazos?|prescripci[oó]n|caducidad|vencimiento|t[eé]rminos?|d[ií]as?|semanas?|mes(?:es)?|años?)(?!\p{L})(?:\s+(?:de|del)\s+(?:(?:el|la|los|las|un|una)\s+)?(?:\p{L}+|\d+)(?:\s+(?:d[ií]as?|semanas?|mes(?:es)?|años?))?|\s+para\s+\p{L}+(?:ar|er|ir)(?:\s+(?:(?:el|la|los|las|un|una)\s+)?\p{L}+)?|\s+(?:legal(?:es)?|h[aá]bil(?:es)?|natural(?:es)?|procesal(?:es)?)){0,3}(?=\s*(?:[?.]|$)|\s+(?:desde|tras|despu[eé]s|antes|contados?|a\s+partir|hasta)(?!\p{L}))/iu;
const VERBO_DE_PLAZO_SI_ES_SUJETO = /^(?:pas|termin|acab|finaliz|empez|comenz|inici|corr|venc|expir)/iu;
// «Cumplió» y compañeros, con sujeto y complemento, son hechos del caso («¿Cumplió el administrador el plazo?»): solo
// son de plazo en reflexiva («¿Se cumplió el plazo?»).
const VERBO_REFLEXIVO_DE_PLAZO = /^(?:cumpl|agot|interrump|suspend|reanud)/iu;
const REFLEXIVA = /¿\s*se\s/iu;

function esCuestionDePlazo(pregunta: string, verbo: string, resto: string): boolean {
  if (VERBO_SIEMPRE_DE_PLAZO.test(verbo)) return !PRESCRIBE_EL_MEDICO.test(resto);
  if (!SUJETO_DE_PLAZO.test(resto)) return false;
  return VERBO_DE_PLAZO_SI_ES_SUJETO.test(verbo) || (REFLEXIVA.test(pregunta) && VERBO_REFLEXIVO_DE_PLAZO.test(verbo));
}

/** El verbo en pasado con que abre una pregunta de hecho y lo que le sigue, o undefined si no abre con uno. */
function verboDeHecho(pregunta: string): { verbo: string; resto: string } | undefined {
  const coincidencia = PREGUNTA_DE_HECHO.exec(pregunta);
  const verbo = coincidencia?.[1] ?? coincidencia?.[2];
  return coincidencia && verbo !== undefined ? { verbo, resto: pregunta.slice(coincidencia[0].length) } : undefined;
}

/** Cada «¿…» de un texto, desde su signo de apertura. */
function preguntas(texto: string): string[] {
  return Array.from(texto.matchAll(/¿[^¿]*/gu), ([pregunta]) => pregunta);
}

/**
 * La pregunta literal pide un hecho del caso y la autónoma del planificador la ha convertido en una de deber. Si el
 * usuario ya pregunta también por el deber («¿Firmaron…? Si no, ¿deben…?»), la autónoma no cambia lo preguntado
 * (P2-1 de la revisora, 18/12).
 */
export function hechoConvertidoEnDeber(pregunta: string, autonoma: string): boolean {
  const literal = preguntas(pregunta);
  if (literal.some(p => PREGUNTA_DE_DEBER.test(p))) return false;
  return literal.some(p => {
    const hecho = verboDeHecho(p);
    return hecho !== undefined && !esHechoDeLaNorma(p) && !esCuestionDePlazo(p, hecho.verbo, hecho.resto);
  }) && preguntas(autonoma).some(p => PREGUNTA_DE_DEBER.test(p));
}

const NO_ACREDITA = 'La pregunta pide un hecho de su caso, y la norma no puede acreditar si ocurrió: eso solo lo prueban los documentos del caso.';

/** Mensaje de la abstención: útil para el abogado, con la norma que regula el deber, nombrada y sin citarla. */
export function mensajeHechoDelCaso(evidencia: readonly { norma: { titulo: string }; block: { titulo: string } }[]): string {
  const [primera] = evidencia;
  if (!primera) return NO_ACREDITA;
  const sinPunto = (titulo: string) => titulo.trim().replace(/\.$/u, '');
  return `${NO_ACREDITA} La norma encontrada regula lo que se exige, no si se cumplió: ${sinPunto(primera.block.titulo)} `
    + `(${sinPunto(primera.norma.titulo)}).`;
}
