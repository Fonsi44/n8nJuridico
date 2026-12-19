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
    // controles de la regla de plazos y de hechos de la norma: el hecho del caso sigue disparando
    ['¿Firmó el administrador el acta?', '¿Debe firmar el administrador el acta?'],
    ['¿Se ha firmado el acta?', '¿Debe firmarse el acta?'],
    ['¿Han firmado los administradores las cuentas?', '¿Deben firmar los administradores las cuentas?'],
    ['¿Firmaron los administradores las cuentas dentro del plazo?', '¿Deben firmar los administradores las cuentas dentro del plazo?'],
    ['¿Cumplió el administrador el plazo para formular las cuentas?', '¿Debe formular las cuentas en el plazo de tres meses?'],
    ['¿Pasó el administrador por el registro?', '¿Debe el administrador pasar por el registro?'],
    ['¿Pasó el administrador por la mesa del registro?', '¿Debe el administrador pasar por el registro?'],
    ['¿Recorrió el notario los treinta días del camino?', '¿Debe el notario recorrer el camino?'],
    ['¿Prescribió el medico la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Prescribió la médica la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Prescribió el doctor la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Prescribió el facultativo la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Prescribió  el  médico la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Terminó el contratista la obra en el plazo pactado?', '¿Debe terminarse la obra en el plazo pactado?'],
    ['¿Inició la empresa el expediente hace dos meses?', '¿Debe iniciarse el expediente en dos meses?'],
    ['¿Pasó el trabajador el periodo de prueba de seis meses?', '¿Es válido un periodo de prueba de seis meses?'],
    ['¿Se suspendió el contrato durante tres meses?', '¿Puede suspenderse el contrato durante tres meses?'],
    ['¿Se cumplió el contrato en plazo?', '¿Debe cumplirse el contrato en plazo?'],
    ['¿Se incumplió el plazo de entrega?', '¿Debe cumplirse el plazo de entrega?'],
    ['¿Se reformó el local sin permiso?', '¿Es necesario un permiso para reformar el local?'],
    ['¿Recorrió el notario el plazo de entrega?', '¿Debe el notario respetar el plazo de entrega?'],
    ['¿Convenció el abogado al cliente?', '¿Puede el abogado convencer al cliente?'],
    ['¿Prescribió el médico la baja al trabajador?', '¿Puede el trabajador cobrar la baja?'],
    ['¿Agotó el administrador el plazo para formular las cuentas?', '¿Debe formular las cuentas en el plazo de tres meses?'],
    ['¿Interrumpió el acreedor la prescripción con una carta?', '¿Puede interrumpirse la prescripción con una carta?'],
    ['¿Suspendió el juez el plazo de preaviso?', '¿Puede suspenderse el plazo de preaviso?'],
    ['¿Reanudó el juez el plazo de preaviso?', '¿Puede reanudarse el plazo de preaviso?'],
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
    // P2-1 de nj-auditoria (19/12): una pregunta sobre plazos, caducidad, prescripción o vencimiento es jurídica (cómputo)
    ['¿Ha caducado ya la acción para impugnar ese acuerdo?', '¿Puede impugnarse un acuerdo comunitario fuera de plazo?'],
    ['¿Caducó la oferta si pasaron 3 meses?', '¿Puede aceptarse la oferta tras 3 meses?'],
    ['¿Caducaron las ofertas?', '¿Pueden aceptarse las ofertas tras el plazo?'],
    ['¿Prescribió la deuda?', '¿Puede reclamarse una deuda tras cinco años?'],
    ['¿Prescribieron las acciones?', '¿Pueden ejercitarse las acciones tras el plazo?'],
    ['¿Venció el plazo para recurrir?', '¿Puede recurrirse fuera de plazo?'],
    ['¿Vencieron los plazos?', '¿Pueden presentarse alegaciones fuera de plazo?'],
    ['¿Ha vencido el plazo de preaviso?', '¿Es válido el preaviso fuera de plazo?'],
    ['¿Ha transcurrido el plazo de caducidad?', '¿Puede ejercitarse la acción pasado el plazo?'],
    ['¿Transcurrieron los tres meses?', '¿Es válida la reclamación tras tres meses?'],
    ['¿Expiró el plazo de la opción de compra?', '¿Puede ejercitarse la opción de compra fuera de plazo?'],
    ['¿Ha expirado el plazo?', '¿Hay que respetar el plazo?'],
    ['¿Precluyó el trámite de alegaciones?', '¿Puede alegarse fuera del trámite?'],
    ['¿Se ha cumplido el plazo de preaviso?', '¿Es necesario un preaviso de quince días?'],
    ['¿Se agotó el plazo de reclamación?', '¿Puede reclamarse fuera de plazo?'],
    ['¿Se interrumpió la prescripción de la acción?', '¿Puede interrumpirse la prescripción?'],
    ['¿Se suspendió el plazo de caducidad?', '¿Puede suspenderse el plazo de caducidad?'],
    ['¿Se reanudó el plazo de prescripción?', '¿Puede reanudarse el plazo de prescripción?'],
    ['¿Pasaron tres meses desde la notificación?', '¿Es válida la reclamación tras tres meses?'],
    ['¿Ha pasado el plazo de impugnación?', '¿Puede impugnarse fuera de plazo?'],
    ['¿Terminó el plazo de preaviso?', '¿Puede resolverse el contrato sin preaviso?'],
    ['¿Acabaron los treinta días?', '¿Puede reclamarse tras treinta días?'],
    ['¿Finalizó el plazo de garantía?', '¿Puede reclamarse la garantía tras el plazo?'],
    ['¿Empezó a correr el plazo de caducidad?', '¿Puede computarse el plazo de caducidad desde la notificación?'],
    ['¿Comenzó el plazo de prescripción?', '¿Puede computarse el plazo de prescripción desde la notificación?'],
    ['¿Se inició el plazo de prescripción?', '¿Puede computarse el plazo de prescripción desde el día siguiente?'],
    ['¿Se  venció el plazo?', '¿Puede recurrirse fuera de plazo?'],
    ['¿Le  prescribió la acción?', '¿Puede ejercitarse la acción?'],
    ['¿Les caducó la oferta?', '¿Puede aceptarse la oferta?'],
    ['¿Han vencido los plazos?', '¿Pueden presentarse alegaciones fuera de plazo?'],
    ['¿Habían caducado las ofertas?', '¿Pueden aceptarse las ofertas?'],
    ['¿Se ha interrumpido la prescripcion?', '¿Puede interrumpirse la prescripción?'],
    ['¿Se suspendió la caducidad?', '¿Puede suspenderse la caducidad?'],
    ['¿Terminaron  los  plazos?', '¿Pueden reclamarse tras los plazos?'],
    ['¿Pasó ya el plazo de impugnación?', '¿Puede impugnarse fuera de plazo?'],
    ['¿Empezó a contar el plazo de prescripción?', '¿Puede computarse el plazo de prescripción?'],
    ['¿Empezó  ya  a  correr  los  plazos?', '¿Pueden computarse los plazos?'],
    ['¿Pasaron  más  de  tres  meses?', '¿Es válida la reclamación tras tres meses?'],
    ['¿Pasaron más de 3 meses desde la notificación?', '¿Es válida la reclamación tras tres meses?'],
    ['¿Pasaron 90 días?', '¿Es válida la reclamación tras 90 días?'],
    ['¿Pasó el vencimiento?', '¿Puede reclamarse tras el vencimiento?'],
    ['¿Pasó un día?', '¿Puede reclamarse tras un día?'],
    ['¿Pasó una semana?', '¿Puede reclamarse tras una semana?'],
    ['¿Pasaron dos semanas?', '¿Puede reclamarse tras dos semanas?'],
    ['¿Pasó un mes?', '¿Puede reclamarse tras un mes?'],
    ['¿Pasó un año?', '¿Puede reclamarse tras un año?'],
    ['¿Pasaron cinco años?', '¿Puede reclamarse tras cinco años?'],
    ['¿Terminaron los plazos?', '¿Pueden reclamarse tras los plazos?'],
    ['¿Corrió el plazo de caducidad?', '¿Puede reclamarse tras el plazo de caducidad?'],
    ['¿Prescribió la acción que ejercitó el médico?', '¿Puede ejercitarse la acción?'],
    // P2-2 de nj-auditoria (19/12): pretérito perfecto y pasiva de los hechos de la propia norma
    ['¿Ha entrado en vigor la reforma de 2019?', '¿Es válida hoy la reforma de 2019 de la Ley de Arrendamientos Urbanos?'],
    ['¿Han entrado en vigor las dos reformas?', '¿Es válida la última reforma?'],
    ['¿Había entrado en vigor la reforma?', '¿Es válida la reforma?'],
    ['¿Se ha derogado el artículo 9?', '¿Es válido todavía el artículo 9?'],
    ['¿Se han derogado los artículos 9 y 10?', '¿Es válido todavía los artículos 9 y 10?'],
    ['¿Se ha publicado la reforma en el BOE?', '¿Es válida la reforma publicada en el BOE?'],
    ['¿Se han publicado las órdenes?', '¿Es válida la orden publicada?'],
    ['¿Se ha modificado el artículo 38?', '¿Puede aplicarse el artículo 38 modificado?'],
    ['¿Se ha promulgado la ley?', '¿Es válida la ley?'],
    ['¿Ha sido modificada la ley?', '¿Puede aplicarse la ley modificada?'],
    ['¿Ha sido derogado el artículo 9?', '¿Es válido el artículo 9?'],
    ['¿Han sido publicadas las órdenes?', '¿Es válido las órdenes publicadas?'],
    ['¿Han sido promulgadas las leyes?', '¿Es válido las leyes?'],
    ['¿Quedó derogada la ley?', '¿Es válida la ley?'],
    ['¿Quedaron derogados los artículos?', '¿Es válido los artículos?'],
    ['¿Ha  sido  derogada la ley?', '¿Es  válida la ley?'],
    // espacios tras el signo y dobles en las formas de plazos y de hechos de la norma
    ['¿ Entró  en  vigor la reforma?', '¿Es válida la reforma?'],
    ['¿ Se  derogó el artículo 9?', '¿Es válida la reforma?'],
    ['¿ Se  ha  derogado el artículo 9?', '¿Es válida la reforma?'],
    ['¿ Ha  entrado  en  vigor la reforma?', '¿Es válida la reforma?'],
    ['¿ Ha  sido  derogada la ley?', '¿Es válida la reforma?'],
    ['¿ Se  cumplió el plazo de preaviso?', '¿Es necesario un preaviso?'],
    ['¿Se  cumplió el plazo de preaviso?', '¿Es necesario un preaviso?'],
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
