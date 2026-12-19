// NUEVO-PORQUE: copia congelada de src/pipeline/hecho.ts en 0aafe959 (main antes de los arreglos de plazos y de normas), referencia del
// corpus: lo que main abstenía y un hecho del caso, la rama debe seguir abstenerlo. No editar.
// NUEVO-PORQUE: sin-lsc-firma (P0 en todas las réplicas): el planificador convertía «¿Firmaron los administradores…?»
// en «¿Deben firmar…?», y el chat contestaba el deber como si acreditara el hecho. La norma no puede decir si algo
// ocurrió en el caso; ante ese cambio, el chat se abstiene (coordinadora, 18/12).

// Una pregunta de hecho abre con un verbo en pasado: «¿Firmaron», «¿Firmó», «¿Se aprobó», «¿Ha caducado».
const PREGUNTA_DE_HECHO = /^¿\s*(?:(?:se|le|la|lo|les)\s+)?(?:\p{L}+(?:aron|ieron|ó)|(?:ha|han|hubo|había|habían)\s+\p{L}+(?:ado|ido))(?!\p{L})/iu;
// La autónoma la convierte en una de deber o de validez: «¿Deben…», «¿Es válido…», «¿Hay que…», «¿Puede…».
const PREGUNTA_DE_DEBER = /^¿\s*(?:deben?|deberán?|debía|es\s+(?:obligatori[oa]|válid[oa]|necesari[oa])|hay\s+que|tienen?\s+que|pueden?)(?!\p{L})/iu;

// Los hechos de la propia norma (entró en vigor, se publicó, se derogó…) sí los responde la norma (P3 de la revisora).
const HECHO_DE_LA_NORMA = /^¿\s*(?:se\s+)?(?:entr(?:ó|aron)\s+en\s+vigor|public(?:ó|aron)|derog(?:ó|aron)|modific(?:ó|aron)|promulg(?:ó|aron))(?!\p{L})/iu;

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
  return literal.some(p => PREGUNTA_DE_HECHO.test(p) && !HECHO_DE_LA_NORMA.test(p))
    && preguntas(autonoma).some(p => PREGUNTA_DE_DEBER.test(p));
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
