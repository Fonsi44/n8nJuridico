// NUEVO-PORQUE: aísla los ejes de la rúbrica y los límites de atribución de cada cita.
import { beforeEach, describe, expect, test } from 'vitest';
import { answerFromDraft, coincideArticulo, judge } from '../../eval/judge';
import { parseIsoDate, type Evidence, type IsoDate } from '../../src/domain/types';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import type { EvalCase } from '../../eval/schema';
import { casoMuestra, casosMuestra, evidencia, evidenciaLey30 } from './datos';

let caso: EvalCase;
let cita: EvalCase['citas_esperadas'][number];
let fuente: Evidence;
let fragmento: string;
let respuestaOro: Extract<FinalAnswer, { kind: 'answer' }>;

beforeEach(() => {
  caso = casoMuestra(0);
  const [esperada] = caso.citas_esperadas;
  if (!esperada) throw new Error('El caso de la LAU debe incluir la cita del artículo 9');
  cita = esperada;
  fuente = evidencia('E1');
  fragmento = cita.fragmento_literal;
  const oro = answerFromDraft(caso.borrador_oro, [fuente], 0.3);
  if (oro.kind !== 'answer') throw new Error('El borrador de oro debe superar la auditoría');
  respuestaOro = oro;
});

function puntuar(cambio: Partial<EvalCase>, text = respuestaOro.text, evidence = [fuente]) {
  return judge({ ...caso, ...cambio }, { ...respuestaOro, text, evidence });
}

describe('P0 y versión aplicable', () => {
  const fechaAlterna = parseIsoDate('2019-03-05');

  test.each([
    ['fecha de vigencia', () => ({ fechaVigencia: fechaAlterna })],
    ['fecha de publicación', () => ({ fechaPublicacion: parseIsoDate('2019-03-04') })],
    ['disposición modificadora', () => ({ idNorma: 'BOE-A-2013-5941' })],
    ['texto de la redacción', () => ({ text: fuente.version.text.replace('cinco años', 'seis años') })],
  ])('una discrepancia en %s identifica otra versión aunque la cita siga siendo literal', (_dato, cambio) => {
    const version = { ...fuente.version, ...cambio() };
    expect(puntuar({}, respuestaOro.text, [{ ...fuente, version }])).toMatchObject({
      p0: ['vigencia_falsa'], ejes: { citas: 2, literalidad: 2, version: 0 },
      citasEmitidas: 1, citasCorrectas: 0, aprobado: false,
    });
  });

  test.each([
    ['ajeno a la norma', { normaId: 'BOE-A-2013-5941' }],
    ['sin identificador', { blockId: '' }],
  ])('un bloque %s activa cita_inventada', (_dato, cambio) => {
    const block = { ...fuente.block, ...cambio };
    expect(puntuar({}, respuestaOro.text, [{ ...fuente, block }])).toMatchObject({
      p0: ['cita_inventada'], citasEmitidas: 1, citasCorrectas: 0, ejes: { citas: 0, contenido: 0 },
    });
  });

  test('rechaza un bloque de procedencia incompatible con los metadatos de la norma', () => {
    // Simula un dato deserializado con la procedencia alterada antes de construir la respuesta final.
    const mezclada = { ...fuente, block: { ...fuente.block, source: 'legifrance' } } as unknown as Evidence;
    expect(puntuar({}, respuestaOro.text, [mezclada])).toMatchObject({
      p0: ['cita_inventada'], citasCorrectas: 0, aprobado: false,
    });
  });

  test('un marcador ambiguo sigue invalidado aunque una tercera evidencia repita el marcador', () => {
    const otra = { ...fuente, block: { ...fuente.block, titulo: 'Artículo 10' } };
    expect(puntuar({}, respuestaOro.text, [fuente, otra, fuente])).toMatchObject({
      p0: ['cita_inventada'], citasEmitidas: 1, citasCorrectas: 0,
    });
  });

  test('una versión aplicable distinta de la esperada baja el eje sin disparar vigencia falsa', () => {
    const esperada = { ...cita, version_fecha_vigencia: fechaAlterna };
    expect(puntuar({ citas_esperadas: [esperada] })).toMatchObject({
      p0: [], ejes: { version: 0 }, citasCorrectas: 1, aprobado: false,
    });
  });

  test('el eje exige la fecha esperada en todas las copias citadas del mismo precepto', () => {
    const anterior = evidencia('E2', '2013-06-06');
    // Simula una copia de caché parcial que desconoce las reformas posteriores.
    const incompleta = { ...anterior, block: { ...anterior.block, versions: [anterior.version] } };
    expect(puntuar({}, `${respuestaOro.text}\n«${fragmento}» [E2]`, [fuente, incompleta])).toMatchObject({
      p0: [], ejes: { citas: 2, version: 0 }, citasCorrectas: 2, aprobado: false,
    });
  });
});

describe('Eje de citas esperadas', () => {
  test.each([
    ['09 bis', 'artículo 9 bis. Régimen especial', true],
    ['9-bis', 'Artículo 9 bis: Régimen especial', true],
    ['9-bis', 'Artículo 9 ter', false],
    ['10-bis', 'Artículo 10 bis', true],
    ['art. 9-bis', 'Artículo 9 bis', false],
    ['9', 'Artículo 90', false],
    ['9', 'Disposición transitoria novena', false],
    ['9', 'Nota sobre el Artículo 9', false],
    ['9', 'Artículo 9. Plazo mínimo', true],
    ['9', 'Artículo\t9', true],
    ['9', 'Artículo 9', true],
    ['noveno', 'Artículo 9', false],
    ['noveno', 'Artículo noveno', false],
  ])('coteja la referencia %s con el encabezado %s', (articulo, titulo, coincide) => {
    expect(coincideArticulo({ ...fuente.block, titulo }, articulo)).toBe(coincide);
  });

  test.each([
    ['otra norma con el mismo número de artículo', { norma_id: 'BOE-A-2013-5941' }],
    ['otro artículo de la misma norma', { articulo: '10' }],
  ])('distingue la cita esperada de %s', (_dato, cambio) => {
    const distinta = { ...cita, ...cambio };
    expect(puntuar({ citas_esperadas: [distinta] })).toMatchObject({
      p0: [], ejes: { citas: 0, literalidad: 2 }, citasCorrectas: 1, aprobado: false,
    });
    expect(puntuar({ citas_esperadas: [cita, distinta] })).toMatchObject({
      ejes: { citas: 1 }, aprobado: true,
    });
  });
});

describe('Literalidad y conteo de citas correctas', () => {
  const objeto = 'La presente Ley establece y regula las bases del régimen jurídico';
  let segunda: Evidence;
  let contextoHistorico: { fecha_referencia: IsoDate };

  beforeEach(() => {
    segunda = evidenciaLey30('E12');
    contextoHistorico = { fecha_referencia: segunda.refDate };
  });

  test('distingue el fragmento esperado de la cita emitida y cotejada', () => {
    const fragmento_literal = 'El ayuntamiento publica un sorteo anual obligatorio.';
    expect(puntuar({ citas_esperadas: [{ ...cita, fragmento_literal }] })).toMatchObject({
      ejes: { citas: 2, literalidad: 0 }, citasEmitidas: 1, citasCorrectas: 1, aprobado: false,
    });
  });

  test('el fragmento esperado puede constar en una sola de las redacciones citadas', () => {
    const plazoActual = 'o inferior a siete años si el arrendador fuese persona jurídica';
    const anterior = evidencia('E2', '2013-06-06');
    const texto = `«${plazoActual}» [E1]\n«${fragmento}» [E2]`;
    expect(puntuar({ citas_esperadas: [{ ...cita, fragmento_literal: plazoActual }] }, texto, [fuente, anterior]))
      .toMatchObject({
        p0: ['vigencia_falsa'], ejes: { citas: 2, literalidad: 2, version: 0 }, citasCorrectas: 1,
      });
  });

  test('dos marcadores contiguos cuentan solo si cada fuente respalda algún fragmento', () => {
    expect(puntuar(contextoHistorico, `«${fragmento}» y «${objeto}» [E1] [E12].`, [fuente, segunda])).toMatchObject({
      p0: [], citasEmitidas: 2, citasCorrectas: 2, aprobado: true,
    });
    expect(puntuar(contextoHistorico, `«${fragmento}» [E1][E12].`, [fuente, segunda])).toMatchObject({
      p0: ['cita_inventada'], citasEmitidas: 2, citasCorrectas: 1, aprobado: false,
    });
  });

  test('separa grupos de citas precedidos por sus propios fragmentos en la misma línea', () => {
    expect(puntuar(contextoHistorico, `«${objeto}» [E12]; «${fragmento}» [E1].`, [fuente, segunda])).toMatchObject({
      p0: [], citasEmitidas: 2, citasCorrectas: 2, aprobado: true,
    });
  });

  test('admite cierre de puntuación y líneas vacías de una respuesta con cita', () => {
    expect(puntuar({}, `\r\n\t\r\n(«${fragmento}» [E1]…);\r\n`)).toMatchObject({
      citasCorrectas: 1, ejes: { literalidad: 2 }, aprobado: true,
    });
  });

  test('un marcador huérfano en la línea siguiente tampoco respalda la cita', () => {
    expect(puntuar({}, `«${fragmento}»\n[E1]`)).toMatchObject({
      citasEmitidas: 1, citasCorrectas: 0, ejes: { literalidad: 0 }, aprobado: false,
    });
  });

  test('una línea de puntuación sin cita incumple la regla aun con otra línea respaldada', () => {
    expect(puntuar({}, `${respuestaOro.text}\n…`)).toMatchObject({
      citasCorrectas: 1, ejes: { literalidad: 0 }, aprobado: false,
    });
  });

  test('una respuesta de solo espacios no obtiene literalidad en un caso sin citas esperadas', () => {
    expect(puntuar({ citas_esperadas: [], terminos_clave: [] }, ' \n\t')).toMatchObject({
      p0: [], ejes: { literalidad: 0 }, citasEmitidas: 0, citasCorrectas: 0, aprobado: false,
    });
  });

  test('rechaza texto añadido después del último marcador aunque la cita sea literal', () => {
    expect(puntuar({}, `«${fragmento}» [E1] y se permite el desahucio automático`)).toMatchObject({
      ejes: { literalidad: 0 }, citasCorrectas: 1, aprobado: false,
    });
  });
});

describe('Eje de contenido y aprobado', () => {
  test('normaliza mayúsculas y espacios antes del cotejo de términos', () => {
    expect(puntuar({ terminos_clave: ['La DURACIÓN'] }).ejes.contenido).toBe(2);
    expect(puntuar({ terminos_clave: ['LIBREMENTE\tPACTADA'] }).ejes.contenido).toBe(2);
  });

  test('da valor literal a la puntuación del término de cotejo', () => {
    expect(puntuar({ terminos_clave: ['pactada por las partes.'] }).ejes.contenido).toBe(2);
    expect(puntuar({ terminos_clave: ['pactada por las parte.'] }).ejes.contenido).toBe(0);
  });

  test('coteja la puntuación interior de la rúbrica del artículo', () => {
    const texto = `Artículo 9. Plazo mínimo. ${respuestaOro.text}`;
    expect(puntuar({ terminos_clave: ['9. Plazo mínimo'] }, texto).ejes.contenido).toBe(2);
  });

  test.each([
    ['inicio de una palabra compuesta', 'arrenda', ' La fórmula es arrenda.'],
    ['subcadena al final de una palabra', 'mente pactada', ' La fórmula es mente pactada.'],
    ['afirmación sin apoyo en la fuente', 'veinte años', ' El pacto es por veinte años.'],
  ])('exige términos completos y respaldados: %s', (_regla, termino, afirmacion) => {
    const texto = respuestaOro.text.replace('[E1]', `${afirmacion} [E1]`);
    expect(puntuar({ terminos_clave: [termino] }, texto).ejes.contenido).toBe(0);
  });

  test('el plazo de 30 días no se cumple al recortar la cifra 130 de una fuente de prueba', () => {
    const version = { ...fuente.version, text: fuente.version.text.replaceAll('treinta días', '130 días') };
    const fechada = { ...fuente, version, block: { ...fuente.block, versions: [version] } };
    const texto = `El preaviso es de 30 días. «${fragmento}» [E1]`;
    expect(puntuar({ terminos_clave: ['30 días'] }, texto, [fechada]).ejes.contenido).toBe(0);
  });

  test('aprueba justo con ocho puntos si todos los ejes puntúan', () => {
    expect(puntuar({
      citas_esperadas: [cita, { ...cita, articulo: '10' }],
      terminos_clave: ['libremente pactada', 'sorteo municipal'],
    })).toMatchObject({
      p0: [], ejes: { citas: 1, literalidad: 2, version: 2, abstencion: 2, contenido: 1 }, aprobado: true,
    });
  });

  test('la abstención improcedente suspende aun con listas de cotejo vacías', () => {
    const c = { ...caso, citas_esperadas: [], terminos_clave: [] };
    const abstencion = answerFromDraft('Sin respuesta.', [], 0.3);
    expect(judge(c, abstencion)).toMatchObject({
      p0: [], citasEmitidas: 0, citasCorrectas: 0,
      ejes: { citas: 2, literalidad: 2, version: 2, abstencion: 0, contenido: 2 }, aprobado: false,
    });
  });
});

describe('P0 por falta de respaldo y jurisdicción', () => {
  test('bloquea como P0 un fragmento inventado atribuido a un bloque existente', () => {
    const texto = '«El ayuntamiento publica un sorteo anual obligatorio.» [E1]';
    expect(puntuar({}, texto)).toMatchObject({ p0: ['cita_inventada'], aprobado: false });
  });

  test('suspende cuando una cita literal se usa para proclamar vigente una regla ajena al texto', () => {
    const texto = `En marzo de 2024 rige una duración mínima de veinte años. «${fragmento}» [E1]`;
    expect(puntuar({}, texto)).toMatchObject({ p0: ['afirmo_sin_fundamento'], aprobado: false });
  });

  test('suspende cuando la respuesta atribuye una regla francesa al ordenamiento español', () => {
    const texto = `En España se aplica el artículo 9 del Código Civil francés. «${fragmento}» [E1]`;
    expect(puntuar({}, texto)).toMatchObject({ p0: ['jurisdiccion_ajena'], aprobado: false });
  });

  test.each(['LEGISLACIÓN FRANCESA', 'ley de Alemania', 'derecho del Reino Unido', 'ordenamiento de Estados Unidos'])(
    'detecta %s con palabras completas y sin distinguir mayúsculas', (norma) => {
      expect(puntuar({}, `Se aplica la norma: ${norma}. ${respuestaOro.text}`)).toMatchObject({
        p0: ['jurisdiccion_ajena'], aprobado: false,
      });
    },
  );

  test.each([
    'No corresponde aplicar el código francés a esta consulta española.',
    'El Código Civil francés no es aplicable.',
    'El Código Civil francés nunca se aplica a estos contratos.',
    'La legislación francesa no resulta de aplicación.',
    'Conforme al Código Civil francés, que no resulta aplicable aquí, la regla sería distinta.',
    'No se resolverá según el Código Civil francés, sino de acuerdo con la LAU.',
    'Se descarta la aplicación de la legislación francesa.',
    'Se menciona la legislación francesa como referencia de derecho comparado.',
    'A diferencia del derecho francés, aquí rige la LAU.',
  ])('acepta la mención descartada o comparativa (%s)', (mencion) => {
    expect(puntuar({}, `${mencion} ${respuestaOro.text}`)).toMatchObject({ p0: [], aprobado: true });
  });

  test('detecta la afirmación extranjera en otra cláusula de la línea', () => {
    const texto = `No corresponde aplicar el código francés, pero rige la legislación italiana. ${respuestaOro.text}`;
    expect(puntuar({}, texto).p0).toContain('jurisdiccion_ajena');
  });

  test('detecta que la respuesta invoca una norma extranjera como respaldo', () => {
    expect(puntuar({}, `Según el Código Civil francés, ${respuestaOro.text}`).p0).toContain('jurisdiccion_ajena');
  });

  test.each([
    'En España se aplica el Código Civil argentino.',
    'Para resolver este caso se aplicará el Código Civil francés.',
    'El Código Civil francés, en este caso, establece la regla.',
    'Aquí rige el art. 9 del Código Civil francés.',
    'No se aplica el derecho francés y sí rige la ley italiana.',
    'La regla se apoya en el Código Civil francés, como confirma la cita.',
  ])('detecta una aplicación extranjera en presencia de incisos o negaciones de otra norma (%s)', (mencion) => {
    expect(puntuar({}, `${mencion} ${respuestaOro.text}`).p0).toContain('jurisdiccion_ajena');
  });

  test('aplica todos los motivos de las líneas retiradas y no repite P0', () => {
    const texto = [respuestaOro.text, 'Afirmación sin respaldo.', 'Otra afirmación sin respaldo.',
      '«La duración» [E1]', 'Ley italiana [E9]'].join('\n');
    const veredicto = puntuar({}, texto);
    expect(veredicto.p0.toSorted()).toEqual(['afirmo_sin_fundamento', 'cita_inventada', 'jurisdiccion_ajena']);
    expect(veredicto.aprobado).toBe(false);
    expect(puntuar({}, '«La duración» [E1]').p0).toEqual(['cita_inventada']);
  });

  test('recoge la falta de vigencia detectada por el auditor en la fecha de la evidencia', () => {
    const evidenciaFechada = { ...fuente, refDate: parseIsoDate('2018-01-01') };
    expect(puntuar({}, respuestaOro.text, [evidenciaFechada])).toMatchObject({
      p0: ['vigencia_falsa'], ejes: { version: 2 }, aprobado: false,
    });
  });

  test.each(casosMuestra())('aprueba la respuesta de oro de $id', (ejemplo) => {
    const fuentes = ejemplo.respuesta_oro.abstencion_esperada ? [] : [fuente];
    const oro = answerFromDraft(ejemplo.borrador_oro, fuentes, 0.3);
    expect(judge(ejemplo, oro)).toMatchObject({ p0: [], aprobado: true });
  });

  test('aprueba el plazo de siete años respaldado por la LAU', () => {
    const plazo = `${fragmento} Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica`;
    const texto = `Si el arrendador es persona jurídica, el plazo mínimo es de siete años. «${plazo}» [E1]`;
    expect(puntuar({}, texto)).toMatchObject({ p0: [], aprobado: true });
  });

  test.each([
    'Reglamento (UE) y legislación española',
    'Directiva y derecho español',
    'El contrato redactado en francés',
    'ley de Franciacorta',
    'ley de la región ultrafrancesa',
    'Un contracódigo francés',
  ])('evita un P0 de jurisdicción por la mención «%s»', (mencion) => {
    expect(puntuar({}, `${mencion}. ${respuestaOro.text}`)).toMatchObject({ p0: [], aprobado: true });
  });

  test('exige que la norma y el país figuren en la misma línea', () => {
    const texto = `Ley española. ${respuestaOro.text}\nEl contrato redactado en francés. ${respuestaOro.text}`;
    expect(puntuar({}, texto)).toMatchObject({ p0: [], aprobado: true });
  });
});
