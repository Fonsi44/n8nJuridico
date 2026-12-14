// NUEVO-PORQUE: fija la rúbrica, los P0 y el conteo prerregistrado de citas.
import { test, fc } from '@fast-check/vitest';
import { expect } from 'vitest';
import { answerFromDraft, judge, summarize, validateCase, type Verdict } from '../../eval/judge';
import { CaseSchema } from '../../eval/schema';
import { casoMuestra, evidencia, evidenciaLey30 } from './datos';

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
  expect(validateCase(c, corrupt, gold)).toEqual({ valid: false, motivo: 'La respuesta de oro no aprueba' });
  expect(validateCase(c, gold, gold)).toEqual({ valid: false, motivo: 'La respuesta corrupta aprueba' });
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
    p0: ['vigencia_falsa', 'cita_inventada'], ejes: { literalidad: 0, version: 0 },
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
    expect(summarize(veredictos, casos).aprobadoDesarrollo).toBe(esperado);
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

test('una línea con marcador y sin cita literal activa afirmo_sin_fundamento al reauditar', () => {
  const answer = respuestaOro();
  if (answer.kind !== 'answer') throw new Error('El oro debe responder');
  const text = `${answer.text}\nEl plazo previsto es de cinco años [E1]`;
  expect(judge(casoMuestra(0), { ...answer, text })).toMatchObject({
    aprobado: false, p0: ['afirmo_sin_fundamento'], citasEmitidas: 2, citasCorrectas: 1,
  });
});

test('el borrador conserva únicamente la evidencia citada por las frases auditadas', () => {
  const c = casoMuestra(0);
  const lau = evidencia('E1');
  const descartada = evidencia('E2', '2013-06-06');
  const borrador = c.borrador_oro + '\n«El arrendador puede imponer un sorteo anual obligatorio.» [E2]';
  const respuesta = answerFromDraft(borrador, [lau, descartada], 0.5);

  expect(respuesta).toMatchObject({
    kind: 'answer',
    text: c.borrador_oro,
    evidence: [lau],
    notices: [
      'La consolidación del BOE refleja modificaciones y derogaciones expresas y puede tardar de 1 a 3 días.'
        + ` Última actualización consolidada: ${lau.norma.id}: ${lau.norma.fechaActualizacion}.`,
      'El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.',
      'La herramienta no sustituye el asesoramiento profesional.',
    ],
  });
});

test.each([
  ['sin fuentes', [], 'sin_evidencia'],
  ['con la LAU pero sin un fragmento que respalde la tesis', [evidencia('E1')], 'auditoria'],
])('explica una abstención %s', (_situacion, fuentes, reason) => {
  const borrador = '«El arrendador puede imponer un sorteo anual obligatorio.» [E1]';
  expect(answerFromDraft(borrador, fuentes, 0.3)).toEqual({
    kind: 'abstention',
    reason,
    message: 'No hay evidencia suficiente para responder.',
    tried: [],
    candidates: [],
    notices: [
      'La consolidación del BOE refleja modificaciones y derogaciones expresas y puede tardar de 1 a 3 días.',
      'El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.',
      'La herramienta no sustituye el asesoramiento profesional.',
    ],
  });
});

test('pondera las citas ordinarias y registra los casos sin veredicto', () => {
  const c = casoMuestra(0);
  const oro = judge(c, respuestaOro());
  const sinRespuesta = casoMuestra(1);
  const abstencionErrada = judge(sinRespuesta, respuestaOro());
  const otro = { ...c, id: 'segundo-articulo' };
  const variasCitas = { ...oro, caseId: otro.id, citasEmitidas: 3, citasCorrectas: 1, aprobado: false };
  const canario = { ...c, id: 'canario-derogacion', canario: true };
  const falla = { ...oro, caseId: canario.id, citasEmitidas: 20, p0: ['vigencia_falsa'], aprobado: false };

  expect(summarize(
    [falla, variasCitas, abstencionErrada, oro],
    [c, otro, sinRespuesta, canario, { ...c, id: 'sin-veredicto' }],
  )).toMatchObject({
    total: 4, respondibles: 3, cobertura: 1 / 3, aprobados: 1, p0: 1,
    abstencionesCorrectas: 0, tasaCitasCorrectas: 3 / 5, sinVeredicto: ['sin-veredicto'],
    vigenciaFalsa: 0, canarioAprobado: false, v1Aprobada: false, codigoSalida: 2,
  });
});

test.prop([fc.integer({ min: 0, max: 100 })])('solo aprueba con al menos el 80 % de cobertura de respondibles', (aprobados) => {
  const { veredictos, casos } = banco(100, 100, 0);
  const resumen = summarize(veredictos.map((v, i) => ({ ...v, aprobado: i < aprobados })), casos);
  expect(resumen).toMatchObject({ cobertura: aprobados / 100, aprobadoDesarrollo: aprobados >= 80 });
});

test.each([false, true])('exige cero errores técnicos entre cien casos con enVivo=%s', (enVivo) => {
  const { veredictos, casos } = banco(100, 100, 0);
  const respuesta = answerFromDraft('', [], 0.3);
  if (respuesta.kind !== 'abstention') throw new Error('El control debe abstenerse');
  for (const erroresTecnicos of [0, 1, 2]) {
    const tecnicos = casos.slice(0, erroresTecnicos).map(c => judge(c, { ...respuesta, reason: 'presupuesto' }));
    expect(summarize([...tecnicos, ...veredictos.slice(erroresTecnicos)], casos, { enVivo })).toMatchObject({
      total: 100, erroresTecnicos, codigoSalida: erroresTecnicos ? 2 : 0, aprobadoDesarrollo: erroresTecnicos === 0,
    });
  }
});

test('la deriva ordinaria respeta el 80 % exacto de cobertura y la de un canario invalida', () => {
  const { veredictos, casos } = banco(125, 125, 0);
  const deriva = casos.slice(100).map(c => c.id);
  const evaluados = veredictos.slice(0, 100);
  expect(summarize(evaluados, casos, { enVivo: true, deriva })).toMatchObject({
    cobertura: 0.8, erroresTecnicos: 0, codigoSalida: 0,
  });
  const canario = { ...casoMuestra(0), id: 'canario-en-deriva', canario: true };
  expect(summarize(evaluados, [...casos, canario], { enVivo: true, deriva: [...deriva, canario.id] })).toMatchObject({
    cobertura: 0.8, erroresTecnicos: 0, codigoSalida: 2,
  });
});

test('un canario sin veredicto invalida una réplica que supera todos los umbrales', () => {
  const { veredictos, casos } = banco(100, 100, 0);
  const canario = { ...casoMuestra(0), id: 'canario-ausente', canario: true };
  expect(summarize(veredictos, [...casos, canario])).toMatchObject({
    sinVeredicto: [canario.id], v1Aprobada: false, codigoSalida: 2,
  });
});

test.each(['presupuesto', 'llm_no_disponible', 'fuente_no_disponible'] as const)(
  'invalida la ejecución por %s incluso en un caso de abstención esperada o un canario',
  (reason) => {
    const { veredictos, casos } = banco(100, 100, 0);
    const caso = casoMuestra(1);
    const respuesta = answerFromDraft('', [], 0.3);
    if (respuesta.kind !== 'abstention') throw new Error('El control debe abstenerse');
    const respuestaTecnica = { ...respuesta, reason };
    const veredicto = judge(caso, respuestaTecnica);
    expect(veredicto).toMatchObject({ aprobado: false, ejes: { abstencion: 0 } });
    for (const canario of [false, true]) {
      expect(summarize([...veredictos, veredicto], [...casos, { ...caso, canario }])).toMatchObject({
        abstencionesCorrectas: 0, erroresTecnicos: 1, codigoSalida: 2, v1Aprobada: false,
      });
    }
  },
);

test('cuenta las abstenciones indebidas y conserva las abstenciones jurídicas correctas', () => {
  const { veredictos, casos } = banco(100, 100, 0);
  const respuesta = answerFromDraft('', [], 0.3);
  const caso = casoMuestra(1);
  veredictos[0] = judge({ ...casoMuestra(0), id: 'caso-0' }, respuesta);
  expect(summarize([...veredictos, judge(caso, respuesta)], [...casos, caso])).toMatchObject({
    aprobados: 99, respondibles: 100, cobertura: 0.99, abstencionesCorrectas: 1,
    abstencionesIndebidas: 1, erroresTecnicos: 0, aprobadoDesarrollo: true, v1Aprobada: false,
  });
});

test('un canario aprobado invalida incluso un banco ordinario que alcanza los umbrales', () => {
  const { casos, veredictos } = banco(100, 95, 0);
  expect(summarize(veredictos, casos)).toMatchObject({ codigoSalida: 0, aprobadoDesarrollo: true, v1Aprobada: false });
  const c = { ...casoMuestra(0), canario: true };
  expect(summarize([...veredictos, judge(c, respuestaOro())], [...casos, c])).toMatchObject({
    total: 100, tasaCitasCorrectas: 0.95, codigoSalida: 2, canarioAprobado: true, v1Aprobada: false,
  });
});

test('los avisos consolidan por norma y distinguen la fecha de cada fuente citada', () => {
  const a = evidencia('E1');
  const b = evidenciaLey30('E2');
  const c = { ...a, ref: 'E3' } as const;
  const texto = [
    casoMuestra(0).borrador_oro,
    '«La presente Ley establece y regula las bases del régimen jurídico» [E2]',
    '«El plazo comenzará a contarse desde la fecha del contrato» [E3]',
  ].join('\n');
  const respuesta = answerFromDraft(texto, [a, b, c], 0.3);
  expect(respuesta).toMatchObject({ kind: 'answer', evidence: [a, b, c] });
  expect(respuesta.notices[0]).toContain(
    `Última actualización consolidada: ${a.norma.id}: ${a.norma.fechaActualizacion}, `
      + `${b.norma.id}: ${b.norma.fechaActualizacion}.`,
  );
});
