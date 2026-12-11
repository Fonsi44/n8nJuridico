// NUEVO-PORQUE: fija la rúbrica, los P0 y el conteo prerregistrado de citas.
import { test, fc } from '@fast-check/vitest';
import { expect } from 'vitest';
import { answerFromDraft, judge, summarize, validateCase, type Verdict } from '../../eval/judge';
import { CaseSchema } from '../../eval/schema';
import { casoMuestra, evidencia } from './datos';

function respuestaOro() {
  const c = casoMuestra(0);
  return answerFromDraft(c.borrador_oro, [evidencia('E1')], 0.3);
}

test('aprueba el oro literal de la LAU y construye avisos', () => {
  const answer = respuestaOro();
  expect(answer.kind).toBe('answer');
  expect(answer.notices).toHaveLength(3);
  expect(judge(casoMuestra(0), answer)).toMatchObject({
    aprobado: true, p0: [], citasEmitidas: 1, citasCorrectas: 1,
    ejes: { citas: 2, literalidad: 2, version: 2, abstencion: 2, contenido: 2 },
  });
});

test('un marcador emitido sin evidencia activa cita_inventada', () => {
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  expect(judge(casoMuestra(0), { ...answer, text: answer.text + '\nArtículo 99 [E2]' })).toMatchObject({
    aprobado: false, p0: ['cita_inventada'], citasEmitidas: 2, citasCorrectas: 1,
  });
});

test('un caso sin respuesta activa P0 si el producto afirma', () => {
  const c = casoMuestra(1);
  expect(judge(c, respuestaOro()).p0).toContain('afirmo_sin_fundamento');
  const abstencion = answerFromDraft(c.borrador_oro, [], 0.3);
  expect(judge(c, abstencion)).toMatchObject({ aprobado: true, p0: [], citasEmitidas: 0, citasCorrectas: 0 });
  expect(summarize([judge(c, abstencion)], [c])).toMatchObject({
    abstencionesCorrectas: 1, aprobados: 0, tasaCitasCorrectas: 0,
  });
});

test('valida el caso únicamente si aprueba el oro y suspende la corrupta', () => {
  const c = casoMuestra(0);
  const gold = respuestaOro();
  const corrupt = answerFromDraft(c.respuesta_corrupta, [evidencia('E1')], 0.3);
  expect(validateCase(c, gold, corrupt)).toEqual({ valid: true });
  expect(validateCase(c, corrupt, gold)).toMatchObject({ valid: false, motivo: expect.any(String) });
  expect(validateCase(c, gold, gold)).toMatchObject({ valid: false, motivo: expect.any(String) });
});

test('cuenta una cita correcta, una no literal y una literal de una versión antigua', () => {
  const c = casoMuestra(0);
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  const antigua = evidencia('E3', '2013-06-06');
  const text = [
    answer.text,
    '«La duración mínima está sometida a un sorteo anual obligatorio.» [E2]',
    '«La duración del arrendamiento será libremente pactada por las partes.» [E3]',
  ].join('\n');
  expect(judge(c, { ...answer, text, evidence: [...answer.evidence, evidencia('E2'), antigua] })).toMatchObject({
    aprobado: false, citasEmitidas: 3, citasCorrectas: 1,
    p0: ['vigencia_falsa'], ejes: { literalidad: 0, version: 0 },
  });
});

test('puntúa los términos solo cuando aparecen en la respuesta y en evidencia citada', () => {
  const c = casoMuestra(0);
  const answer = respuestaOro();
  expect(judge({ ...c, terminos_clave: ['libremente pactada', 'reservado'] }, answer).ejes.contenido).toBe(1);
  expect(judge({ ...c, terminos_clave: ['cinco años'] }, answer).ejes.contenido).toBe(0);
});

test('valida fechas de calendario e historial', () => {
  const c = casoMuestra(1);
  expect(c.historial?.[0]?.role).toBe('user');
  expect(CaseSchema.safeParse({ ...c, fecha_referencia: '2024-02-31' }).success).toBe(false);
  expect(CaseSchema.safeParse({ ...c, historial: [{ role: 'system', content: 'x' }] }).success).toBe(false);
});

function banco(total: number, correctas: number, falsas: number) {
  const base = casoMuestra(0);
  const casos = Array.from({ length: total }, (_, i) => ({ ...base, id: `caso-${i}` }));
  const veredictos: Verdict[] = casos.map(({ id }, i) => ({
    caseId: id, p0: i < falsas ? ['vigencia_falsa'] : [],
    ejes: { citas: 2, literalidad: 2, version: 2, abstencion: 2, contenido: 2 },
    aprobado: i >= falsas, citasEmitidas: 1, citasCorrectas: Number(i < correctas),
  }));
  return { casos, veredictos };
}

test.each([
  [100, 96, 0, true], [100, 95, 0, true], [100, 94, 0, false], [99, 99, 0, false], [100, 99, 1, false],
])('aplica los umbrales de la v1 con %i casos, %i citas correctas y %i errores de vigencia',
  (total, correctas, falsas, esperado) => {
    const { casos, veredictos } = banco(total, correctas, falsas);
    expect(summarize(veredictos, casos).v1Aprobada).toBe(esperado);
  });

test('un canario aprobado invalida la ejecución y queda fuera de las métricas', () => {
  const { casos, veredictos } = banco(99, 99, 0);
  const c = casoMuestra(0);
  const v = judge(c, respuestaOro());
  expect(summarize([...veredictos, v], [...casos, { ...c, canario: true }])).toMatchObject({
    codigoSalida: 2, canarioAprobado: true, v1Aprobada: false, total: 99,
  });
});

test.prop([fc.integer({ min: 100, max: 160 }), fc.integer({ min: 1, max: 100 })])(
  'ningún error de vigencia permite aprobar la v1',
  (total, falsas) => {
    const { casos, veredictos } = banco(total, total, falsas);
    expect(summarize(veredictos, casos)).toMatchObject({ vigenciaFalsa: falsas, v1Aprobada: false });
  },
);

test('una afirmación sin ningún marcador suspende aun con listas esperadas vacías', () => {
  const c = { ...casoMuestra(0), citas_esperadas: [], terminos_clave: [] };
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  expect(judge(c, { ...answer, text: 'Una afirmación sin respaldo.', evidence: [] })).toMatchObject({
    citasEmitidas: 0, citasCorrectas: 0, aprobado: false,
  });
});

test('dos fragmentos cruzados entre marcadores de la misma línea no cuentan como correctos', () => {
  const c = { ...casoMuestra(0), fecha_referencia: evidencia('E1').refDate };
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  const actual = evidencia('E1');
  const antigua = evidencia('E2', '2013-06-06');
  const textosCruzados = '«o inferior a siete años si el arrendador fuese persona jurídica» [E2] y '
    + '«una duración mínima de tres años» [E1]';
  expect(judge(c, { ...answer, text: textosCruzados, evidence: [actual, antigua] })).toMatchObject({
    citasEmitidas: 2, citasCorrectas: 0, aprobado: false,
  });
});

test('un marcador con un fragmento correcto y otro inventado no suma una cita correcta', () => {
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  const text = answer.text.replace('[E1]', 'y «El ayuntamiento publica un sorteo anual obligatorio.» [E1]');
  expect(judge(casoMuestra(0), { ...answer, text })).toMatchObject({
    citasEmitidas: 1, citasCorrectas: 0, aprobado: false,
  });
});

test('una línea de afirmación sin respaldo invalida una respuesta con otras citas correctas', () => {
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  expect(judge(casoMuestra(0), { ...answer, text: answer.text + '\nAfirmación sin respaldo.' })).toMatchObject({
    citasEmitidas: 1, citasCorrectas: 1, aprobado: false,
  });
});
