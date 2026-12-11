import { expect, test } from 'vitest';
import { auditDraft } from '../../src/core/audit';
import { parseIsoDate, type BlockVersion, type Evidence, type NormaMeta } from '../../src/domain/types';

const lau: NormaMeta = {
  source: 'boe',
  id: 'BOE-A-1994-26003',
  titulo: 'Ley 29/1994, de 24 de noviembre, de Arrendamientos Urbanos.',
  rango: 'Ley',
  ambito: 'Estatal',
  fechaVigencia: parseIsoDate('1995-01-01'),
  vigenciaAgotada: false,
  fechaDerogacion: null,
  anulada: false,
  fechaActualizacion: '2026-10-07',
  url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9',
  urlEli: null,
};

const version: BlockVersion = {
  idNorma: lau.id,
  fechaPublicacion: parseIsoDate('2026-10-07'),
  fechaVigencia: parseIsoDate('2026-10-08'),
  text: 'Artículo 9. Plazo mínimo. 1. La duración del arrendamiento será libremente pactada por las partes. Si esta fuera inferior a cinco años, o inferior a siete años si el arrendador fuese persona jurídica, llegado el día del vencimiento del contrato, este se prorrogará obligatoriamente por plazos anuales hasta que el arrendamiento alcance una duración mínima de cinco años, o de siete años si el arrendador fuese persona jurídica, salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo a la fecha de terminación del contrato o de cualquiera de las prórrogas, su voluntad de no renovarlo.',
};

const e1: Evidence = {
  ref: 'E1',
  norma: lau,
  block: { source: 'boe', normaId: lau.id, blockId: 'a9', titulo: 'Artículo 9. Plazo mínimo.', versions: [version] },
  version,
  refDate: parseIsoDate('2026-12-11'),
};

// E2 contiene texto sintético para comprobar el alcance de las referencias.
const textoE2 = 'La comunicación se podrá presentar durante los diez días del plazo.';
const versionE2 = { ...version, text: textoE2 };
const e2: Evidence = {
  ...e1,
  ref: 'E2',
  block: { ...e1.block, blockId: 'prueba', titulo: 'Bloque de prueba', versions: [versionE2] },
  version: versionE2,
};
const e1Anterior = { ...e1, refDate: parseIsoDate('2025-01-01') };
const opciones = { failedRatioThreshold: 0.3 };
const pacto = 'La duración del arrendamiento será libremente pactada por las partes.';
const lineaPacto = `«${pacto}» [E1]`;
const frasePlazo = 'El plazo previsto es de cinco años';
const lineaPlazo = `${frasePlazo} «Si esta fuera inferior a cinco años» [E1]`;
const citaAviso = '«con treinta días de antelación como mínimo»';
const citaFalsa = '«La inscripción debe efectuarse ante la oficina correspondiente»';

test.each([
  ['una cita para dos fuentes', `${lineaPacto} [E2]`, 'cita_no_literal'],
  ['marcas antes de sus citas', `[E1] [E2] «${pacto}» y «${textoE2}»`, 'sin_cita'],
  ['grupos con citas cruzadas', `«${pacto}» [E2] y «${textoE2}» [E1]`, 'cita_no_literal'],
  ['la segunda marca sin cita', `${lineaPacto} y también [E2]`, 'sin_cita'],
  ['una marca dentro de otro literal', `«${pacto}» «El arrendatario adquiere la propiedad automáticamente [E1]»`, 'sin_cita'],
  ['una marca que corta una cita seguida de otro grupo válido', `«${pacto}» «El inmueble pasa [E1] al inquilino» «${textoE2}» [E2]`, 'sin_cita'],
])('P1-4 rechaza %s', (_caso, borrador, reason) => {
  expect(auditDraft(borrador, [e1, e2], opciones).sentences[0]).toMatchObject({ kind: 'removed', reason });
});

test.each([
  { fechaPublicacion: parseIsoDate('2026-10-06') },
  { idNorma: 'BOE-A-1994-26002' },
  { text: `Artículo 8. ${pacto}` },
])('P2-2 rechaza la versión desplazada en el empate por %j', (diferencia) => {
  const desplazada = { ...version, ...diferencia };
  const evidence = { ...e1, version: desplazada, block: { ...e1.block, versions: [desplazada, version] } };
  expect(auditDraft(lineaPacto, [evidence], opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'no_vigente' });
  expect(auditDraft(lineaPacto, [{ ...evidence, version: { ...version } }], opciones).sentences[0]?.kind).toBe('ok');
});

test('P2-2 rechaza un bloque cuyo identificador pertenece a otra norma', () => {
  const evidence = { ...e1, block: { ...e1.block, normaId: 'BOE-A-2015-10565' } };
  expect(auditDraft(lineaPacto, [evidence], opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'ref_inexistente' });
});

test('admite dos líneas con citas literales y conserva su texto original en orden', () => {
  const lineaAviso = '"con treinta días de antelación como mínimo" [E1]';
  expect(auditDraft(`  ${lineaPacto}\r\n\t \n  ${lineaAviso}  `, [e1], opciones)).toEqual({
    sentences: [
      { kind: 'ok', text: lineaPacto, refs: ['E1'] },
      { kind: 'ok', text: lineaAviso, refs: ['E1'] },
    ],
    failedRatio: 0,
    abstain: false,
    finalText: `${lineaPacto}\n${lineaAviso}`,
  });
});

test.each([`${frasePlazo} [E1]`, `${frasePlazo} «» [E1]`])('quita la línea sin cita %s', (text) => {
  expect(auditDraft(`${lineaPlazo}\n${text}`, [e1], { failedRatioThreshold: 0.5 })).toEqual({
    sentences: [{ kind: 'ok', text: lineaPlazo, refs: ['E1'] }, { kind: 'removed', text, reason: 'sin_cita' }],
    failedRatio: 0.5,
    abstain: false,
    finalText: lineaPlazo,
  });
});

test('comprueba art. 9 y el punto interno de una cita como una sola línea', () => {
  const text = 'Según el art. 9 de la LAU, la duración es libre «…por las partes. Si esta fuera inferior a cinco años…» [E1]';
  expect(auditDraft(text, [e1], opciones).sentences).toEqual([{ kind: 'ok', text, refs: ['E1'] }]);
});

test('busca todas las citas y cifras entre las referencias de la línea y las devuelve sin repetir en orden', () => {
  const text = `«${textoE2}» y «${pacto}» [E1][E2][E1]`;
  expect(auditDraft(text, [e2, e1], opciones).sentences).toEqual([
    { kind: 'ok', text, refs: ['E1', 'E2'] },
  ]);
});

test('quita una línea sin respaldo de cinco y mantiene las válidas en orden', () => {
  const ok = [lineaPacto, lineaPlazo, `El preaviso es de treinta días ${citaAviso} [E1]`,
    'El arrendador puede ser persona jurídica «si el arrendador fuese persona jurídica» [E1]'];
  const borrador = [...ok.slice(0, 2), 'Afirmación sin referencia', ...ok.slice(2)].join('\n');
  const resultado = auditDraft(borrador, [e1], opciones);
  expect(resultado.sentences.map(({ kind }) => kind)).toEqual(['ok', 'ok', 'removed', 'ok', 'ok']);
  expect(resultado.failedRatio).toBe(0.2);
  expect(resultado.abstain).toBe(false);
  expect(resultado.finalText).toBe(ok.join('\n'));
});

test('se abstiene cuando fallan dos de cuatro líneas y deja constancia de sus veredictos', () => {
  const resultado = auditDraft([lineaPacto, 'Sin marcador', 'Referencia [E7]', lineaPlazo].join('\n'), [e1], opciones);
  expect(resultado.sentences.map(({ kind }) => kind)).toEqual(['ok', 'removed', 'removed', 'ok']);
  expect(resultado.failedRatio).toBe(0.5);
  expect(resultado.abstain).toBe(true);
  expect(resultado.finalText).toBe('');
});

test('conserva la respuesta cuando la proporción iguala el umbral', () => {
  const resultado = auditDraft(`${lineaPlazo}\nSin marcador`, [e1], { failedRatioThreshold: 0.5 });
  expect(resultado).toMatchObject({ failedRatio: 0.5, abstain: false, finalText: lineaPlazo });
});

test('se abstiene sin líneas aprobadas aunque el umbral permita todos los fallos', () => {
  const resultado = auditDraft('Primera línea\nSegunda línea', [e1], { failedRatioThreshold: 1 });
  expect(resultado).toMatchObject({ failedRatio: 1, abstain: true, finalText: '' });
});

test.each(['', '  \r\n\t\n'])('se abstiene con proporción cero si el borrador es %j', (borrador) => {
  expect(auditDraft(borrador, [e1], opciones)).toEqual({
    sentences: [], failedRatio: 0, abstain: true, finalText: '',
  });
});

test.each([
  { text: 'El plazo es de diez años', evidence: [e1], reason: 'sin_marcador' },
  { text: 'Marcador incompleto [E]', evidence: [e1], reason: 'sin_marcador' },
  { text: `${citaFalsa} [E7]`, evidence: [e1], reason: 'ref_inexistente' },
  { text: `${citaFalsa} [E1][E7]`, evidence: [e1Anterior], reason: 'ref_inexistente' },
  { text: `${citaFalsa} [E2][E1]`, evidence: [e2, e1Anterior], reason: 'no_vigente' },
  { text: `${frasePlazo} [E1]`, evidence: [e1Anterior], reason: 'no_vigente' },
  { text: 'El plazo mínimo es de diez años [E1]', evidence: [e1], reason: 'sin_cita' },
  { text: `${citaFalsa} y diez años [E1]`, evidence: [e1], reason: 'cita_no_literal' },
  { text: 'El plazo es «cinco años» [E1]', evidence: [e1], reason: 'cita_corta' },
  { text: `${lineaPacto} ${citaFalsa}`, evidence: [e1], reason: 'cita_no_literal' },
  { text: `«${textoE2}» [E1]`, evidence: [e1, e2], reason: 'cita_no_literal' },
  { text: `Se exige un aviso de 31 días ${citaAviso} [E1]`, evidence: [e1], reason: 'cifra_sin_respaldo' },
])('rechaza $text por $reason', ({ text, evidence, reason }) => {
  expect(auditDraft(text, evidence, opciones).sentences).toEqual([{ kind: 'removed', text, reason }]);
});

test('rechaza la versión citada cuando hay otra posterior vigente en la fecha de referencia', () => {
  const posterior = { ...version, fechaVigencia: parseIsoDate('2026-11-01'), text: 'Nueva redacción.' };
  const superada = { ...e1, block: { ...e1.block, versions: [version, posterior] } };
  expect(auditDraft(lineaPacto, [superada], opciones).sentences).toEqual([
    { kind: 'removed', text: lineaPacto, reason: 'no_vigente' },
  ]);
});

test('admite cifras con mayúsculas y espacios consecutivos, incluso si la fuente usa mayúsculas', () => {
  const versionMayusculas = { ...versionE2, text: textoE2.replace('diez días', '10 DÍAS') };
  const evidencia = { ...e2, version: versionMayusculas, block: { ...e2.block, versions: [versionMayusculas] } };
  const text = `El plazo es de 10  días «${pacto}» y «${versionMayusculas.text}» [E1][E2]`;
  expect(auditDraft(text, [e1, evidencia], opciones).sentences).toEqual([
    { kind: 'ok', text, refs: ['E1', 'E2'] },
  ]);
});

test('resuelve un marcador de más de una cifra como referencia completa', () => {
  const evidencia: Evidence = { ...e2, ref: 'E12' };
  const text = `«${textoE2}» [E12]`;
  expect(auditDraft(text, [e1, evidencia], opciones).sentences).toEqual([
    { kind: 'ok', text, refs: ['E12'] },
  ]);
});

test('comprueba todos los dígitos de la cifra citada', () => {
  const versionNumerica = { ...versionE2, text: textoE2.replace('diez días', '11 días') };
  const evidencia = { ...e2, version: versionNumerica, block: { ...e2.block, versions: [versionNumerica] } };
  const text = `El plazo es de 21 días «${versionNumerica.text}» [E2]`;
  expect(auditDraft(text, [evidencia], opciones).sentences).toEqual([
    { kind: 'removed', text, reason: 'cifra_sin_respaldo' },
  ]);
});

test('admite una versión con contenido a continuación del paréntesis de derogación', () => {
  const conContenido = { ...versionE2, text: `Artículo 9. (Derogado)${textoE2}` };
  const evidencia = { ...e2, version: conContenido, block: { ...e2.block, versions: [conContenido] } };
  const text = `«${textoE2}» [E2]`;
  expect(auditDraft(text, [evidencia], opciones).sentences).toEqual([
    { kind: 'ok', text, refs: ['E2'] },
  ]);
});

test('conserva la primera versión cuando coinciden las fechas de publicación y vigencia', () => {
  const empatada = { ...version, text: 'Artículo 9. (Derogado)' };
  const evidencia = { ...e1, block: { ...e1.block, versions: [version, empatada] } };
  expect(auditDraft(lineaPacto, [evidencia], opciones).sentences).toEqual([
    { kind: 'ok', text: lineaPacto, refs: ['E1'] },
  ]);
});

// Caso añadido por la auditoría: una cifra solo cuenta como palabra completa, en el borrador y en la fuente.
test('«30 días» no queda respaldada por «130 días» de la fuente', () => {
  const e3Version = { ...version, text: 'El plazo es de 130 días naturales desde la notificación.' };
  const e3: Evidence = { ...e1, ref: 'E3', block: { ...e1.block, blockId: 'e3', versions: [e3Version] }, version: e3Version };
  const text = `El plazo es de 30 días «${e3Version.text}» [E3]`;
  expect(auditDraft(text, [e3], opciones).sentences).toEqual([{ kind: 'removed', text, reason: 'cifra_sin_respaldo' }]);
  expect(auditDraft(`«${e3Version.text}» [E3]`, [e3], opciones).sentences[0]?.kind).toBe('ok');
});

test('una palabra que contiene un número («ninguno») no cuenta como cifra', () => {
  const text = `No hay ninguno años de carencia en el pacto «${pacto}» [E1]`;
  expect(auditDraft(text, [e1], opciones).sentences[0]?.kind).toBe('ok');
});

test('la cifra de la fuente también debe terminar en palabra completa', () => {
  const e4Version = { ...version, text: 'Se fija un plazo de 30 díasnaturales.' };
  const e4: Evidence = { ...e1, ref: 'E4', block: { ...e1.block, blockId: 'e4', versions: [e4Version] }, version: e4Version };
  const text = `El plazo es de 30 días «${e4Version.text}» [E4]`;
  expect(auditDraft(text, [e4], opciones).sentences).toEqual([{ kind: 'removed', text, reason: 'cifra_sin_respaldo' }]);
});

function evidenciaConTexto(text: string, base = e1): Evidence {
  const version = { ...base.version, text };
  return { ...base, block: { ...base.block, versions: [version] }, version };
}

test('A01 P1-1 · la excepción para cuantías de 3.000 euros no respalda 5.000 euros', () => {
  const cita = 'con excepción de las sentencias dictadas en los juicios verbales por razón de la cuantía cuando ésta no supere los 3.000 euros.';
  const text = `La excepción alcanza a los juicios verbales por cuantía de hasta 5.000 euros. «${cita}» [E1]`;
  const evidence = [evidenciaConTexto(cita)];
  expect(auditDraft(text, evidence, opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
  expect(auditDraft(text.replace('5.000', '3.000'), evidence, opciones).sentences[0]?.kind).toBe('ok');
});

test('A01 P1-1 · el 20 por ciento de otro párrafo no respalda la reducción citada del 25 por ciento', () => {
  const cita = 'El importe de los recargos a que se refiere el apartado 2 anterior se reducirá en el 25 por ciento siempre que se realice el ingreso total del importe restante del recargo en el plazo del apartado 2 del artículo 62 de esta Ley';
  const parrafo = 'El recargo será del 20 por ciento y excluirá las sanciones que hubieran podido exigirse.';
  const text = `El contribuyente que reunía los requisitos obtenía una reducción del 20 por ciento del recargo. «${cita}» [E1]`;
  const evidence = [evidenciaConTexto(`${parrafo}\n\n${cita}`)];
  expect(auditDraft(text, evidence, opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
  expect(auditDraft(text.replace('20 por ciento', '25 por ciento'), evidence, opciones).sentences[0]?.kind).toBe('ok');
});

test('cada grupo de marcadores debe respaldar sus propias cifras aunque otro cite la cifra', () => {
  const cita = 'El primer plazo dura 25 días desde la notificación.';
  const otra = 'El segundo plazo dura 20 días desde la notificación.';
  const text = `El primer plazo dura 20 días «${cita}» [E1] y el segundo dura 20 días «${otra}» [E2]`;
  const evidence = [evidenciaConTexto(cita), evidenciaConTexto(otra, e2)];
  expect(auditDraft(text, evidence, opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
  expect(auditDraft(text.replace('20 días', '25 días'), evidence, opciones).sentences[0]?.kind).toBe('ok');
});

test.each([
  ['130 días', '30 días'],
  ['3.000,50 euros', '50 euros'],
] as const)('una cita recortada de %s a %s no respalda el sufijo', (cantidad, sufijo) => {
  const fragmento = `${sufijo} en el procedimiento descrito a continuación.`;
  const cita = `En este caso se aplican ${cantidad} en el procedimiento descrito a continuación.`;
  const text = `Se aplica ${sufijo} «${fragmento}» [E1]`;
  const evidence = [evidenciaConTexto(cita)];
  expect(auditDraft(text, evidence, opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
  expect(auditDraft(`Se aplica ${cantidad} «${cita}» [E1]`, evidence, opciones).sentences[0]?.kind).toBe('ok');
});

test.each([
  ['3000 euros', '3.000 euros', 'ok'],
  ['3\u202f000,50 euros', '3000,500 euros', 'ok'],
  ['3000.50 euros', '3.000,50 euros', 'ok'],
  ['3,000.50 euros', '3.000,50 euros', 'ok'],
  ['3.000.000,25 euros', '3000000,25 euros', 'ok'],
  ['3,000,000.25 euros', '3000000,25 euros', 'ok'],
  ['5000.50 euros', '3000.50 euros', 'removed'],
  ['50 euros', '3000,50 euros', 'removed'],
  ['1,234 euros', '1.234 euros', 'removed'],
  ['0,125 euros', '0.125 euros', 'ok'],
  ['0100,101 euros', '100,1010 euros', 'ok'],
  ['100,101 euros', '10,101 euros', 'removed'],
  ['100,101 euros', '100,11 euros', 'removed'],
  ['125 euros', '0.125 euros', 'removed'],
  ['.50 euros', '50 euros', 'removed'],
  ['.50 euros', '0,50 euros', 'ok'],
  ['—30 días—', '30 días', 'ok'],
  ['−30 días', '—30 días—', 'removed'],
  ['25%', '25 por ciento', 'ok'],
  ['25 por ciento', '25 %', 'ok'],
  ['20%', '25 por ciento', 'removed'],
  ['+0025,00%', '25 por ciento', 'ok'],
  ['−0,00%', '0 por ciento', 'ok'],
  ['25%', '−25 por ciento', 'removed'],
  ['−25%', '−26 por ciento', 'removed'],
  ['25 días', '25 meses', 'removed'],
  ['veinte años', '25 años', 'removed'],
  ['veinte DÍAS', '20 días', 'ok'],
  ['9 meses', 'nueve meses', 'ok'],
  ['quince por ciento', '15%', 'ok'],
  ['doce euros', 'doce euros', 'ok'],
  ['treinta días', 'veinte días', 'removed'],
  ['2 días', 'treinta y dos días', 'removed'],
  ['5 euros', 'mil cinco euros', 'removed'],
] as const)('compara la cifra completa con su unidad: %s frente a %s → %s', (afirmada, citada, kind) => {
  const cita = `En este supuesto, el valor aplicable es de ${citada}.`;
  const text = `Se aplica ${afirmada} «${cita}» [E1]`;
  const veredicto = auditDraft(text, [evidenciaConTexto(cita)], opciones).sentences[0];
  expect(veredicto).toMatchObject(kind === 'ok' ? { kind } : { kind, reason: 'cifra_sin_respaldo' });
});

test.each([
  ['uno', 1], ['dos', 2], ['tres', 3], ['cuatro', 4], ['cinco', 5],
  ['seis', 6], ['siete', 7], ['ocho', 8], ['nueve', 9], ['diez', 10],
  ['doce', 12], ['quince', 15], ['veinte', 20], ['treinta', 30],
] as const)('conserva el cardinal %s y lo coteja como %i por ciento', (cardinal, valor) => {
  const cita = `En este supuesto, el recargo aplicable es del ${valor} por ciento.`;
  const otra = cita.replace(`${valor} por ciento`, `${valor + 1} por ciento`);
  const afirmacion = `El recargo que corresponde es del ${cardinal} por ciento.`;
  expect(auditDraft(`${afirmacion} «${cita}» [E1]`, [evidenciaConTexto(cita)], opciones).sentences[0]?.kind).toBe('ok');
  expect(auditDraft(`${afirmacion} «${otra}» [E1]`, [evidenciaConTexto(otra)], opciones).sentences[0])
    .toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
});

test('requiere que los siete años consten en la cita aunque el artículo los recoja', () => {
  const afirmacion = 'Si el arrendador es persona jurídica, el plazo mínimo es de siete años.';
  const sinPlazo = `${afirmacion} ${lineaPacto}`;
  const conPlazo = `${afirmacion} «o inferior a siete años si el arrendador fuese persona jurídica» [E1]`;
  expect(auditDraft(sinPlazo, [e1], opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
  expect(auditDraft(conPlazo, [e1], opciones).sentences[0]?.kind).toBe('ok');
});

test('una palabra como sillón no convierte en compuesto el cardinal que sigue', () => {
  const text = `Se admite usar el sillón cinco días seguidos. ${lineaPacto}`;
  expect(auditDraft(text, [e1], opciones).sentences[0]).toMatchObject({ kind: 'removed', reason: 'cifra_sin_respaldo' });
});

test.each(['once meses', 'veintidós días', 'treinta y tres días', 'ciento dos días', 'un mes', 'una mensualidad', 'cien euros'])(
  'mantiene fuera de la clase histórica la expresión %s', (expresion) => {
    const text = `El mínimo es de ${expresion} ${lineaPacto}`;
    expect(auditDraft(text, [e1], opciones).sentences[0]?.kind).toBe('ok');
  },
);
