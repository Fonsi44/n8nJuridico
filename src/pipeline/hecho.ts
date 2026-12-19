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
// «¿Quedó derogada…?»). La exención es una lista cerrada y estrecha; ante la duda, la pregunta dispara, como en main (una
// abstención de más no es una fuga). Solo exime si el objeto, pegado al verbo, es una norma por nombre propio o sigla («la LAU»,
// «el Código Civil», «la Ley 4/2019»), o un nombre genérico de norma («la reforma», «el artículo 38»), y la pregunta acaba ahí o
// con una fecha, «en el BOE» o el nombre de otra norma: «¿Se ha publicado la reforma del contrato?» o «¿Se ha modificado el
// estatuto de la sociedad?» son hechos del caso. Sin «^» en los patrones de pregunta: cada una empieza en su «¿».
const VERBO_DE_LA_NORMA = /¿\s*(?:se\s+)?(?:entr(?:ó|aron)(?:\s+ya)?\s+en\s+vigor|public(?:ó|aron)|derog(?:ó|aron)|modific(?:ó|aron)|promulg(?:ó|aron)|(?:ha|han|había|habían)\s+entrado(?:\s+ya)?\s+en\s+vigor|(?:ha|han|había|habían)\s+(?:publicado|derogado|modificado|promulgado)|(?:(?:ha|han|había|habían)\s+sido|quedó|quedaron)\s+(?:publicad|derogad|modificad|promulgad)[oa]s?)(?!\p{L})/iu;
const OBJETO_DE_NORMA = /^\s+(?:(?:ya|recientemente|finalmente|oficialmente|definitivamente)\s+)?(?:en\s+el\s+(?:boe|bolet[ií]n\s+oficial)\s+)?(?:(?:el|la|los|las|dicho|dicha|este|esta|ese|esa)\s+)?(?:(?:nuev[oa]s?|[uú]ltim[oa]s?|anterior(?:es)?|citad[oa]s?|ambas|ambos|dos|tres|\d+)\s+)?(?:(?:lau|lsc|lec|lgss|lph|lopj|lcsp|lgt|lirpf|rgpd|et|cc|cp|estatuto\s+de\s+los\s+trabajadores|c[oó]digo\s+(?:civil|penal|de\s+comercio)|constituci[oó]n(?:\s+espa[ñn]ola)?|ley\s+(?:de\s+arrendamientos\s+urbanos|de\s+sociedades\s+de\s+capital|de\s+enjuiciamiento\s+civil|concursal|de\s+propiedad\s+horizontal|general\s+de\s+la\s+seguridad\s+social))|(?:(?:ley|real\s+decreto(?:-ley)?|decreto(?:-ley)?|reglamento|directiva|orden)(?:\s+org[aá]nica)?\s+\d+\/\d+)|(?:leyes|ley|real\s+decreto(?:-ley)?|decreto(?:-ley)?|reformas?|normas?|normativa|reglamentos?|directivas?|disposici[oó]n|disposiciones|art[ií]culos?(?:\s+\d+(?:\.\d+)?(?:\s+(?:bis|ter))?(?:\s+y\s+\d+)?)?|apartados?(?:\s+\d+(?:\s+del\s+art[ií]culo\s+\d+)?)?|[oó]rden(?:es)?\s+ministerial(?:es)?))(?!\p{L})(?:\s+(?:de|del|en)\s+(?:19|20)\d\d)?(?:\s+en\s+el\s+(?:boe|bolet[ií]n\s+oficial))?(?:\s+(?:de|del)\s+(?:la\s+)?(?:lau|lsc|lec|lgss|lph|lopj|lcsp|lgt|lirpf|rgpd|et|cc|cp|estatuto\s+de\s+los\s+trabajadores|c[oó]digo\s+(?:civil|penal|de\s+comercio)|constituci[oó]n(?:\s+espa[ñn]ola)?|ley\s+(?:de\s+arrendamientos\s+urbanos|de\s+sociedades\s+de\s+capital|de\s+enjuiciamiento\s+civil|concursal|de\s+propiedad\s+horizontal|general\s+de\s+la\s+seguridad\s+social))(?!\p{L}))?(?:\s+(?:hoy|ya))?(?=\s*(?:[?.]|$))/iu;

function esHechoDeLaNorma(pregunta: string): boolean {
  const verbo = VERBO_DE_LA_NORMA.exec(pregunta);
  return verbo !== null && OBJETO_DE_NORMA.test(pregunta.slice(verbo.index + verbo[0].length));
}

// Cuestiones de plazos (caducidad, prescripción, vencimiento, cómputo): son jurídicas, las responde la norma, aunque el verbo
// vaya en pasado (P2-1 de nj-auditoria, 19/12). También aquí la exención es una lista cerrada: el sujeto, pegado al verbo, es el
// plazo o una cantidad de tiempo («el plazo de preaviso», «los 20 días hábiles», «más de tres meses desde…»), o, con «caducar» y
// «prescribir», un derecho que caduca («la acción», «la oferta», «el delito»), y la pregunta acaba ahí, con un complemento
// cerrado («para recurrir», «de 20 días») o con «desde el despido», «tras la notificación». Cualquier otra cola es un hecho del caso («tres meses el
// trabajador de baja», «el plazo de entrega de la obra pactado con el contratista», «el DNI del administrador»).
const VERBO_DE_PLAZO = /^(?:pas|termin|acab|finaliz|empez|comenz|inici|corr|venc|expir|transcurr|caduc|prescrib|preclu)/iu;
const VERBO_DE_DERECHO = /^(?:caduc|prescrib)/iu;
// «Cumplió» y compañeros, con sujeto y complemento, son hechos del caso («¿Cumplió el administrador el plazo?»): solo
// son de plazo en reflexiva («¿Se cumplió el plazo?»).
const VERBO_REFLEXIVO_DE_PLAZO = /^(?:cumpl|agot|interrump|suspend|reanud)/iu;
const REFLEXIVA = /¿\s*se\s/iu;
const SUJETO_TIEMPO = /^\s+(?:ya\s+)?(?:a\s+(?:correr|contar)\s+)?(?:(?:el|la|los|las|un|una|ese|esa|dicho|dicha)\s+)?(?:(?:más|menos)\s+de\s+)?(?:(?:\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|noventa)\s+)?(?:(?:d[ií]as?|semanas?|mes(?:es)?|años?)|plazos?|t[eé]rminos?|prescripci[oó]n|caducidad|vencimiento)(?!\p{L})(?:\s+(?:legal(?:es)?|h[aá]bil(?:es)?|natural(?:es)?|procesal(?:es)?))?(?:\s+(?:de|del)\s+(?:(?:el|la)\s+)?(?:preaviso|caducidad|prescripci[oó]n|garant[ií]a|entrega|acci[oó]n|impugnaci[oó]n|reclamaci[oó]n|recurso|alegaciones|denuncia|cumplimiento|opci[oó]n(?:\s+de\s+compra)?|(?:\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|noventa)\s+(?:d[ií]as?|semanas?|mes(?:es)?|años?)(?:\s+h[aá]biles)?)(?!\p{L}))?(?:\s+para\s+(?:recurrir|impugnar|reclamar|apelar|alegar|denunciar|oponerse|interponer\s+(?:el\s+)?recurso|presentar\s+(?:alegaciones|recurso|la\s+demanda|demanda)|ejercitar\s+la\s+acci[oó]n|ejercer\s+la\s+acci[oó]n)(?:\s+(?:el|la|los|las|ese|esa|este|esta|un|una)\s+\p{L}+)?)?(?=\s*(?:[?.]|$)|\s+(?:(?:contados?\s+)?desde|tras|despu[eé]s\s+de|antes\s+de|hasta|a\s+partir\s+de)\s+(?:(?:el|la|los|las|esa|ese|dicha|dicho)\s+)?(?:\p{L}+|\d+)(?:\s+(?:de|del)\s+(?:la\s+)?\p{L}+)?\s*(?:[?.]|$))/iu;
const SUJETO_DERECHO = /^\s+(?:ya\s+)?(?:(?:el|la|los|las)\s+)?(?:acci[oó]n(?:es)?|derechos?|ofertas?|deudas?|penas?|delitos?|infracci[oó]n(?:es)?|sanci[oó]n(?:es)?|responsabilidad(?:es)?|obligaci[oó]n(?:es)?|reclamaci[oó]n(?:es)?|pretensi[oó]n(?:es)?|cr[eé]ditos?)(?!\p{L})(?:\s+para\s+(?:recurrir|impugnar|reclamar|apelar|alegar|denunciar|oponerse|interponer\s+(?:el\s+)?recurso|presentar\s+(?:alegaciones|recurso|la\s+demanda|demanda)|ejercitar\s+la\s+acci[oó]n|ejercer\s+la\s+acci[oó]n)(?:\s+(?:el|la|los|las|ese|esa|este|esta|un|una)\s+\p{L}+)?)?(?:\s+si\s+(?:han\s+pasado|pasaron|transcurrieron|han\s+transcurrido)\s+(?:\d+|un|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|cuarenta|sesenta|noventa)\s+(?:d[ií]as?|semanas?|mes(?:es)?|años?))?(?=\s*(?:[?.]|$)|\s+(?:(?:contados?\s+)?desde|tras|despu[eé]s\s+de|antes\s+de|hasta|a\s+partir\s+de)\s+(?:(?:el|la|los|las|esa|ese|dicha|dicho)\s+)?(?:\p{L}+|\d+)(?:\s+(?:de|del)\s+(?:la\s+)?\p{L}+)?\s*(?:[?.]|$))/iu;

function esCuestionDePlazo(pregunta: string, verbo: string, resto: string): boolean {
  if (VERBO_DE_DERECHO.test(verbo) && SUJETO_DERECHO.test(resto)) return true;
  const verboDeTiempo = VERBO_DE_PLAZO.test(verbo) || (REFLEXIVA.test(pregunta) && VERBO_REFLEXIVO_DE_PLAZO.test(verbo));
  return verboDeTiempo && SUJETO_TIEMPO.test(resto);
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
