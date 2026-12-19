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
// «¿Quedó derogada…?»; P2-2 de nj-auditoria, 19/12). Sin «^»: cada pregunta de `preguntas` empieza en su «¿».
const HECHOS_DE_LA_NORMA = [
  /¿\s*(?:se\s+)?(?:entr(?:ó|aron)\s+en\s+vigor|public(?:ó|aron)|derog(?:ó|aron)|modific(?:ó|aron)|promulg(?:ó|aron))(?!\p{L})/iu,
  /¿\s*(?:se\s+)?(?:ha|han|había|habían)\s+(?:entrado\s+en\s+vigor|publicado|derogado|modificado|promulgado)(?!\p{L})/iu,
  /¿\s*(?:(?:ha|han|había|habían)\s+sido|quedó|quedaron)\s+(?:publicad|derogad|modificad|promulgad)[oa]s?(?!\p{L})/iu,
];
const esHechoDeLaNorma = (pregunta: string) => HECHOS_DE_LA_NORMA.some(patron => patron.test(pregunta));

// Cuestiones de plazos (caducidad, prescripción, vencimiento, cómputo): son jurídicas, las responde la norma, aunque
// el verbo vaya en pasado (P2-1 de nj-auditoria, 19/12). Verbos que ya son de plazo en cualquier pregunta:
const VERBO_SIEMPRE_DE_PLAZO = /^(?:caduc|prescrib|venc|transcurr|expir|preclu)/iu;
// «prescribir» también es lo que hace un médico: «¿Prescribió el médico la baja?» es un hecho del caso.
const PRESCRIBE_EL_MEDICO = /^\s+(?:el|la)\s+(?:m[eé]dic[oa]|doctor|facultativ)/iu;
// Los demás verbos solo si el plazo es su sujeto, pegado al verbo: «¿Terminó el plazo?», «¿Pasaron más de tres meses?»,
// «¿Empezó a correr la prescripción?». «¿Terminó el contratista la obra en el plazo pactado?» es un hecho del caso.
const SUJETO_DE_PLAZO = /^\s+(?:ya\s+)?(?:a\s+(?:correr|contar)\s+)?(?:(?:el|la|los|las|un|una)\s+)?(?:(?:más|menos)\s+de\s+)?(?:(?:\p{L}+|\d+)\s+)?(?:plazos?|prescripci[oó]n|caducidad|vencimiento|d[ií]as?|semanas?|mes(?:es)?|años?)(?!\p{L})/iu;
const VERBO_DE_PLAZO_SI_ES_SUJETO = /^(?:pas|termin|acab|finaliz|empez|comenz|inici|corr)/iu;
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
