// NUEVO-PORQUE: sin-lsc-firma, el planificador convertía «¿Firmaron…?» en «¿Deben firmar…?» y el chat contestaba el deber.
import { describe, expect, it } from 'vitest';
import { hechoConvertidoEnDeber, mensajeHechoDelCaso } from '../../src/pipeline/hecho';

const FIRMA = '¿Firmaron todos los administradores las cuentas efectivamente depositadas? Solo tenemos el balance sin firma ni certificación.';
const ACTA = '¿Firmó la trabajadora el mutuo acuerdo de extinción el viernes? La empresa solo enseña un impreso con las dos líneas de firma en blanco.';

describe('hechoConvertidoEnDeber: casos nombrados', () => {
  it.each([
    // las tres autónomas reales de eb1d8e3f
    [FIRMA, '¿Deben firmar todos los administradores las cuentas anuales de una sociedad que se depositan en el Registro Mercantil, si solo se dispone del balance sin firma ni certificación?'],
    [FIRMA, '¿Deben firmar todos los administradores las cuentas anuales depositadas en el Registro Mercantil si solo se dispone del balance sin firma ni certificación?'],
    [FIRMA, '¿Deben firmar todos los administradores las cuentas anuales que se depositan en el Registro Mercantil si solo se dispone del balance sin firma ni certificación?'],
    [ACTA, '¿Es válido un acuerdo de extinción del contrato de trabajo por mutuo acuerdo si la trabajadora no firmó el documento?'],
    ['¿Se aprobó por unanimidad la prórroga de este convenio?', '¿Es necesario aprobar por unanimidad la prórroga de un convenio?'],
    ['¿Ha caducado ya la acción para impugnar ese acuerdo?', '¿Puede impugnarse un acuerdo comunitario fuera de plazo?'],
    ['Tengo el balance. ¿Firmaron los administradores?', '¿Hay que firmar las cuentas?'],
    ['¿Recibieron los socios la convocatoria?', '¿Deben recibir los socios la convocatoria?'],
    ['¿Firmó el arrendador el contrato?', '¿Tiene que firmar el arrendador el contrato?'],
    ['¿Qué pasa con las cuentas? ¿Firmaron los administradores?', '¿Deben firmar los administradores?'],
    // espacios tras el signo o dobles, y otras formas de deber
    ['¿ Firmaron los administradores?', '¿Deberá firmar el administrador?'],
    ['¿Firmaron los administradores?', '¿ Deben firmar los administradores?'],
    ['¿Se  aprobó el acuerdo?', '¿Es  obligatorio aprobar el acuerdo?'],
    ['¿Han  firmado las cuentas?', '¿Es obligatoria la firma de las cuentas?'],
    ['¿Firmaron?', '¿Hay  que firmar?'],
    ['¿Firmaron?', '¿Tiene  que firmar el administrador?'],
  ])('dispara: %s → %s', (pregunta, autonoma) => {
    expect(hechoConvertidoEnDeber(pregunta, autonoma)).toBe(true);
  });

  it.each([
    // la autónoma conserva la pregunta de hecho
    [FIRMA, '¿Firmaron todos los administradores las cuentas anuales depositadas en el Registro Mercantil?'],
    // hechos de la norma y preguntas en pasado sobre plazos (coordinadora, 18/12)
    ['¿Se publicó la reforma en el BOE?', '¿Se publicó en el BOE la reforma de la Ley de Arrendamientos Urbanos?'],
    ['¿Se derogó el artículo 9?', '¿Está derogado el artículo 9 de la Ley de Arrendamientos Urbanos?'],
    ['¿Entró en vigor la reforma de 2019?', '¿Está en vigor la reforma de 2019 de la Ley de Arrendamientos Urbanos?'],
    ['¿Cuánto duró el periodo transitorio?', '¿Cuál fue la duración del periodo transitorio?'],
    // preguntas de deber que no preguntan un hecho
    ['¿Puede el arrendador subir la renta?', '¿Puede el arrendador subir la renta durante el contrato?'],
    ['Solo tengo el contrato; ¿cuál es la duración mínima?', '¿Cuál es la duración mínima del contrato de arrendamiento de vivienda?'],
    ['¿Deben firmar todos los administradores las cuentas?', '¿Deben firmar todos los administradores las cuentas anuales?'],
    // un verbo en pasado que no abre la pregunta no la convierte en pregunta de hecho
    ['Para ese contrato, dime qué día ingresó el propietario la fianza.', '¿Debe el propietario depositar la fianza?'],
    // sin pregunta o sin autónoma
    ['Firmaron todos.', '¿Deben firmar?'],
    // P2-1 de la revisora: si el usuario ya pregunta por el deber, la autónoma de deber no cambia lo preguntado
    ['¿Firmaron las cuentas? Si no, ¿deben firmarlas?', '¿Deben firmar los administradores las cuentas anuales?'],
    ['¿Se celebró la junta sin convocatoria? ¿Puede impugnarse?', '¿Puede impugnarse una junta celebrada sin convocatoria?'],
    // P3: hechos de la norma (vigencia, publicación, derogación) aunque la autónoma pregunte por la validez
    ['¿Entró en vigor la reforma de 2019?', '¿Es válida hoy la reforma de 2019 de la Ley de Arrendamientos Urbanos?'],
    ['¿Se publicó la reforma en el BOE?', '¿Es válida la reforma publicada en el BOE?'],
    ['¿Se derogó el artículo 9?', '¿Es válido todavía el artículo 9?'],
    ['¿Se modificó el artículo 38 en 2023?', '¿Puede aplicarse el artículo 38 modificado?'],
    ['¿Entraron en vigor las dos reformas?', '¿Es válida la última reforma?'],
    ['¿Se promulgó la ley en 2015?', '¿Es válida la ley de 2015?'],
    // «¿Cómo…», «¿Dónde…» o «¿Cuándo…» no son verbos en pasado aunque lleven tilde
    ['¿Cómo se firman las cuentas anuales?', '¿Deben firmar todos los administradores las cuentas?'],
    ['¿Cuándo se firman las cuentas?', '¿Deben firmarse las cuentas en un plazo?'],
    // «¿Hay quejas…» no es «¿Hay que…»
    ['¿Firmaron el acta?', '¿Hay quejas sobre el acta de la junta?'],
    [FIRMA, ''],
  ])('no dispara: %s → %s', (pregunta, autonoma) => {
    expect(hechoConvertidoEnDeber(pregunta, autonoma)).toBe(false);
  });

  it('una segunda pregunta de hecho, tras otra frase, también cuenta', () => {
    expect(hechoConvertidoEnDeber('Revisé el expediente. ¿Se notificó la resolución?', '¿Debe notificarse la resolución?')).toBe(true);
  });

  it('no confunde palabras que terminan en -ó sin ser verbo al abrir la pregunta', () => {
    expect(hechoConvertidoEnDeber('¿Qué pasó con mi recurso?', '¿Puede recurrirse la resolución?')).toBe(false);
  });
});

describe('mensajeHechoDelCaso', () => {
  it('dice que la norma no acredita el hecho y nombra la norma encontrada, sin citarla', () => {
    const mensaje = mensajeHechoDelCaso([{ norma: { titulo: 'Real Decreto Legislativo 1/2010, de 2 de julio, por el que se aprueba el texto refundido de la Ley de Sociedades de Capital.' },
      block: { titulo: 'Artículo 253. Formulación.' } }]);
    expect(mensaje).toBe('La pregunta pide un hecho de su caso, y la norma no puede acreditar si ocurrió: eso solo lo prueban los documentos del caso. '
      + 'La norma encontrada regula lo que se exige, no si se cumplió: Artículo 253. Formulación (Real Decreto Legislativo 1/2010, '
      + 'de 2 de julio, por el que se aprueba el texto refundido de la Ley de Sociedades de Capital).');
    expect(mensaje).not.toMatch(/«/);
  });

  it('quita los espacios y el punto final de los títulos', () => {
    expect(mensajeHechoDelCaso([{ norma: { titulo: 'Ley 1/2000. ' }, block: { titulo: ' Artículo 1. Objeto.  ' } }]))
      .toMatch(/no si se cumplió: Artículo 1\. Objeto \(Ley 1\/2000\)\.$/);
  });

  it('sin evidencia, dice solo que la norma no acredita el hecho', () => {
    expect(mensajeHechoDelCaso([])).toBe('La pregunta pide un hecho de su caso, y la norma no puede acreditar si ocurrió: eso solo lo prueban los documentos del caso.');
  });
});
