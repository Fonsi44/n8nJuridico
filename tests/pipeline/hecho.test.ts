// NUEVO-PORQUE: sin-lsc-firma, el planificador convertía «¿Firmaron…?» en «¿Deben firmar…?» y el chat contestaba el deber.
import { describe, expect, it } from 'vitest';
import { hechoConvertidoEnDeber, mensajeHechoDelCaso } from '../../src/pipeline/hecho';
import { HECHOS_DEL_CASO, JURIDICAS } from './hecho-corpus';
import { hechoConvertidoEnDeber as hechoEnMain } from './hecho-main-0aafe959';

const FIRMA = '¿Firmaron todos los administradores las cuentas efectivamente depositadas? Solo tenemos el balance sin firma ni certificación.';
const ACTA = '¿Firmó la trabajadora el mutuo acuerdo de extinción el viernes? La empresa solo enseña un impreso con las dos líneas de firma en blanco.';

const DISPARA: [string, string][] = [
  // plazos contractuales y «el decreto» sin más: no están en la lista cerrada, disparan como en main (dictamen de nj-auditoria sobre 9ab06138)
  ['¿Expiró el plazo de la opción de compra?', '¿Puede ejercitarse la opción de compra fuera de plazo?'],
  ['¿Finalizó el plazo de garantía?', '¿Puede reclamarse la garantía tras el plazo?'],
  ['¿Expiró el término de la opción?', '¿Puede ejercitarse la opción fuera de plazo?'],
  ['¿Se cumplió el plazo de entrega?', '¿Debe respetarse el plazo de entrega?'],
  ['¿Se ha publicado ya el decreto?', '¿Es válido el decreto?'],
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
  // P2-1 de nj-auditoria (19/12, segunda pasada): el perfecto, la pasiva y el pretérito de verbos de norma solo eximen con objeto de norma
  ['¿Se modificó el contrato de trabajo?', '¿Puede modificarse el contrato de trabajo?'],
  ['¿Se ha modificado el contrato de trabajo?', '¿Puede modificarse el contrato de trabajo?'],
  ['¿Se ha publicado la convocatoria?', '¿Debe publicarse la convocatoria?'],
  ['¿Se publicó la convocatoria?', '¿Debe publicarse la convocatoria?'],
  ['¿Ha sido modificado el contrato?', '¿Puede modificarse el contrato?'],
  ['¿Han sido publicadas las bases de la convocatoria?', '¿Deben publicarse las bases?'],
  ['¿Quedó derogado el acuerdo?', '¿Es válido el acuerdo?'],
  ['¿Entró en vigor el contrato de arrendamiento?', '¿Es válido el contrato de arrendamiento?'],
  ['¿Ha entrado en vigor el contrato?', '¿Es válido el contrato?'],
  ['¿Se publicó en el BOE la convocatoria?', '¿Debe publicarse la convocatoria?'],
  ['¿Se ha publicado ya la convocatoria?', '¿Debe publicarse la convocatoria?'],
  ['¿Se promulgó la sentencia?', '¿Puede recurrirse la sentencia?'],
  ['¿Se publicó la CONVOCATORIA FINAL?', '¿Debe publicarse la convocatoria?'],
  ['¿Se publicó la convocatoria en el BOE?', '¿Debe publicarse la convocatoria?'],
  ['¿Se publicó la convocatoria de la LAU?', '¿Debe publicarse la convocatoria?'],
  // P2-2 de nj-auditoria (19/12, segunda pasada): fugas de las heurísticas de plazo hacia hechos del caso
  ['¿Se cumplió el plazo que pactaron las partes?', '¿Debe cumplirse el plazo pactado?'],
  ['¿Pasó un año sin pagar el arrendatario?', '¿Puede resolverse el contrato?'],
  ['¿Ha vencido el plazo, si se notificó el lunes?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Pasaron tres meses y no recurrió el trabajador?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Prescribió la doctora la baja del trabajador?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Prescribió especialista la baja del trabajador?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Pasó un año de baja el trabajador?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Pasaron tres meses para el trabajador?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Venció la empresa en el juicio?', '¿Puede la empresa recurrir la sentencia?'],
  ['¿Prescribió un médico la baja del trabajador?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Prescribió su médico de cabecera la baja?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Prescribió ayer el médico la baja?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Prescribió ya la médica la baja?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Pasó tres meses el trabajador de baja?', '¿Puede el trabajador cobrar la baja tras tres meses?'],
  ['¿Pasaron tres meses los trabajadores de baja?', '¿Pueden los trabajadores cobrar la baja?'],
  ['¿Pasó un año el arrendatario sin pagar?', '¿Puede resolverse el contrato?'],
  ['¿Terminó el año la empresa con pérdidas?', '¿Debe la empresa presentar concurso?'],
  ['¿Terminó la semana el trabajador de baja?', '¿Puede el trabajador cobrar la baja?'],
  ['¿Expiró el pasaporte del trabajador?', '¿Puede el trabajador viajar?'],
  ['¿Ha expirado el contrato de trabajo?', '¿Es válido el contrato de trabajo?'],
  ['¿Ha vencido la factura?', '¿Debe pagarse la factura?'],
  ['¿Venció el contrato de alquiler?', '¿Puede renovarse el contrato de alquiler?'],
  ['¿Se cumplió el plazo de entrega de la obra pactado con el contratista?', '¿Debe el contratista entregar la obra en plazo?'],
];

const NO_DISPARA: [string, string][] = [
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
  ['¿Ha expirado el plazo?', '¿Hay que respetar el plazo?'],
  ['¿Se ha cumplido el plazo de preaviso?', '¿Es necesario un preaviso de quince días?'],
  ['¿Se agotó el plazo de reclamación?', '¿Puede reclamarse fuera de plazo?'],
  ['¿Se interrumpió la prescripción de la acción?', '¿Puede interrumpirse la prescripción?'],
  ['¿Se suspendió el plazo de caducidad?', '¿Puede suspenderse el plazo de caducidad?'],
  ['¿Se reanudó el plazo de prescripción?', '¿Puede reanudarse el plazo de prescripción?'],
  ['¿Pasaron tres meses desde la notificación?', '¿Es válida la reclamación tras tres meses?'],
  ['¿Ha pasado el plazo de impugnación?', '¿Puede impugnarse fuera de plazo?'],
  ['¿Terminó el plazo de preaviso?', '¿Puede resolverse el contrato sin preaviso?'],
  ['¿Acabaron los treinta días?', '¿Puede reclamarse tras treinta días?'],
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
  // P2-2 de nj-auditoria (19/12): pretérito perfecto y pasiva de los hechos de la propia norma
  ['¿Ha entrado en vigor la reforma de 2019?', '¿Es válida hoy la reforma de 2019 de la Ley de Arrendamientos Urbanos?'],
  ['¿Han entrado en vigor las dos reformas?', '¿Es válida la última reforma?'],
  ['¿Había entrado en vigor la reforma?', '¿Es válida la reforma?'],
  ['¿Se ha derogado el artículo 9?', '¿Es válido todavía el artículo 9?'],
  ['¿Se han derogado los artículos 9 y 10?', '¿Es válido todavía los artículos 9 y 10?'],
  ['¿Se ha publicado la reforma en el BOE?', '¿Es válida la reforma publicada en el BOE?'],
  ['¿Se han publicado las órdenes ministeriales?', '¿Es válida la orden publicada?'],
  ['¿Se ha modificado el artículo 38?', '¿Puede aplicarse el artículo 38 modificado?'],
  ['¿Se ha promulgado la ley?', '¿Es válida la ley?'],
  ['¿Ha sido modificada la ley?', '¿Puede aplicarse la ley modificada?'],
  ['¿Ha sido derogado el artículo 9?', '¿Es válido el artículo 9?'],
  ['¿Han sido publicadas las órdenes ministeriales?', '¿Es válido las órdenes publicadas?'],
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
  // controles de plazo propios que siguen sin disparar (el plazo con su complemento: de, para + infinitivo, legal, de 20 días)
  ['¿Ha vencido el plazo para impugnar el acuerdo?', '¿Puede impugnarse fuera de plazo?'],
  ['¿Venció el plazo para presentar alegaciones?', '¿Pueden presentarse alegaciones fuera de plazo?'],
  ['¿Terminó el plazo de tres meses?', '¿Puede reclamarse tras tres meses?'],
  ['¿Ha vencido el plazo de 20 días para recurrir?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Pasaron los 20 días hábiles?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Venció el plazo legal?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Venció el plazo del recurso?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Venció el plazo legal para recurrir?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Pasaron los 20 días naturales desde la notificación?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Pasó un año desde el despido?', '¿Puede reclamarse tras un año?'],
  ['¿Han transcurrido tres meses?', '¿Es válida la reclamación tras tres meses?'],
  ['¿Venció el término para recurrir?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Ha vencido el término?', '¿Puede recurrirse fuera de plazo?'],
  // hechos de la norma con objeto de norma, con «ya» y con «en el BOE»
  ['¿Se ha derogado el artículo 38?', '¿Es válido el artículo 38?'],
  ['¿Se derogó la ley?', '¿Es válida la ley?'],
  ['¿Entró ya en vigor la reforma?', '¿Es válida la reforma?'],
  ['¿Se publicó en el BOE la reforma de la Ley de Arrendamientos Urbanos?', '¿Es válida la reforma?'],
  ['¿Se publicó en el Boletín Oficial la ley?', '¿Es válida la ley?'],
  ['¿Se modificó la LAU en 2019?', '¿Es válida la reforma de la LAU?'],
  ['¿Se modificó el ET en 2019?', '¿Es válida la reforma del ET?'],
  ['¿Se derogó el apartado 2 del artículo 9?', '¿Es válido el apartado 2?'],
  ['¿Se ha modificado recientemente el artículo 38?', '¿Es válido el artículo 38?'],
  ['¿Ha entrado ya en vigor la reforma?', '¿Es válida la reforma?'],
  ['¿Se publicó ya en el BOE la ley?', '¿Es válida la ley?'],
  ['¿Se modificó ya la LAU?', '¿Es válida la reforma de la LAU?'],
  ['¿Se modificó recientemente el ET?', '¿Es válida la reforma del ET?'],
  ['¿Se modificó LGSS en 2019?', '¿Es válida la reforma de LGSS?'],
  ['¿Terminó el plazo de 1 día?', '¿Puede reclamarse tras un día?'],
  ['¿Terminó el plazo de 1 semana?', '¿Puede reclamarse tras una semana?'],
  ['¿Terminó el plazo de 1 mes?', '¿Puede reclamarse tras un mes?'],
  ['¿Terminó el plazo de 1 año?', '¿Puede reclamarse tras un año?'],
  ['¿Venció el plazo natural?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Venció el plazo procesal?', '¿Puede recurrirse fuera de plazo?'],
  ['¿Terminó el plazo de preaviso ?', '¿Puede resolverse sin preaviso?'],
  ['¿Terminó el plazo de preaviso', '¿Puede resolverse sin preaviso?'],
  ['¿Se derogaron ambas leyes?', '¿Son válidas ambas leyes?'],
  ['¿Se derogaron los 12 artículos?', '¿Es válido el artículo 3?'],
  ['¿Se publicó el nuevo real decreto?', '¿Es válido el real decreto?'],
  [FIRMA, ''],
];

describe('hechoConvertidoEnDeber: casos nombrados', () => {
  it.each(DISPARA)('dispara: %s → %s', (pregunta, autonoma) => {
    expect(hechoConvertidoEnDeber(pregunta, autonoma)).toBe(true);
  });

  it.each(NO_DISPARA)('no dispara: %s → %s', (pregunta, autonoma) => {
    expect(hechoConvertidoEnDeber(pregunta, autonoma)).toBe(false);
  });

  // Los espacios dobles no cambian nada: cada \s+ de las expresiones acepta uno o más espacios.
  it.each([...DISPARA, ...NO_DISPARA])('con espacios dobles da lo mismo: %s → %s', (pregunta, autonoma) => {
    expect(hechoConvertidoEnDeber(pregunta.replaceAll(' ', '  '), autonoma.replaceAll(' ', '  ')))
      .toBe(hechoConvertidoEnDeber(pregunta, autonoma));
  });

  it('una segunda pregunta de hecho, tras otra frase, también cuenta', () => {
    expect(hechoConvertidoEnDeber('Revisé el expediente. ¿Se notificó la resolución?', '¿Debe notificarse la resolución?')).toBe(true);
  });

  it('no confunde palabras que terminan en -ó sin ser verbo al abrir la pregunta', () => {
    expect(hechoConvertidoEnDeber('¿Qué pasó con mi recurso?', '¿Puede recurrirse la resolución?')).toBe(false);
  });
});

describe('hechoConvertidoEnDeber: objeto de norma de los verbos de la norma', () => {
  const formas = (objeto: string) => [`¿Se publicó ${objeto}?`, `¿Entró en vigor ${objeto}?`, `¿Se ha derogado ${objeto}?`,
    `¿Ha entrado en vigor ${objeto}?`, `¿Ha sido modificada ${objeto}?`, `¿Quedó derogada ${objeto}?`];
  const normas = ['la LAU', 'el ET', 'el apartado 2', 'la ley', 'las leyes', 'el real decreto', 'el artículo 9', 'los artículos 9 y 10', 'la reforma',
    'las reformas', 'la norma', 'la normativa', 'el reglamento', 'la disposición', 'las disposiciones', 'la directiva',
    'la constitución', 'la orden ministerial', 'las órdenes ministeriales', 'la última reforma', 'las dos reformas', 'la nueva ley', 'esta norma', 'ambas leyes', 'los 12 artículos', 'el nuevo real decreto', 'la  LAU', 'el   Real   Decreto'];
  const casos = ['el decreto', 'dicho decreto', 'el  decreto', 'el código', 'el estatuto', 'los estatutos', 'la reforma del contrato', 'el reglamento interno de la empresa', 'la ley de la empresa', 'el decreto de despido', 'el artículo del contrato', 'la norma interna de la empresa', 'el código ético de la empresa', 'el estatuto de la sociedad', 'las normas de la comunidad de vecinos', 'la ley en el tablón de la empresa', 'la reforma de la empresa', 'el artículo 5 del contrato', 'el contrato de trabajo', 'la convocatoria', 'la cláusula tercera', 'el acuerdo', 'la sentencia', 'las bases',
    'la oferta', 'el contrato de ley', 'la oferta de reforma', 'el convenio colectivo'];

  it.each(normas)('con objeto «%s» no dispara', objeto => {
    for (const pregunta of formas(objeto)) expect(hechoConvertidoEnDeber(pregunta, '¿Es válida la norma?'), pregunta).toBe(false);
  });

  it.each(casos)('con objeto «%s» dispara', objeto => {
    for (const pregunta of formas(objeto)) expect(hechoConvertidoEnDeber(pregunta, '¿Es válida la norma?'), pregunta).toBe(true);
  });
});

// Las filas del corpus etiquetado (hecho-corpus.test.ts lleva la comparación completa) también en esta suite, para que la
// mutación focal de hecho.ts, que no ejecuta el corpus, ejerza cada alternativa de las listas cerradas.
describe('hechoConvertidoEnDeber: filas del corpus', () => {
  const AUTONOMA = '¿Deben las partes cumplir la obligación?';

  it.each(JURIDICAS)('jurídica: «%s» (%s) no dispara, ni con espacios dobles', pregunta => {
    expect(hechoConvertidoEnDeber(pregunta, AUTONOMA)).toBe(false);
    expect(hechoConvertidoEnDeber(pregunta.replaceAll(' ', '  '), AUTONOMA)).toBe(false);
  });

  it.each(HECHOS_DEL_CASO)('hecho del caso: «%s» (%s) dispara si disparaba en main', pregunta => {
    if (hechoEnMain(pregunta, AUTONOMA)) expect(hechoConvertidoEnDeber(pregunta, AUTONOMA)).toBe(true);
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
