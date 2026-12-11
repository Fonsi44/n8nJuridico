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
  { text: `El plazo mínimo es de diez años «${pacto}» [E1]`, evidence: [e1], reason: 'cifra_sin_respaldo' },
  { text: `Se exige un aviso de 30 días ${citaAviso} [E1]`, evidence: [e1], reason: 'cifra_sin_respaldo' },
  { text: `Se habla de cinco años y diez días «${pacto}» [E1]`, evidence: [e1, e2], reason: 'cifra_sin_respaldo' },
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
  const versionMayusculas = { ...versionE2, text: textoE2.replace('diez días', 'DIEZ DÍAS') };
  const evidencia = { ...e2, version: versionMayusculas, block: { ...e2.block, versions: [versionMayusculas] } };
  const text = `El plazo es de Cinco  Años y diez días «${pacto}» y «${versionMayusculas.text}» [E1][E2]`;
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
