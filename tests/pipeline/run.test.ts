// NUEVO-PORQUE: prueba el contrato del orquestador con textos oficiales guardados y sin red.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test as property } from '@fast-check/vitest';
import fc from 'fast-check';
import { assert, expect, expectTypeOf, test, vi } from 'vitest';
import { createFixtureConnector } from '../../eval/fixtures';
import { withCache } from '../../src/cache/cached-connector';
import { createMemoryCacheRepo } from '../../src/cache/repo';
import * as vigencia from '../../src/core/vigencia';
import { resolveVigencia } from '../../src/core/vigencia';
import { parseIsoDate, type IsoDate } from '../../src/domain/types';
import type { AnthropicClient } from '../../src/llm/anthropic';
import { createMemorySpendStore } from '../../src/llm/budget';

import { createFakeProvider } from '../../src/llm/fake';
import { BudgetExceededError, createProvider, LlmRefusalError, LlmUnavailableError } from '../../src/llm/provider';
import * as planificador from '../../src/pipeline/plan';
import { defaultPlan, PLAN_JSON_SCHEMA, type SearchPlan } from '../../src/pipeline/plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import * as contrato from '../../src/pipeline/contrato';
import type { EmitirEventoPipeline, EventoInstrumento, VersionPrevia } from '../../src/pipeline/contrato';
import { abrirRetiradas, createRunQuestion, relajaciones, runQuestion, type RunDeps, type Turno } from '../../src/pipeline/run';
import { hoyEnMadrid } from '../../src/server/deps';
import { parseBlock, parseFullText, parseIndex, parseMetadata, parseSearch } from '../../src/sources/boe/parse';
import { SourceUnavailableError, type SourceConnector } from '../../src/sources/types';

const fixture = (name: string) => readFileSync(new URL(`../fixtures/boe/${name}`, import.meta.url), 'utf8');
const lau = parseMetadata(JSON.parse(fixture('lau-metadatos.json')));
const ley30 = parseMetadata(JSON.parse(fixture('ley30-metadatos.json')));
const lauResults = parseSearch(JSON.parse(fixture('busqueda-lau.json'))).filter(({ id }) => id === lau.id);
const lauBlocks = parseFullText(lau.id, fixture('lau-texto.xml'));
const ley30Block = parseBlock(ley30.id, fixture('ley30-a1.xml'));
const lauIndex = parseIndex(fixture('lau-indice.xml'));
const today = parseIsoDate('2026-12-11');
const q = { question: '¿Cuál es el plazo mínimo de un alquiler de vivienda?', history: [] };
const plan: SearchPlan = {
  standaloneQuestion: q.question,
  ambito: 'civil',
  refDate: today,
  normasCandidatas: [],
  searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: ['plazo mínimo'] }],
  keyTerms: ['plazo mínimo', 'arrendamiento', 'vivienda'],
};
const draft = 'Según el art. 9 de la LAU, «por las partes. Si esta fuera inferior a cinco años» [E1]';
const notices = [
  'La consolidación del BOE solo refleja modificaciones y derogaciones expresas y tarda de 1 a 3 días en aplicar una modificación publicada. Cada cita muestra la fecha de su última actualización consolidada.',
  'El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.',
  'La herramienta no sustituye el asesoramiento profesional.',
];

function boe(): SourceConnector {
  return {
    source: 'boe',
    search: vi.fn(async () => lauResults),
    getMetadata: vi.fn(async id => id === lau.id ? lau : ley30),
    getFullText: vi.fn(async id => id === lau.id ? lauBlocks : [ley30Block]),
    getIndex: async id => id === lau.id ? lauIndex : [{ blockId: ley30Block.blockId, titulo: ley30Block.titulo }],
    getBlock: async (id, blockId) => {
      const blocks = id === lau.id ? lauBlocks : [ley30Block];
      const block = blocks.find(block => block.blockId === blockId);
      if (!block) throw new Error(`Fixture ausente para ${id}/${blockId}`);
      return block;
    },
  };
}

function setup(
  script = (system: string) => system === PLANNER_SYSTEM ? JSON.stringify(plan) : draft,
  connector = boe(),
) {
  const llm = createFakeProvider(({ system }) => script(system));
  const complete = vi.spyOn(llm, 'complete');
  const deps: RunDeps = { llm, connectors: [connector], today: () => today, failedRatioThreshold: 0.3, maxEvidence: 8 };
  const emit = vi.fn<EmitirEventoPipeline>();
  return { deps, emit, complete, connector };
}

test('el contrato solo exporta proyectarEvidencia como valor y reserva la versión completa para el instrumento', () => {
  expect(Object.keys(contrato)).toEqual(['proyectarEvidencia']);
  expectTypeOf<VersionPrevia>().toEqualTypeOf<{
    normaId: string; blockId: string; idNorma: string;
    fechaVigencia: IsoDate; fechaPublicacion: IsoDate; fechaReferencia: IsoDate;
    marcaFicha: string; huellaPasaje: string;
  }>();
  expectTypeOf<Extract<EventoInstrumento, { type: 'evidencia' }>>()
    .toEqualTypeOf<{ type: 'evidencia' } & VersionPrevia>();
  expectTypeOf<Extract<contrato.ProgressEvent, EventoInstrumento>>().toBeNever();
});

test('encuentra a9 por el texto y emite el progreso hasta la auditoría', { timeout: 35_000 }, async () => {
  const { deps, emit, complete, connector } = setup();
  const result = await createRunQuestion(deps)(q, emit);
  expect(result).toMatchObject({
    kind: 'answer',
    text: draft,
    evidence: [{ ref: 'E1', block: { blockId: 'a9' }, refDate: today }],
    audit: { abstain: false, finalText: draft },
    notices: [...notices, 'Texto consolidado del BOE actualizado a 20261113T084105Z'],
  });
  const events = emit.mock.calls.map(([event]) => event);
  const fetching = events.filter(event => event.type === 'fetching');
  expect(fetching).toContainEqual({ type: 'fetching', normaId: lau.id, blockId: 'a9' });
  expect(events).toEqual([
    { type: 'planning' },
    { type: 'searching', source: 'boe', terms: 'arrendamientos plazo mínimo' },
    { type: 'candidata', normaId: lau.id },
    ...fetching.flatMap(event => {
      const bloque = lauBlocks.find(b => b.blockId === event.blockId)!;
      const vigente = resolveVigencia(lau, bloque, today);
      if (vigente.kind !== 'vigente') throw new Error('Bloque inesperado');
      const { idNorma, fechaVigencia, fechaPublicacion, text } = vigente.version;
      const version: VersionPrevia = {
        normaId: lau.id, blockId: bloque.blockId, idNorma, fechaVigencia, fechaPublicacion,
        fechaReferencia: today, marcaFicha: lau.fechaActualizacion,
        huellaPasaje: createHash('sha256').update(text, 'utf8').digest('hex'),
      };
      return [event, { type: 'evidencia', ...version } satisfies EventoInstrumento];
    }),
    { type: 'drafting' },
    { type: 'auditing', sentences: 1 },
  ]);
  expect(connector.getMetadata).toHaveBeenCalledExactlyOnceWith(lau.id);
  expect(connector.getFullText).toHaveBeenCalledExactlyOnceWith(lau.id);
  expect(complete).toHaveBeenCalledTimes(2);
  expect(complete).toHaveBeenNthCalledWith(1, {
    system: PLANNER_SYSTEM,
    messages: [{ role: 'user', content: expect.stringContaining(`Hoy es ${today}`) }],
    effort: 'low',
    maxTokens: 2000,
    jsonSchema: PLAN_JSON_SCHEMA,
  });
  expect(complete).toHaveBeenNthCalledWith(2, {
    system: WRITER_SYSTEM,
    messages: [{ role: 'user', content: expect.stringContaining('[E1] Ley 29/1994') }],
    effort: 'medium',
    maxTokens: 4000,
  });
});

test('solo emite la versión incorporada a fecha, con sus bytes íntegros y hasta el tope', { timeout: 35_000 }, async () => {
  const { deps, emit, complete, connector } = setup();
  const fechaReferencia = parseIsoDate('2015-01-02');
  const question = '¿Qué disponían los artículos 1, 2, 9 y 10 el 2015-01-02?';
  const bloque = lauBlocks.find(b => b.blockId === 'a9')!;
  const version = bloque.versions.find(v => v.fechaVigencia === '2013-06-06')!;
  const text = '  Artículo 9.\nDuracio\u0301n del año 🗓\t ';
  connector.getFullText = async () => [
    { ...bloque, blockId: 'a1', titulo: 'Artículo 1', versions: [{ ...version, text: ' \t\n' }] },
    { ...bloque, blockId: 'a2', titulo: 'Artículo 2', versions: [{ ...version, fechaVigencia: today }] },
    { ...bloque, versions: [{ ...version, text }] },
    { ...bloque, blockId: 'a10', titulo: 'Artículo 10' },
  ];
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: question, refDate: fechaReferencia }))
    .mockResolvedValueOnce(JSON.stringify({ responde: false, refs: [], motivo: 'Prueba', fragmento: '' }));
  const final = await runQuestion({ question, history: [] }, { ...deps, maxEvidence: 1, verificador: true }, emit);
  expect(final).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia' });
  const eventos = emit.mock.calls.flat().filter(e => e.type === 'fetching' || e.type === 'evidencia');
  expect(eventos).toStrictEqual([
    ...['a1', 'a2', 'a9'].map(blockId => ({ type: 'fetching', normaId: lau.id, blockId })),
    {
      type: 'evidencia', normaId: lau.id, blockId: 'a9', idNorma: 'BOE-A-2013-5941',
      fechaVigencia: '2013-06-06', fechaPublicacion: '2013-06-05', fechaReferencia,
      marcaFicha: '20261113T084105Z', huellaPasaje: createHash('sha256').update(text, 'utf8').digest('hex'),
    },
  ]);
  expect(emit.mock.invocationCallOrder.at(-1)).toBeLessThan(complete.mock.invocationCallOrder[1]!);
});

test('solo envía al planificador los seis últimos mensajes, con el asistente recortado, y la pregunta actual', async () => {
  const { deps, emit, complete } = setup();
  const history: Turno[] = Array.from({ length: 8 }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'assistant',
    content: `${index}${'á'.repeat(1999)}resto privado`,
  }));
  await runQuestion({ ...q, history }, deps, emit);
  expect(complete.mock.calls[0]?.[0].messages).toEqual([
    ...history.slice(2).map(({ role, content }) => ({ role, content: role === 'user' ? content : content.slice(0, 2000) })),
    { role: 'user', content: expect.stringContaining(q.question) },
  ]);
  expect(complete.mock.calls[1]?.[0].messages[0]?.content).not.toContain('á'.repeat(50));
});

test('reintenta el plan una sola vez y después busca con el plan por defecto', async () => {
  const { deps, emit, complete, connector } = setup(system => system === PLANNER_SYSTEM ? 'basura' : draft);
  const result = await runQuestion(q, deps, emit);
  expect(result.kind).toBe('answer');
  const [backup] = defaultPlan(q.question, today).searches;
  expect(connector.search).toHaveBeenCalledExactlyOnceWith({
    tituloWords: backup?.tituloWords, textoPhrases: backup?.textoPhrases,
  }, 3);
  expect(complete).toHaveBeenCalledTimes(3);
  expect(complete.mock.calls[1]).toEqual(complete.mock.calls[0]);
});

test('usa un segundo plan válido tras el primer JSON incorrecto', async () => {
  const standaloneQuestion = '¿Qué dice el art. 9 de la LAU?';
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce('basura').mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion, keyTerms: [] }));
  const result = await runQuestion({ ...q, question: '¿Y qué dice ese artículo?' }, deps, emit);
  expect(result).toMatchObject({ kind: 'answer', evidence: [{ block: { blockId: 'a9' } }] });
  expect(complete.mock.calls[2]?.[0].messages[0]?.content).toContain(standaloneQuestion);
});

test('selecciona el art. 9 de la LAU por número aunque otros términos coincidan', async () => {
  const question = '¿Qué dice el art. 9 de la LAU?';
  const { deps, emit } = setup(system => system === PLANNER_SYSTEM
    ? JSON.stringify({ ...plan, standaloneQuestion: question, keyTerms: ['competencia'] })
    : draft);
  const result = await runQuestion({ ...q, question }, deps, emit);
  expect(result).toMatchObject({ kind: 'answer', evidence: [{ ref: 'E1', block: { blockId: 'a9' } }] });
  expect(emit.mock.calls.map(([event]) => event).filter(e => e.type === 'fetching'))
    .toEqual([{ type: 'fetching', normaId: lau.id, blockId: 'a9' }]);
});

test('mantiene el artículo pedido aunque el planificador cambie el número al reformular', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: '¿Qué dice el art. 10 de la LAU?' }));
  const result = await runQuestion({ ...q, question: '¿Qué dice el art. 9?' }, deps, emit);
  expect(result).toMatchObject({ kind: 'answer', evidence: [{ block: { blockId: 'a9' } }] });
});

test('P1-5 una fecha de la reformulación no cambia la fecha real de consulta', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({
    ...plan, refDate: '2021-01-01', standaloneQuestion: '¿Qué decía el artículo 9 el 1 de enero de 2021?',
  }));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'answer', evidence: [{ refDate: today }] });
});

const consultaA01 = {
  ...q, question: '¿Cuál es el mínimo del alquiler de vivienda el 1 de enero de 2014 según el artículo 9 de la LAU?',
};
const fechaA01 = parseIsoDate('2014-01-01');

test.each([
  ['¿Qué dice el artículo 1902 del Código Civil?', 'a1902'],
  ['multa de 3000 euros', 'a9'],
])('busca evidencia con la fecha de hoy para «%s»', async (question, blockId) => {
  const { deps, emit, complete, connector } = setup();
  if (blockId === 'a1902') {
    const bloque = lauBlocks.find(b => b.blockId === 'a9')!;
    connector.getFullText = async () => [{ ...bloque, blockId, titulo: 'Artículo 1902' }];
  }
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: question, refDate: today }));

  const result = await runQuestion({ question, history: [] }, deps, emit);

  expect(result).toMatchObject({ kind: 'answer', evidence: [{ block: { blockId }, refDate: today }] });
  expect(connector.search).toHaveBeenCalled();
});

test('A01 P1-2 con reloj real se abstiene si el plan devuelve hoy para una pregunta de 2014', async () => {
  const { deps, emit, complete, connector } = setup();
  const hoy = hoyEnMadrid();
  expect(hoy).not.toBe(fechaA01);
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: consultaA01.question, refDate: hoy }));

  expect(await runQuestion(consultaA01, { ...deps, today: hoyEnMadrid }, emit)).toMatchObject({
    kind: 'abstention', reason: 'fecha_por_precisar', message: expect.stringMatching(/precis.*fecha/i), tried: [],
  });
  expect(connector.search).not.toHaveBeenCalled();
  expect(complete).toHaveBeenCalledTimes(1);
});

test.each(['pregunta', 'historial'])('A02 P1 con reloj real rechaza hoy mencionado en %s junto a una fecha histórica', async (ubicacion) => {
  const { deps, emit, complete, connector } = setup();
  const hoy = hoyEnMadrid();
  expect(hoy).not.toBe(fechaA01);
  const consulta = ubicacion === 'pregunta'
    ? { ...consultaA01, question: `Hoy es ${hoy}. ${consultaA01.question}` }
    : { question: `Hoy es ${hoy}. ¿Y el mínimo del alquiler de vivienda?`,
      history: [{ role: 'user' as const, content: consultaA01.question }] };
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: consulta.question, refDate: hoy }));

  expect(await runQuestion(consulta, { ...deps, today: hoyEnMadrid }, emit)).toMatchObject({
    kind: 'abstention', reason: 'fecha_por_precisar', tried: [],
  });
  expect(connector.search).not.toHaveBeenCalled();
});

test.each([
  [`Hoy es ${hoyEnMadrid()}. ${consultaA01.question}`, [], fechaA01],
  ['Tras la reforma de 2013, ¿cuál era el plazo mínimo del alquiler el 1 de enero de 2014?', [], parseIsoDate('2013-01-01')],
  ['Tras la reforma de 2013, ¿cuál era el plazo mínimo del alquiler el 1 de enero de 2014?', [], fechaA01],
  ['¿Y el art. 9 en 2022?', [{ role: 'user', content: '¿Y en 2021?' }], parseIsoDate('2022-01-01')],
] satisfies [string, Turno[], typeof fechaA01][])('con reloj real pide precisar entre las fechas de %s con historial %j', async (question, history, refDate) => {
  const { deps, emit, complete, connector } = setup();
  expect(hoyEnMadrid()).not.toBe(fechaA01);
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: question, refDate }))
    .mockResolvedValueOnce('«por las partes. Si ésta fuera inferior a tres años» [E1]');

  expect(await runQuestion({ question, history }, { ...deps, today: hoyEnMadrid }, emit)).toMatchObject({
    kind: 'abstention', reason: 'fecha_por_precisar', tried: [],
  });
  expect(connector.search).not.toHaveBeenCalled();
  expect(complete).toHaveBeenCalledTimes(1);
});

test('con el reloj de evaluación pide precisar si el plan elige el año incidental', async () => {
  const { deps, emit, complete, connector } = setup();
  const question = 'Tras la reforma de 2013, ¿cuál era el plazo mínimo del alquiler el 1 de enero de 2014?';
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: question, refDate: '2013-01-01' }))
    .mockResolvedValueOnce('«por las partes. Si ésta fuera inferior a tres años» [E1]');

  expect(await runQuestion({ ...q, question }, { ...deps, today: () => fechaA01 }, emit)).toMatchObject({
    kind: 'abstention', reason: 'fecha_por_precisar', tried: [],
  });
  expect(connector.search).not.toHaveBeenCalled();
  expect(complete).toHaveBeenCalledTimes(1);
});

test('con reloj real recupera la versión histórica cuando solo se menciona una fecha', async () => {
  const { deps, emit, complete } = setup();
  const texto = '«por las partes. Si ésta fuera inferior a tres años» [E1]';
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: consultaA01.question, refDate: fechaA01 }))
    .mockResolvedValueOnce(texto);
  expect(await runQuestion(consultaA01, { ...deps, today: hoyEnMadrid }, emit)).toMatchObject({
    kind: 'answer', text: texto, evidence: [{ refDate: fechaA01 }],
  });
});

test('con reloj real una pregunta sin fecha conserva hoy aunque el plan proponga 2014', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate: fechaA01 }));
  expect(await runQuestion(q, { ...deps, today: hoyEnMadrid }, emit)).toMatchObject({
    kind: 'answer', evidence: [{ refDate: hoyEnMadrid() }],
  });
});

test.each([
  ['¿Qué decía el art. 9 el 1 de enero de 2021?', [], '2021-01-01', '2021-01-01'],
  ['¿Qué decía el art. 9 el 01/01/2021?', [], '2021-01-01', '2021-01-01'],
  ['¿Qué decía el art. 9 el 1 de setiembre de 2021?', [], '2021-09-01', '2021-09-01'],
  ['¿Qué decía el art. 9 en 2021?', [], '2021-01-01', '2021-01-01'],
  ['¿Qué decía el art. 9 en marzo de 2021?', [], '2021-03-19', '2021-03-19'],
  ['¿Y el art. 9?', [{ role: 'user', content: 'En 2021, ¿qué decía la ley?' }], '2021-01-01', '2021-01-01'],
  ['¿Y el art. 9?', [{ role: 'assistant', content: 'La fecha es 2021-01-01.' }], '2021-01-01', today],
  [`¿Y el art. 9 el ${today}?`, [{ role: 'user', content: `¿Qué decía la ley el ${today}?` }], today, today],
  ['¿Qué dice la Ley 39/2015?', [], '2015-01-01', today],
  ['¿Qué dice el Real Decreto 1/2010?', [], '2010-01-01', today],
  ['¿Qué dice el Reglamento (UE) 2016/679?', [], '2016-01-01', today],
] satisfies [string, Turno[], string, string][])('P1-5 fecha comprobada para %s con historial %j', async (question, history, refDate, expected) => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate }));
  expect(await runQuestion({ question, history }, deps, emit)).toMatchObject({
    kind: 'answer', evidence: [{ refDate: expected }],
  });
});

test.each([
  ['¿Qué decía el art. 9 el 2 de enero de 2021?', [], '2021-01-01'],
  ['¿Qué decía el art. 9 en marzo de 2021?', [], '2021-04-01'],
  ['¿Y el art. 9 en 2022?', [{ role: 'user', content: '¿Y en 2021?' }], '2021-01-01'],
  ['¿Y el art. 9?', [{ role: 'user', content: '¿Y en 2021?' }], today],
] satisfies [string, Turno[], string][])('pide precisar la fecha de %s con historial %j si el plan no concuerda', async (question, history, refDate) => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate }));
  expect(await runQuestion({ question, history }, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'fecha_por_precisar' });
});

// N305 (propietario, 19/12): una sola fecha de un año posterior al de hoy (2026-12-11) pide la fecha aunque el plan concuerde.
test('P1-5 una sola fecha de un año posterior al de hoy pide precisar aunque el plan concuerde', async () => {
  const { deps, emit, complete, connector } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate: '2027-01-01' }));
  expect(await runQuestion({ question: '¿Qué dice el art. 9 el 2027-01-01?', history: [] }, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'fecha_por_precisar', tried: [],
  });
  expect(connector.search).not.toHaveBeenCalled();
  expect(complete).toHaveBeenCalledTimes(1);
});

property.prop([fc.integer({ min: 1995, max: 2025 })], { seed: 20261211 })(
  'P1-5 el año de un identificador de ley no autoriza cambiar la fecha',
  async year => {
    const { deps, emit, complete } = setup();
    complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate: `${year}-01-01` }));
    expect(await runQuestion({ ...q, question: `¿Qué dice el art. 9 de la Ley 29/${year}?` }, deps, emit))
      .toMatchObject({ kind: 'answer', evidence: [{ refDate: today }] });
  }, 35_000,
);

test('se abstiene cuando la única cita es inventada e informa qué buscó y qué encontró', async () => {
  const { deps, emit } = setup(system => system === PLANNER_SYSTEM
    ? JSON.stringify(plan)
    : 'La ley dice «Esta cita está inventada al completo» [E1]');
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention',
    reason: 'auditoria',
    tried: [{ source: 'boe', terms: 'arrendamientos plazo mínimo' }],
    candidates: [lau],
    notices,
  });
});

function setupHistorical(draft: string, implicacion = draft) {
  const connector = boe();
  connector.search = vi.fn(async () => [...lauResults, ley30]);
  const fullText = connector.getFullText;
  connector.getFullText = vi.fn(async id => (await fullText(id)).filter(b => b.blockId === (id === lau.id ? 'a9' : 'a1')));
  const historicalPlan = {
    ...plan, refDate: parseIsoDate('2020-01-01'), standaloneQuestion: '¿Qué dicen el art. 9 de la LAU y el art. 1 de la Ley 30/1992?',
  };
  const { deps, emit, complete } = setup(system => system === PLANNER_SYSTEM
    ? JSON.stringify(historicalPlan)
    : system === WRITER_SYSTEM ? draft : implicacion, connector);
  return { deps, emit, complete, historicalPlan, refDate: historicalPlan.refDate, consulta: {
    ...q, question: `${q.question} A fecha de ${historicalPlan.refDate}.`,
  } };
}

test('entrega solo evidencia citada en líneas aprobadas y cuenta las líneas con contenido', async () => {
  const accepted = [draft, draft, draft];
  const rejected = '«Esta cita está inventada al completo» [E2]';
  const { deps, emit, complete, consulta } = setupHistorical(['', ...accepted, '  ', rejected].join('\n'));
  const result = await runQuestion(consulta, deps, emit);
  expect(result).toMatchObject({
    kind: 'answer',
    text: accepted.join('\n'),
    evidence: [{ ref: 'E1', norma: { id: lau.id } }],
    notices: [...notices, `Texto consolidado del BOE actualizado a ${lau.fechaActualizacion}`],
  });
  expect(complete.mock.calls[1]?.[0].messages[0]?.content).toContain('[E2] Ley 30/1992');
  expect(emit).toHaveBeenLastCalledWith({ type: 'auditing', sentences: 4 });
});

test('cita dos normas vigentes en la fecha del plan y aplica el tope de evidencia al total', async () => {
  const second = '«La presente Ley establece y regula las bases del régimen jurídico» [E2]';
  const { deps, emit, complete, refDate, consulta } = setupHistorical(`${draft}\n${second}\n${second}`);
  expect(await runQuestion(consulta, { ...deps, maxEvidence: 2 }, emit)).toMatchObject({
    kind: 'answer',
    evidence: [
      { ref: 'E1', norma: { id: lau.id }, refDate },
      { ref: 'E2', norma: { id: ley30.id }, refDate },
    ],
    notices: [...notices, ...[lau, ley30].map(n => `Texto consolidado del BOE actualizado a ${n.fechaActualizacion}`)],
  });
  expect(await runQuestion(consulta, { ...deps, maxEvidence: 1 }, emit)).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
  expect(complete.mock.calls[3]?.[0].messages[0]?.content).not.toContain('[E2]');
});

test('respeta el umbral de auditoría inyectado', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce(`${draft}\nsin marcador`);
  expect(await runQuestion(q, { ...deps, failedRatioThreshold: 0.5 }, emit)).toMatchObject({
    kind: 'answer',
    text: draft,
    audit: { failedRatio: 0.5, abstain: false },
  });
});

const citaProrroga = 'este se prorrogará obligatoriamente por plazos anuales';
const contradiccion = `Por debajo del mínimo legal, el arrendador puede negar libremente la prórroga: «${citaProrroga}» [E1]`;

test('la implicación recibe la pregunta autónoma para evaluar correcciones de premisas falsas', async () => {
  const pregunta = '¿Por qué dura un año el alquiler de vivienda?';
  const borrador = 'La premisa es incorrecta: «por las partes. Si esta fuera inferior a cinco años» [E1]';
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: pregunta }))
    .mockResolvedValueOnce(borrador)
    .mockResolvedValueOnce(JSON.stringify({ frases: [{ indice: 0, deduce: true, motivo: 'La cita desmiente la premisa' }] }));

  expect(await runQuestion(q, { ...deps, implicacion: true }, emit))
    .toMatchObject({ kind: 'answer', text: borrador });
  const peticion = complete.mock.calls[2]![0];
  expect.soft(JSON.parse(peticion.messages[0]!.content)).toMatchObject({
    pregunta,
    frases: [{ indice: 0, texto: borrador }],
  });
  expect(peticion.system).toMatch(/premisa falsa de la pregunta.*se deduce.*si la cita desmiente esa premisa/u);
});

test('la implicación retira la contradicción de T16 aunque el verificador y la auditoría acepten la cita', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(plan))
    .mockResolvedValueOnce(JSON.stringify({ responde: true, refs: ['E1'], motivo: 'Prórroga', fragmento: citaProrroga }))
    .mockResolvedValueOnce(contradiccion)
    .mockResolvedValueOnce(JSON.stringify({ frases: [{ indice: 0, deduce: false, motivo: 'Dice obligatoriamente' }] }));
  expect(await runQuestion(q, { ...deps, verificador: true, implicacion: true, failedRatioThreshold: 1 }, emit))
    .toMatchObject({ kind: 'abstention', reason: 'auditoria' });
  expect(complete).toHaveBeenNthCalledWith(3, expect.objectContaining({ system: WRITER_SYSTEM }));
  expect(complete).toHaveBeenNthCalledWith(4, expect.objectContaining({
    system: expect.stringMatching(/\S/u),
    effort: 'low',
    maxTokens: expect.any(Number),
    jsonSchema: expect.objectContaining({
      properties: expect.objectContaining({ frases: expect.objectContaining({ type: 'array' }) }),
    }),
    messages: [{ role: 'user', content: expect.stringContaining(contradiccion) }],
  }));
  expect(complete.mock.calls[3]?.[0].maxTokens).toBeLessThan(4000);
  expect(JSON.stringify(complete.mock.calls[3]?.[0].jsonSchema)).not.toMatch(/"(minimum|maximum)":/u);
});

test('recompone la respuesta y sus evidencias al alcanzar exactamente el umbral acumulado', async () => {
  const segunda = 'Se fija una tarifa para abogados: «La presente Ley establece y regula las bases del régimen jurídico» [E2]';
  const tercera = `Se establece la prórroga obligatoria: «${citaProrroga}» [E1]`;
  const salida = JSON.stringify({ frases: [
    { indice: 2, deduce: true, motivo: 'La cita ordena la prórroga' },
    { indice: 1, deduce: false, motivo: 'La cita no habla de honorarios' },
    { indice: 0, deduce: true, motivo: 'La cita indica el plazo' },
  ] });
  const { deps, emit, complete, consulta, historicalPlan } = setupHistorical([draft, 'sin respaldo', segunda, tercera].join('\n'), salida);
  const text = `${draft}\n${tercera}`;
  const limite = abrirRetiradas(emit);
  const result = await runQuestion(consulta, { ...deps, implicacion: true, failedRatioThreshold: 0.5 }, emit);
  expect(limite.cerrar(result)).toBeUndefined();
  expect(result).toMatchObject({
    kind: 'answer', text, evidence: [{ ref: 'E1' }],
    audit: { finalText: text, failedRatio: 0.5, abstain: false },
    notices: [...notices, `Texto consolidado del BOE actualizado a ${lau.fechaActualizacion}`],
  });
  expect(JSON.stringify(result)).not.toContain(segunda);
  const contenido = complete.mock.calls[2]?.[0].messages[0]?.content;
  expect(JSON.parse(contenido ?? '')).toEqual({ pregunta: historicalPlan.standaloneQuestion, frases: [
    { indice: 0, texto: draft, citas: [{ refs: ['E1'], citas: ['«por las partes. Si esta fuera inferior a cinco años»'] }] },
    { indice: 1, texto: segunda, citas: [{ refs: ['E2'], citas: ['«La presente Ley establece y regula las bases del régimen jurídico»'] }] },
    { indice: 2, texto: tercera, citas: [{ refs: ['E1'], citas: [`«${citaProrroga}»`] }] },
  ] });
  const inferior = abrirRetiradas(emit);
  const final = await runQuestion(consulta, { ...deps, implicacion: true, failedRatioThreshold: 0.49 }, emit);
  expect(final).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
  expect(inferior.cerrar(final)).toStrictEqual({
    origen: 'implicacion', frases: 4, retiradas: 2, motivos: { ...ceros, sin_marcador: 1, implicacion: 1 },
  });
});

test.each([
  { borrador: draft, salida: '{' },
  { borrador: draft, salida: '{"frases":[]}' },
  { borrador: draft, salida: '{"frases":[{"indice":0,"deduce":"true","motivo":"Sí"}]}' },
  { borrador: `${draft}\n${draft}`, salida: '{"frases":[{"indice":0,"deduce":true,"motivo":"Sí"},{"indice":0,"deduce":true,"motivo":"Duplicada"}]}' },
  { borrador: draft, salida: '{"frases":[{"indice":0,"deduce":true,"motivo":"Sí"},{"indice":1,"deduce":true,"motivo":"Ajena"}]}' },
])(
  'una salida de implicación inválida provoca abstención ($salida)', async ({ borrador, salida }) => {
    const { deps, emit, complete } = setup();
    complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce(borrador).mockResolvedValueOnce(salida);
    expect(await runQuestion(q, { ...deps, implicacion: true, failedRatioThreshold: 1 }, emit))
      .toMatchObject({ kind: 'abstention', reason: 'llm_no_disponible', message: 'La comprobación de implicación devolvió una salida inválida.' });
  },
);

property.prop([fc.array(fc.integer({ min: -2, max: 3 }), { maxLength: 4 })
  .filter(indices => indices.length !== 2 || !indices.includes(0) || !indices.includes(1))], { seed: 20261211 })(
  'solo admite una decisión por cada índice enviado', async (indices) => {
    const { deps, emit, complete } = setup();
    const frases = indices.map(indice => ({ indice, deduce: true, motivo: 'Sí' }));
    complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce(`${draft}\n${draft}`)
      .mockResolvedValueOnce(JSON.stringify({ frases }));
    expect(await runQuestion(q, { ...deps, implicacion: true, failedRatioThreshold: 1 }, emit))
      .toMatchObject({ kind: 'abstention', reason: 'llm_no_disponible', message: 'La comprobación de implicación devolvió una salida inválida.' });
  }, 35_000,
);

test.each([undefined, false])('omite la implicación con el interruptor %s', async (implicacion) => {
  const { deps, emit, complete } = setup();
  expect(await runQuestion(q, { ...deps, implicacion }, emit)).toMatchObject({ kind: 'answer', text: draft });
  expect(complete).toHaveBeenCalledTimes(2);
});

test('la abstención de la auditoría estructural evita llamar a implicación', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce('sin respaldo');
  expect(await runQuestion(q, { ...deps, implicacion: true }, emit))
    .toMatchObject({ kind: 'abstention', reason: 'auditoria' });
  expect(complete).toHaveBeenCalledTimes(2);
});

const secondSearch = { source: 'boe', tituloWords: ['alquiler'], textoPhrases: ['duración'] } satisfies SearchPlan['searches'][number];
const twoSearches = { ...plan, searches: [...plan.searches, secondSearch] };

test('todas las búsquedas fallan con 503 y conserva ambos intentos', async () => {
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn().mockRejectedValue(new SourceUnavailableError('boe', 503));
  complete.mockResolvedValueOnce(JSON.stringify(twoSearches));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention',
    reason: 'fuente_no_disponible',
    message: expect.stringContaining('No he podido consultar el BOE'),
    tried: [
      { source: 'boe', terms: 'arrendamientos plazo mínimo' },
      { source: 'boe', terms: 'alquiler duración' },
    ],
    candidates: [],
    notices,
  });
  expect(complete).toHaveBeenCalledTimes(1);
});

test('continúa si la primera búsqueda falla y la segunda obtiene evidencia', async () => {
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn()
    .mockRejectedValueOnce(new SourceUnavailableError('boe', 'timeout'))
    .mockResolvedValueOnce(lauResults);
  complete.mockResolvedValueOnce(JSON.stringify(twoSearches));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'answer', text: draft });
  expect(connector.search).toHaveBeenCalledTimes(2);
});

test('una consulta exitosa y vacía tras un error cuenta como BOE disponible', async () => {
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn().mockRejectedValueOnce(new SourceUnavailableError('boe', 503)).mockResolvedValue([]);   // vacía también al relajar
  complete.mockResolvedValueOnce(JSON.stringify(twoSearches));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia' });
});

test('sin conector BOE indica qué consulta quedó sin atender', async () => {
  const { deps, emit } = setup();
  expect(await runQuestion(q, { ...deps, connectors: [] }, emit)).toMatchObject({
    kind: 'abstention', reason: 'fuente_no_disponible',
    tried: [{ source: 'boe', terms: 'arrendamientos plazo mínimo' }],
  });
});

test('deduplica normas, limita cada búsqueda a tres y se detiene al tener cinco', async () => {
  const duplicate = { ...lau, titulo: 'Duplicado que no debe reemplazar la primera ficha' };
  const norms = ['A', 'B', 'C', 'D', 'E', 'F'].map(id => ({ ...ley30, id }));
  const { deps, emit, complete, connector } = setup();
  const searches = [...twoSearches.searches, secondSearch, secondSearch].map(search => ({ ...search, textoPhrases: [] }));
  complete.mockResolvedValueOnce(JSON.stringify({ ...twoSearches, searches }));
  connector.search = vi.fn()
    .mockResolvedValueOnce([lau, ...norms.slice(0, 3)])
    .mockResolvedValueOnce([duplicate, ...norms.slice(2, 5)])
    .mockResolvedValueOnce(norms.slice(4));
  connector.getMetadata = vi.fn(async id => ({ ...ley30, id }));
  connector.getFullText = vi.fn(async () => []);
  const result = await runQuestion(q, deps, emit);
  expect(result).toMatchObject({
    kind: 'abstention', reason: 'sin_evidencia',
    candidates: [lau, ...norms.slice(0, 4)],
  });
  expect(emit.mock.calls.map(([event]) => event).filter(e => e.type === 'candidata'))
    .toEqual([lau.id, 'A', 'B', 'C', 'D'].map(normaId => ({ type: 'candidata', normaId })));
  expect(connector.search).toHaveBeenCalledTimes(2);
  expect(connector.search).toHaveBeenNthCalledWith(2, { tituloWords: ['alquiler'], textoPhrases: [] }, 3);
  expect(vi.mocked(connector.getMetadata).mock.calls.flat()).toEqual([lau.id, 'A', 'B', 'C', 'D']);
});

test('sin resultados no llama al redactor', async () => {
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn(async () => []);
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia', candidates: [], notices });
  expect(complete).toHaveBeenCalledTimes(1);
});

test('sin términos de búsqueda el BOE disponible no recibe una consulta vacía', async () => {
  const { deps, emit, complete, connector } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({
    ...plan, searches: [{ source: 'boe', tituloWords: [], textoPhrases: [] }],
  }));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia' });
  expect(connector.search).not.toHaveBeenCalled();
});

test('un tope de evidencia de cero conserva los resultados de búsqueda sin descargar texto', async () => {
  const { deps, emit, connector } = setup();
  expect(await runQuestion(q, { ...deps, maxEvidence: 0 }, emit)).toMatchObject({
    kind: 'abstention', reason: 'sin_evidencia', candidates: lauResults,
  });
  expect(connector.getFullText).not.toHaveBeenCalled();
});

test('la Ley 30/1992 derogada queda fuera con metadatos completos aunque la ficha de búsqueda no lo indique', { timeout: 35_000 }, async () => {
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn(async () => [{ ...ley30, fechaDerogacion: null }]);
  const standaloneQuestion = '¿Qué dice el art. 1 de la Ley 30/1992?';
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion }));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia' });
  expect(complete).toHaveBeenCalledTimes(1);
  expect(emit).toHaveBeenCalledWith({ type: 'fetching', normaId: ley30.id, blockId: 'a1' });
  expect(emit.mock.calls.flat().some(e => e.type === 'evidencia' && e.normaId === ley30.id && e.blockId === 'a1')).toBe(false);
});

const consultaLey30 = { ...q, question: '¿Qué dice el art. 1 de la Ley 30/1992?' };
const borradorLey30 = '«La presente Ley establece y regula las bases del régimen jurídico» [E1]';

test('P1-6 conserva la derogación expresa del BOE aunque falte su fecha', async () => {
  const raw = JSON.parse(fixture('ley30-metadatos.json'));
  raw.data[0].fecha_derogacion = null;
  const ficha = parseMetadata(raw);
  expect(ficha).toHaveProperty('derogada', true);
  expect(resolveVigencia(ficha, ley30Block, today)).toMatchObject({ kind: 'norma_derogada_sin_fecha' });
});

test('P1-6 explica la abstención para una norma derogada sin fecha', async () => {
  const raw = JSON.parse(fixture('ley30-metadatos.json'));
  raw.data[0].fecha_derogacion = null;
  const ficha = parseMetadata(raw);
  const { deps, emit, complete, connector } = setup();
  connector.search = vi.fn(async () => [ley30]);
  connector.getMetadata = vi.fn(async () => ficha);
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce(borradorLey30);
  expect(await runQuestion(consultaLey30, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'sin_evidencia', message: expect.stringMatching(/derogada.*sin fecha/i),
  });
  expect(complete).toHaveBeenCalledTimes(1);
});

test('P1-7 revalida una ficha aún dentro del TTL al recuperar el texto', async () => {
  const inner = boe();
  inner.search = vi.fn(async () => [ley30]);
  const antes = { ...ley30, fechaDerogacion: null, vigenciaAgotada: false, fechaActualizacion: '20210401T120000Z' };
  inner.getMetadata = vi.fn().mockResolvedValueOnce(antes).mockResolvedValue(ley30);
  const cache = withCache(inner, createMemoryCacheRepo(() => new Date('2021-04-02T03:00:00Z')), {
    normaCheckTtlMs: 86400000, searchTtlMs: 86400000,
  });
  expect(await cache.getMetadata(ley30.id)).toEqual(antes);
  const { deps, emit, complete } = setup(system => system === PLANNER_SYSTEM
    ? JSON.stringify(plan) : borradorLey30, cache);
  expect(await runQuestion(consultaLey30, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'sin_evidencia',
  });
  expect(inner.getMetadata).toHaveBeenCalledTimes(2);
  expect(complete).toHaveBeenCalledTimes(1);
});

test('P2-8 relaja una búsqueda estricta cuando sus candidatos carecen del artículo pedido', async () => {
  const { deps, emit, connector } = setup();
  connector.search = vi.fn(async ({ textoPhrases }) => textoPhrases.length ? [ley30] : [lau]);
  expect(await runQuestion({ ...q, question: '¿Qué dice el artículo 9?' }, deps, emit)).toMatchObject({
    kind: 'answer', evidence: [{ norma: { id: lau.id }, block: { blockId: 'a9' } }],
  });
  expect(connector.search).toHaveBeenCalledTimes(2);
  expect(vi.mocked(connector.getMetadata).mock.calls.flat()).toEqual([ley30.id, lau.id]);
});

test.each(['getMetadata', 'getFullText'] as const)('P2-8 omite una norma con 503 en %s y aprovecha la siguiente', async method => {
  const { deps, emit, connector } = setup();
  connector.search = vi.fn(async () => [ley30, lau]);
  vi.mocked(connector[method]).mockRejectedValueOnce(new SourceUnavailableError('boe', 503));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'answer', evidence: [{ norma: { id: lau.id } }],
  });
  expect(vi.mocked(connector[method]).mock.calls.flat()).toEqual([ley30.id, lau.id]);
});

test('P2-8 si falla una ficha y no hay evidencia comunica fuente no disponible', async () => {
  const { deps, emit, connector } = setup();
  connector.search = vi.fn(async () => [ley30]);
  connector.getMetadata = vi.fn().mockRejectedValue(new SourceUnavailableError('boe', 503));
  expect(await runQuestion(q, deps, emit)).toMatchObject({ kind: 'abstention', reason: 'fuente_no_disponible' });
});

test('P2-8 sigue buscando si el artículo estricto tiene una redacción vacía', async () => {
  const { deps, emit, connector } = setup();
  const a9 = lauBlocks.find(block => block.blockId === 'a9')!;
  connector.search = vi.fn(async ({ textoPhrases }) => textoPhrases.length ? [ley30] : [lau]);
  const fullText = connector.getFullText;
  connector.getFullText = vi.fn(async id => id === ley30.id
    ? [{ ...a9, normaId: id, versions: a9.versions.map(version => ({ ...version, text: ' ' })) }]
    : fullText(id));
  connector.getMetadata = vi.fn(async id => id === ley30.id ? { ...ley30, fechaDerogacion: null, derogada: false } : lau);
  expect(await runQuestion({ ...q, question: '¿Qué dice el artículo 9?' }, deps, emit)).toMatchObject({
    kind: 'answer', evidence: [{ norma: { id: lau.id } }],
  });
  expect(connector.search).toHaveBeenCalledTimes(2);
});

for (const entrada of ['runQuestion', 'createRunQuestion'] as const) {
  test.each([
    { origen: 'planning', fallo: new Error('MensajePrivado'), nombre: 'Error', fallaRegistro: true },
    { origen: 'planning', fallo: new Error('MensajePrivado'), nombre: 'Error' },
    { origen: 'modelo', fallo: new Error('MensajePrivado'), nombre: 'Error', fallaRegistro: true },
    { origen: 'modelo', fallo: new Error('MensajePrivado'), nombre: 'Error' },
    { origen: 'búsqueda', fallo: new TypeError('MensajePrivado'), nombre: 'TypeError' },
    { origen: 'lectura', fallo: new Error('MensajePrivado'), nombre: 'Error' },
    { origen: 'texto', fallo: 'TextoPrivado', nombre: '[omitido]' },
    { origen: 'objeto', fallo: { detalle: 'DatoPrivado' }, nombre: '[omitido]' },
  ])(`${entrada} rechaza el fallo inesperado de $origen sin filtrar datos (stderr defectuoso: $fallaRegistro)`, async ({ origen, fallo, nombre, fallaRegistro }) => {
    const { deps, emit, complete, connector } = setup();
    const consulta = { ...q, question: 'PreguntaPrivada' };
    if (fallo instanceof Error) {
      Object.assign(fallo, { name: 'NombrePrivado', detalle: 'DatoPrivado', cause: consulta.question });
    }
    if (origen === 'planning') emit.mockImplementation(() => { throw fallo; });
    else if (origen === 'búsqueda') connector.search = vi.fn().mockRejectedValue(fallo);
    else if (origen === 'lectura') connector.getFullText = vi.fn().mockRejectedValue(fallo);
    else complete.mockRejectedValueOnce(fallo);

    const falloRegistro = Object.assign(new Error('MensajePrivadoRegistro'), {
      detalle: 'DatoPrivadoRegistro', cause: 'CausaPrivadaRegistro',
    });
    const log = vi.spyOn(process.stderr, 'write').mockImplementation(() => {
      if (fallaRegistro) throw falloRegistro;
      return true;
    });
    try {
      const resultado = entrada === 'runQuestion'
        ? runQuestion(consulta, deps, emit)
        : createRunQuestion(deps)(consulta, emit);
      await expect(resultado).rejects.toThrow(/^Error interno del pipeline$/);
      const salida = await resultado.catch((error: unknown) => error);
      expect(salida).not.toBe(fallo);
      expect(Object.getPrototypeOf(salida)).toBe(Error.prototype);
      expect(salida).not.toHaveProperty('cause');
      expect(Reflect.ownKeys(salida as Error)).toEqual(Reflect.ownKeys(new Error('interno')));
      expect((salida as Error).message).toBe('Error interno del pipeline');
      expect((salida as Error).stack).not.toMatch(/Privad[oa]/);
      if (origen === 'planning') {
        expect(emit).toHaveBeenCalledExactlyOnceWith({ type: 'planning' });
        expect(complete).not.toHaveBeenCalled();
      }
      expect(log).toHaveBeenCalledExactlyOnceWith(JSON.stringify({
        evento: 'error_inesperado', sitio: 'runQuestion', nombreError: nombre,
      }) + '\n');
    } finally {
      log.mockRestore();
    }
  });

  test(`${entrada} conserva la abstención tipada con stderr defectuoso`, async () => {
    const { deps, emit, complete } = setup();
    complete.mockRejectedValueOnce(new LlmUnavailableError('MensajePrivado'));
    const log = vi.spyOn(process.stderr, 'write').mockImplementation(() => {
      throw new Error('MensajePrivadoRegistro');
    });
    try {
      const resultado = entrada === 'runQuestion'
        ? runQuestion(q, deps, emit)
        : createRunQuestion(deps)(q, emit);
      await expect(resultado).resolves.toMatchObject({ kind: 'abstention', reason: 'llm_no_disponible' });
      expect(log).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
}

test.each([
  [new LlmUnavailableError('fallo interno'), 'llm_no_disponible', 'El modelo no responde'],
  [new BudgetExceededError('fallo interno'), 'presupuesto', 'Presupuesto de evaluación agotado'],
])('convierte %s en abstención %s', async (error, reason, message) => {
  const { deps, emit, complete } = setup();
  complete.mockRejectedValueOnce(error);
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention', reason, message: expect.stringContaining(message), tried: [], candidates: [], notices,
  });
  expect(complete).toHaveBeenCalledTimes(1);
});

test('el presupuesto agotado conserva su causa técnica', async () => {
  const { deps, emit, complete } = setup();
  complete.mockRejectedValueOnce(new BudgetExceededError('fallo interno'));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'presupuesto',
    causaTecnica: { sitio: 'gasto', clase: 'presupuesto_agotado', estadoHttp: null },
  });
});

test('la abstención del redactor conserva la causa técnica y el mensaje público', async () => {
  const { deps, emit, complete } = setup();
  const causa = { sitio: 'conexion', clase: 'InternalServerError', estadoHttp: 503 } as const;
  complete.mockResolvedValueOnce(JSON.stringify(plan))
    .mockRejectedValueOnce(new LlmUnavailableError('El modelo no responde', causa));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'llm_no_disponible', message: 'El modelo no responde.',
    causaTecnica: causa, tried: [{ source: 'boe', terms: 'arrendamientos plazo mínimo' }],
  });
});

test('el rechazo del redactor conserva los intentos y las candidatas', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockRejectedValueOnce(new LlmRefusalError('privado'));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    kind: 'abstention', reason: 'auditoria', message: expect.stringContaining('El modelo rechazó redactar'),
    tried: [{ source: 'boe', terms: 'arrendamientos plazo mínimo' }], candidates: [lau], notices,
  });
});

test('un error del consumidor de progreso también rechaza la consulta', async () => {
  const { deps } = setup();
  await expect(runQuestion(q, deps, () => { throw new Error('progreso cerrado'); }))
    .rejects.toThrow(/^Error interno del pipeline$/);
});

const planConDosArticulos = {
  ...plan, standaloneQuestion: '¿Qué disponen el art. 1 y el art. 9 de la LAU?',
};

test.each([
  { responde: false, refs: [], motivo: 'Materia distinta', fragmento: '' },
  { responde: true, refs: ['E2'], motivo: 'Artículo 9', fragmento: 'El contrato de prueba dura exactamente cuarenta años.' },
])('el verificador omite la redacción si no hay apoyo literal (%j)', async verificacion => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos))
    .mockResolvedValueOnce(JSON.stringify(verificacion));

  expect(await runQuestion(q, { ...deps, verificador: true }, emit)).toMatchObject({
    kind: 'abstention', reason: 'sin_evidencia', message: 'La evidencia encontrada no responde a la pregunta',
  });
  expect(complete).toHaveBeenCalledTimes(2);
  expect(complete.mock.calls[1]?.[0].system).not.toBe(WRITER_SYSTEM);
  expect(emit).not.toHaveBeenCalledWith({ type: 'drafting' });
});

const fragmentoVerificador = 'por las partes. Si esta fuera inferior a cinco años';

test.each(['{', '{}'])('el verificador se abstiene ante una salida inválida (%s)', async salida => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos)).mockResolvedValueOnce(salida)
    .mockResolvedValueOnce(draft.replace('[E1]', '[E2]'));

  expect(await runQuestion(q, { ...deps, verificador: true }, emit)).toMatchObject({
    kind: 'abstention', reason: 'llm_no_disponible', message: 'El verificador devolvió una salida inválida.',
  });
  expect(complete).toHaveBeenCalledTimes(2);
  expect(emit).not.toHaveBeenCalledWith({ type: 'drafting' });
});

test('el verificador entrega al redactor solo la evidencia seleccionada con referencias válidas', async () => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos)).mockResolvedValueOnce(JSON.stringify({
    responde: true, refs: ['E99', 'E2'], motivo: 'Artículo 9', fragmento: fragmentoVerificador,
  }));

  expect(await runQuestion(q, { ...deps, verificador: true }, emit)).toMatchObject({
    kind: 'answer', evidence: [{ ref: 'E1', block: { blockId: 'a9' } }],
  });
  expect(complete).toHaveBeenCalledTimes(3);
  expect(complete).toHaveBeenNthCalledWith(2, expect.objectContaining({
    messages: [{ role: 'user', content: expect.stringContaining(planConDosArticulos.standaloneQuestion) }],
  }));
  expect(complete).toHaveBeenNthCalledWith(3, expect.objectContaining({ system: WRITER_SYSTEM }));
  const contenido = complete.mock.calls[2]?.[0].messages[0]?.content;
  expect(contenido?.match(/^\[E\d+\]/gm)).toEqual(['[E1]']);
  expect(contenido?.split(fragmentoVerificador)).toHaveLength(2);
  expect(emit).toHaveBeenCalledWith({ type: 'drafting' });
});

const salidaVerificador = fc.oneof(fc.string(), fc.record({
  responde: fc.boolean(), refs: fc.array(fc.constantFrom('E1', 'E2', 'E99')), motivo: fc.string(), fragmento: fc.string(),
}).map(verificacion => JSON.stringify(verificacion)));

property.prop([salidaVerificador, fc.string()], { seed: 20261211 })('nunca lanza con textos arbitrarios del verificador y el redactor', async (verificacion, redaccion) => {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos))
    .mockResolvedValueOnce(verificacion).mockResolvedValueOnce(redaccion);
  const result = await runQuestion(q, { ...deps, verificador: true }, emit);
  expect(['answer', 'abstention']).toContain(result.kind);
  expect(complete.mock.calls[1]?.[0].jsonSchema).toBeDefined();
}, 35_000);

property.prop([fc.string(), fc.string()], { seed: 20261211 })('nunca lanza con textos arbitrarios del planificador y el redactor', async (planner, writer) => {
  const { deps, emit } = setup((system) => system === PLANNER_SYSTEM ? planner : writer);
  const result = await runQuestion(q, deps, emit);
  expect(['answer', 'abstention']).toContain(result.kind);
}, 35_000);

// Primera prueba real (issue 0004): un plan demasiado concreto no encontraba nada y el error se perdía.
test('relajaciones quita frases y después mueve palabras del final del título al texto', () => {
  expect(relajaciones(['arrendamientos', 'urbanos'], ['duración mínima', 'cinco años'])).toEqual([
    { tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: ['duración mínima', 'cinco años'] },
    { tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: ['duración mínima'] },
    { tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: [] },
    { tituloWords: ['arrendamientos'], textoPhrases: ['urbanos'] },
  ]);
  expect(relajaciones(['arrendamientos'], [])).toEqual([{ tituloWords: ['arrendamientos'], textoPhrases: [] }]);
});

test('relajaciones quita solo la última frase de una consulta por texto sin vaciarla', () => {
  expect(relajaciones([], ['f1', 'f2'])).toEqual([
    { tituloWords: [], textoPhrases: ['f1', 'f2'] },
    { tituloWords: [], textoPhrases: ['f1'] },
  ]);
  expect(relajaciones([], ['f1', 'f2', 'f3'])).toEqual([
    { tituloWords: [], textoPhrases: ['f1', 'f2', 'f3'] },
    { tituloWords: [], textoPhrases: ['f1', 'f2'] },
  ]);
  expect(relajaciones([], ['f1'])).toEqual([{ tituloWords: [], textoPhrases: ['f1'] }]);
  expect(relajaciones([], [])).toEqual([{ tituloWords: [], textoPhrases: [] }]);
});

test('relajaciones agota las frases antes de trasladar palabras del título', () => {
  const tituloWords = ['a', 'b'];
  expect(relajaciones(tituloWords, ['f1', 'f2', 'f3'])).toEqual([
    { tituloWords, textoPhrases: ['f1', 'f2', 'f3'] },
    { tituloWords, textoPhrases: ['f1', 'f2'] },
    { tituloWords, textoPhrases: [] },
    { tituloWords: ['a'], textoPhrases: ['b'] },
  ]);
});

test('relajaciones llega a solo título cuando este tiene una sola palabra', () => {
  const tituloWords = ['a'];
  expect(relajaciones(tituloWords, ['f1', 'f2', 'f3'])).toEqual([
    { tituloWords, textoPhrases: ['f1', 'f2', 'f3'] },
    { tituloWords, textoPhrases: ['f1', 'f2'] },
    { tituloWords, textoPhrases: [] },
  ]);
});

test('relajaciones reserva tres de los seis pasos para mover palabras al texto', () => {
  const tituloWords = ['a', 'b', 'c', 'd', 'e'];
  expect(relajaciones(tituloWords, ['f', 'g', 'h', 'i'])).toEqual([
    { tituloWords, textoPhrases: ['f', 'g', 'h', 'i'] },
    { tituloWords, textoPhrases: ['f', 'g', 'h'] },
    { tituloWords, textoPhrases: [] },
    { tituloWords: ['a', 'b', 'c', 'd'], textoPhrases: ['e'] },
    { tituloWords: ['a', 'b', 'c'], textoPhrases: ['d', 'e'] },
    { tituloWords: ['a', 'b'], textoPhrases: ['c', 'd', 'e'] },
  ]);
});

test('encuentra el Estatuto en los fixtures tras pasar jornada del título al texto', async () => {
  const connector = createFixtureConnector(fileURLToPath(new URL('../fixtures/boe/', import.meta.url)));
  const search = vi.spyOn(connector, 'search');
  const question = { ...q, question: '¿Qué dice el artículo 34 del Estatuto de los Trabajadores sobre la jornada?' };
  const workPlan = { ...plan, standaloneQuestion: question.question, searches: [
    { source: 'boe', tituloWords: ['Estatuto', 'Trabajadores', 'jornada'], textoPhrases: [] },
  ] };
  const { deps, emit } = setup(system => system === PLANNER_SYSTEM ? JSON.stringify(workPlan)
    : '«La duración de la jornada de trabajo será la pactada en los convenios colectivos o contratos de trabajo.» [E1]', connector);

  const result = await runQuestion(question, deps, emit);
  expect(result).toMatchObject({
    kind: 'answer', evidence: [{ norma: { id: 'BOE-A-2015-11430' }, block: { blockId: 'a34' } }],
  });
  expect(search.mock.calls).toEqual([
    [{ tituloWords: ['Estatuto', 'Trabajadores', 'jornada'], textoPhrases: [] }, 3],
    [{ tituloWords: ['Estatuto', 'Trabajadores'], textoPhrases: ['jornada'] }, 3],
  ]);
});

test.each([0, 1])('deja de trasladar palabras si la consulta %i ya dio candidatas sin el artículo', async paso => {
  const { deps, emit, complete, connector } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({
    ...plan, searches: [{ source: 'boe', tituloWords: ['ley', 'procedimiento', 'administrativo'], textoPhrases: [] }],
  }));
  const search = vi.fn<SourceConnector['search']>().mockResolvedValue([]);
  if (paso === 1) search.mockResolvedValueOnce([]);
  connector.search = search.mockResolvedValueOnce([ley30]);

  expect(await runQuestion({ ...q, question: '¿Qué dice el artículo 9?' }, deps, emit))
    .toMatchObject({ kind: 'abstention', reason: 'sin_evidencia', candidates: [ley30] });
  expect(search).toHaveBeenCalledTimes(paso + 1);
});

test('una búsqueda sin resultados se relaja hasta encontrar la norma', async () => {
  const connector = boe();
  connector.search = vi.fn(async ({ textoPhrases }) => textoPhrases.length > 0 ? [] : lauResults);
  const { deps, emit } = setup(undefined, connector);
  const result = await createRunQuestion(deps)(q, emit);
  expect(result.kind).toBe('answer');
  expect(connector.search).toHaveBeenCalledTimes(2);
});

test('el esfuerzo del redactor es configurable y medium por defecto', async () => {
  const conDefecto = setup();
  await createRunQuestion(conDefecto.deps)(q, conDefecto.emit);
  expect(conDefecto.complete).toHaveBeenLastCalledWith(expect.objectContaining({ system: WRITER_SYSTEM, effort: 'medium' }));
  const alto = setup();
  await createRunQuestion({ ...alto.deps, esfuerzoRedactor: 'high' })(q, alto.emit);
  expect(alto.complete).toHaveBeenLastCalledWith(expect.objectContaining({ system: WRITER_SYSTEM, effort: 'high' }));
});

test('el pipeline usa Sonnet solo para redactar y mantiene Haiku para planificar y verificar', async () => {
  const { deps, emit } = setup();
  const env = {
    NODE_ENV: 'test' as const, LLM_PROVIDER: 'anthropic', LLM_MODEL: 'claude-haiku-5-5', LLM_REDACTOR_MODEL: 'claude-sonnet-5-5',
    ANTHROPIC_PRICE_IN_EUR_PER_MTOK: '1', ANTHROPIC_PRICE_OUT_EUR_PER_MTOK: '5', ANTHROPIC_BUDGET_EUR: '10',
    ANTHROPIC_REDACTOR_PRICE_IN_EUR_PER_MTOK: '2', ANTHROPIC_REDACTOR_PRICE_OUT_EUR_PER_MTOK: '10',
  };
  const fragmento = 'por las partes. Si esta fuera inferior a cinco años';
  const create = vi.fn<AnthropicClient['messages']['create']>().mockImplementation(async ({ system }) => {
    const prompt = typeof system === 'string' ? system : system?.[0]?.text;
    const text = prompt === PLANNER_SYSTEM ? JSON.stringify(plan) : prompt === WRITER_SYSTEM ? draft :
      JSON.stringify({ responde: true, refs: ['E1'], motivo: 'Aporta el plazo', fragmento });
    return { content: [{ type: 'text', text, citations: null }], stop_reason: 'end_turn', stop_details: null,
      usage: { input_tokens: 1000, output_tokens: 500 } };
  });
  const client = { messages: { create }, beta: { messages: { create: vi.fn() } } };
  const spend = createMemorySpendStore();
  const llm = createProvider(env, { spend, client });
  const llmRedactor = createProvider(env, { spend, client, general: llm }, 'redactor');
  const result = await createRunQuestion({ ...deps, llm, llmRedactor, verificador: true })(q, emit);
  expect(result.kind).toBe('answer');
  expect(create.mock.calls.map(([request]) => request.model)).toEqual([
    'claude-haiku-5-5', 'claude-haiku-5-5', 'claude-sonnet-5-5',
  ]);
});

const invalido = 'Intento de orden de artículos inválido';
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const historica = parseIsoDate('2015-01-02');
const redaccion = (text: string, fechaVigencia = historica) => ({
  idNorma: 'reforma', fechaVigencia, fechaPublicacion: historica, text,
});
const muestra = (blockId: string, titulo = 'Artículo 1', text = 'La vivienda en régimen de alquiler.') => ({
  source: 'boe' as const, normaId: lau.id, blockId, titulo, versions: [redaccion(text)],
});

const mixta = { source: 'boe', tituloWords: ['Protección de Río'], textoPhrases: ['caudal'] } satisfies SearchPlan['searches'][number];
const principal = { ...lau, id: 'principal', titulo: 'Ley de PROTECCIÓN del rio, reformada' };
const secundaria = { ...lau, id: 'secundaria', titulo: 'Reglamento complementario' };
const tercera = { ...lau, id: 'tercera', titulo: 'Reglamento adicional' };

function busquedaMixta(searches: SearchPlan['searches'] = [mixta]) {
  const { deps, emit, complete, connector } = setup();
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, searches }));
  const search = vi.fn<SourceConnector['search']>().mockResolvedValue([]);
  connector.search = search;
  connector.getMetadata = vi.fn(async (id: string) => ({ ...lau, id }));
  connector.getFullText = vi.fn(async (id: string) =>
    Array.from({ length: id === secundaria.id ? 8 : 1 }, (_, i) => ({ ...muestra(`bloque${i}`), normaId: id })));
  const eventos = () => emit.mock.calls.map(([evento]) => evento);
  const candidatas = () => eventos().filter(e => e.type === 'candidata').map(e => e.normaId);
  return { deps, emit, complete, connector, search, eventos, candidatas };
}

test('la primera por título entra antes de que la mixta agote las ocho evidencias', async () => {
  const { deps, emit, complete, search, eventos } = busquedaMixta();
  const mixtas = [Object.freeze(secundaria)];
  const titulo = [Object.freeze(principal), tercera];
  Object.freeze(mixtas);
  Object.freeze(titulo);
  search.mockResolvedValueOnce(mixtas).mockResolvedValueOnce(titulo);
  await runQuestion(q, deps, emit);
  expect(eventos().filter(e => e.type === 'evidencia').map(e => e.normaId))
    .toEqual([principal.id, ...Array(7).fill(secundaria.id)]);
  expect(search.mock.calls).toEqual([
    [{ tituloWords: mixta.tituloWords, textoPhrases: ['caudal'] }, 3],
    [{ tituloWords: mixta.tituloWords, textoPhrases: [] }, 3],
  ]);
  expect(eventos().slice(1, 4)).toEqual([
    { type: 'searching', source: 'boe', terms: 'Protección de Río caudal' },
    { type: 'searching', source: 'boe', terms: 'Protección de Río' },
    { type: 'candidata', normaId: principal.id },
  ]);
  expect(complete).toHaveBeenCalledTimes(2);
});

test('tras quitar una frase antepone la primera y conserva ambas mixtas en orden', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta([
    { ...mixta, tituloWords: ['plan', 'DEL', 'río'], textoPhrases: ['caudal', 'nivel'] },
  ]);
  search.mockResolvedValueOnce([]).mockResolvedValueOnce([tercera, secundaria])
    .mockResolvedValueOnce([{ ...principal, titulo: 'Plan local. Plan de RÍO' }]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls.map(([consulta]) => consulta.textoPhrases)).toEqual([['caudal', 'nivel'], ['caudal'], []]);
  expect(candidatas()).toEqual([principal.id, tercera.id, secundaria.id]);
});

test.each([
  ['dispersas', 'Protección especial del río'],
  ['parcial al final', 'Protección de ríos'],
  ['parcial al inicio', 'Desprotección del río'],
  ['permutadas', 'Río de protección'],
  ['incompletas', 'Protección'],
  ['sin palabras', '...'],
])('no adelanta una norma por palabras %s ni mira la segunda', async (_, titulo) => {
  const { deps, emit, search, candidatas } = busquedaMixta();
  search.mockResolvedValueOnce([secundaria]).mockResolvedValueOnce([{ ...tercera, titulo }, principal]);
  await runQuestion(q, deps, emit);
  expect(search).toHaveBeenCalledTimes(2);
  expect(candidatas()).toEqual([secundaria.id]);
});

test('si ya estaba segunda por id, la deja en su sitio y conserva sus metadatos mixtos', async () => {
  const { deps, emit, search, candidatas, connector } = busquedaMixta();
  const existente = { ...principal, titulo: 'Ficha mixta' };
  connector.getFullText = async () => [];
  search.mockResolvedValueOnce([tercera, existente]).mockResolvedValueOnce([principal]);
  expect(await runQuestion(q, deps, emit)).toMatchObject({ candidates: [tercera, existente] });
  expect(candidatas()).toEqual([tercera.id, principal.id]);
});

test.each([
  { tituloWords: ['de', 'del río'], textoPhrases: ['caudal'] },
  { tituloWords: ['¿?', '...'], textoPhrases: ['caudal'] },
  { tituloWords: ['nivel', 'río'], textoPhrases: [] },
  { tituloWords: ['nivel', 'río'], textoPhrases: [' ', '¿?!'] },
  { tituloWords: ['nivel', 'río'], textoPhrases: ['de DEL'] },
  { tituloWords: ['nivel', 'río'], textoPhrases: ['de', 'del'] },
])('sin suficiente título o texto significativo solo usa la mixta $tituloWords / $textoPhrases', async consulta => {
  const { deps, emit, search } = busquedaMixta([{ ...mixta, ...consulta }]);
  search.mockResolvedValueOnce([secundaria]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls).toEqual([[consulta, 3]]);
});

test('con tres mixtas no adelanta el título', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta();
  search.mockResolvedValueOnce([tercera, principal, secundaria]);
  await runQuestion(q, deps, emit);
  expect(search).toHaveBeenCalledTimes(1);
  expect(candidatas()).toEqual([tercera.id, principal.id, secundaria.id]);
});

test('sin mixtas mantiene el orden normal, incluso al trasladar una palabra del título', async () => {
  const tituloWords = ['nivel', 'río', 'norte'];
  const textoPhrases = ['caudal', 'alto'];
  const { deps, emit, search } = busquedaMixta([{ ...mixta, tituloWords, textoPhrases }]);
  search.mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([]).mockResolvedValueOnce([secundaria]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls).toEqual([
    [{ tituloWords, textoPhrases }, 3],
    [{ tituloWords, textoPhrases: ['caudal'] }, 3],
    [{ tituloWords, textoPhrases: [] }, 3],
    [{ tituloWords: ['nivel', 'río'], textoPhrases: ['norte'] }, 3],
  ]);
});

test('sin evidencia reutiliza toda la lista por título una sola vez, después de las demás frases', async () => {
  const { deps, emit, search, eventos, connector } = busquedaMixta([{ ...mixta, textoPhrases: ['nivel', 'alto'] }]);
  connector.getFullText = async () => [];
  const ultima = { ...tercera, id: 'última' };
  const otra = { ...tercera, id: 'otra' };
  search.mockResolvedValueOnce([secundaria]).mockResolvedValueOnce([principal, otra, ultima, { ...tercera, id: 'extra' }])
    .mockResolvedValueOnce([tercera, secundaria]);
  const tried = ['Protección de Río nivel alto', 'Protección de Río', 'Protección de Río nivel']
    .map(terms => ({ source: 'boe', terms }));
  expect(await runQuestion(q, deps, emit)).toMatchObject({
    reason: 'sin_evidencia', tried, candidates: [principal, secundaria, tercera, otra, ultima],
  });
  expect(search.mock.calls.map(([consulta]) => consulta.textoPhrases)).toEqual([['nivel', 'alto'], [], ['nivel']]);
  expect(eventos().filter(e => e.type === 'searching')).toEqual(tried.map(intento => ({ type: 'searching', ...intento })));
});

test('el resultado vacío por título también se reutiliza sin repetir búsqueda ni evento', async () => {
  const { deps, emit, search, eventos, connector } = busquedaMixta();
  connector.getFullText = async () => [];
  search.mockResolvedValueOnce([secundaria]);
  expect(await runQuestion(q, deps, emit)).toMatchObject({ reason: 'sin_evidencia', candidates: [secundaria] });
  expect(search).toHaveBeenCalledTimes(2);
  expect(eventos().filter(e => e.type === 'searching')).toHaveLength(2);
});

test('cada búsqueda tiene su complemento y el límite global corta antes de la sexta candidata', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta([mixta, mixta, mixta]);
  deps.maxEvidence = 20;
  const cuarta = { ...principal, id: 'cuarta' };
  const quinta = { ...principal, id: 'quinta' };
  search.mockResolvedValueOnce([tercera, secundaria]).mockResolvedValueOnce([principal])
    .mockResolvedValueOnce([quinta, { ...tercera, id: 'sexta' }]).mockResolvedValueOnce([cuarta]);
  await runQuestion(q, deps, emit);
  expect(candidatas()).toEqual([principal.id, tercera.id, secundaria.id, cuarta.id, quinta.id]);
  expect(search).toHaveBeenCalledTimes(4);
});

test('maxEvidence detiene las mixtas y las siguientes búsquedas tras el primer resultado por título', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta([mixta, mixta]);
  deps.maxEvidence = 1;
  search.mockResolvedValueOnce([secundaria]).mockResolvedValueOnce([principal]);
  await runQuestion(q, deps, emit);
  expect(candidatas()).toEqual([principal.id]);
  expect(search).toHaveBeenCalledTimes(2);
});

test.each([true, false])('el fallo por título se observa una vez y respeta la evidencia mixta (%s)', async util => {
  const { deps, emit, search, connector, eventos } = busquedaMixta();
  const observar = vi.fn();
  deps.observarFalloBusquedaEval = observar;
  if (!util) connector.getFullText = async () => [];
  search.mockResolvedValueOnce([secundaria]).mockRejectedValueOnce(new SourceUnavailableError('boe', 503));
  const result = await runQuestion(q, deps, emit);
  if (!util) expect(result).toMatchObject({ reason: 'fuente_no_disponible', candidates: [secundaria] });
  expect(eventos().filter(e => e.type === 'evidencia')).toHaveLength(util ? 8 : 0);
  expect(search).toHaveBeenCalledTimes(2);
  expect(observar).toHaveBeenCalledExactlyOnceWith();
});

test('propaga errores inesperados del complemento antes de leer candidatas', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta();
  const error = Error('fallo inesperado');
  search.mockResolvedValueOnce([secundaria]).mockRejectedValueOnce(error);
  await expect(runQuestion(q, deps, emit)).rejects.toThrow(/^Error interno del pipeline$/);
  expect(candidatas()).toEqual([]);
});

test('con tope cero conserva las mixtas sin anteponer ni leer normas', async () => {
  const { deps, emit, search, connector } = busquedaMixta();
  deps.maxEvidence = 0;
  search.mockResolvedValueOnce([secundaria]).mockResolvedValueOnce([principal]);
  expect(await runQuestion(q, deps, emit)).toMatchObject({ candidates: [secundaria, principal] });
  expect(connector.getFullText).not.toHaveBeenCalled();
});

test('la secuencia acepta números y letras Unicode con signos entre palabras', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta([{ ...mixta, tituloWords: ['(ΔΕΛΤΑ).*42'] }]);
  search.mockResolvedValueOnce([secundaria]).mockResolvedValueOnce([{ ...principal, titulo: 'Sector δέλτα-42' }]);
  await runQuestion(q, deps, emit);
  expect(candidatas()).toEqual([principal.id, secundaria.id]);
});

test('el complemento solo se ofrece al BOE aunque otro conector resuelva la búsqueda', async () => {
  const { deps, emit, search, connector } = busquedaMixta();
  // El esquema público solo admite BOE. Simulamos un plan ya validado para otra fuente.
  const source = 'otra' as SourceConnector['source'];
  connector.source = source;
  deps.connectors.unshift(boe());
  const parse = vi.spyOn(planificador, 'parsePlan').mockReturnValueOnce({ ...plan, searches: [{ ...mixta, source }] });
  try {
    search.mockResolvedValueOnce([secundaria]);
    await runQuestion(q, deps, emit);
    expect(search).toHaveBeenCalledTimes(1);
  } finally {
    parse.mockRestore();
  }
});

test('un fallo del complemento permite todavía relajar frases sin volver a consultar el título', async () => {
  const { deps, emit, search, connector, candidatas } = busquedaMixta([{ ...mixta, textoPhrases: ['nivel', 'alto'] }]);
  connector.getFullText = async id => id === tercera.id ? [{ ...muestra('uno'), normaId: id }] : [];
  search.mockResolvedValueOnce([secundaria]).mockRejectedValueOnce(new SourceUnavailableError('boe', 503))
    .mockResolvedValueOnce([tercera]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls.map(([consulta]) => consulta.textoPhrases)).toEqual([['nivel', 'alto'], [], ['nivel']]);
  expect(candidatas()).toEqual([secundaria.id, tercera.id]);
});

test('si una sola mixta aporta evidencia, no pasa a la siguiente frase aunque quede cupo', async () => {
  const { deps, emit, search, candidatas } = busquedaMixta([{ ...mixta, textoPhrases: ['nivel', 'alto'] }]);
  search.mockResolvedValueOnce([tercera]).mockResolvedValueOnce([]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls.map(([consulta]) => consulta.textoPhrases)).toEqual([['nivel', 'alto'], []]);
  expect(candidatas()).toEqual([tercera.id]);
});

test.each([
  { caso: 'solo en el título, no corta la relajación', mixtas: [secundaria], nuevas: [tercera.id] },
  { caso: 'también en la mixta, sigue contando como útil', mixtas: [secundaria, principal], nuevas: [] },
])('con una evidencia previa de la principal y siete plazas libres, si aparece $caso', async ({ mixtas, nuevas }) => {
  const { deps, emit, search, connector, candidatas, eventos } = busquedaMixta([secondSearch, mixta]);
  connector.getFullText = vi.fn(async (id: string) =>
    id === secundaria.id ? [] : [{ ...muestra('uno'), normaId: id }]);
  // La segunda también coincide, pero solo puede entrar en el paso ordinario por título.
  search.mockResolvedValueOnce([principal]).mockResolvedValueOnce(mixtas)
    .mockResolvedValueOnce([principal, { ...tercera, titulo: principal.titulo }]);
  await runQuestion(q, deps, emit);
  expect(search.mock.calls).toEqual([
    [{ tituloWords: secondSearch.tituloWords, textoPhrases: secondSearch.textoPhrases }, 3],
    [{ tituloWords: mixta.tituloWords, textoPhrases: mixta.textoPhrases }, 3],
    [{ tituloWords: mixta.tituloWords, textoPhrases: [] }, 3],
  ]);
  expect(eventos().filter(e => e.type === 'searching')).toHaveLength(3);
  expect(candidatas()).toEqual([principal.id, secundaria.id, ...nuevas]);
  expect(connector.getFullText).toHaveBeenCalledTimes(2 + nuevas.length);
  expect(eventos().filter(e => e.type === 'evidencia').map(e => e.normaId)).toEqual([principal.id, ...nuevas]);
});

test('la evidencia de otra búsqueda no impide recorrer las tres primeras del título en su turno', async () => {
  const { deps, emit, search, connector, candidatas } = busquedaMixta([secondSearch, mixta]);
  connector.getFullText = async id => id === principal.id ? [{ ...muestra('uno'), normaId: id }] : [];
  const ultima = { ...tercera, id: 'última' };
  search.mockResolvedValueOnce([principal]).mockResolvedValueOnce([secundaria])
    .mockResolvedValueOnce([tercera, secundaria, ultima, { ...tercera, id: 'extra' }]);
  await runQuestion(q, deps, emit);
  expect(search).toHaveBeenCalledTimes(3);
  expect(candidatas()).toEqual([principal.id, secundaria.id, tercera.id, ultima.id]);
});

function ensayo() {
  const { deps, emit, complete, connector } = setup();
  const bloques = [muestra('primero'), muestra('a1-2', 'Artículo 15 ter'), muestra('firma')];
  connector.getFullText = async () => bloques;
  deps.maxEvidence = 1;
  return { deps, emit, complete, connector, bloques };
}

test('la preferencia decide el empate antes del corte, sin cambiar el control ni los objetos originales', async () => {
  const ejecutar = async (preferencias?: string[]) => {
    const { deps, emit, complete, connector, bloques } = ensayo();
    const antes = structuredClone(bloques);
    const ordenar = vi.fn(async () => preferencias ?? []);
    if (preferencias) deps.ordenArticulosEval = ordenar;
    const final = await runQuestion(q, deps, emit);
    expect(bloques).toStrictEqual(antes);
    expect(ordenar).toHaveBeenCalledTimes(preferencias ? 1 : 0);
    const eventos = emit.mock.calls.flat();
    return { final, eventos, peticiones: JSON.stringify(complete.mock.calls).replace(/id=\\"[a-f0-9]{8}/g, "id"), consultas: vi.mocked(connector.search).mock.calls };
  };
  const control = await ejecutar();
  expect(await ejecutar([])).toStrictEqual(control);
  const ids = (e: typeof control) => e.eventos.filter(v => v.type === 'evidencia').map(v => v.blockId);
  expect(ids(control)).toEqual(['primero']);
  expect(ids(await ejecutar(['a1-2']))).toEqual(['a1-2']);
});

test('proyecta el empate a fecha y el menor final posterior, sin compartir plan, bolsa ni redacción', async () => {
  const { deps, emit, complete, bloques } = ensayo();
  const text = '  Más\n vivienda con acento á y a\u0301. ';
  const elegida = redaccion(text);
  const hasta = parseIsoDate('2017-01-01');
  bloques[0]!.versions = [redaccion('futuro', today), { ...elegida, idNorma: 'a', text: 'z' }, elegida,
    redaccion('otra', hasta), redaccion('anterior', fechaA01)];
  const efectivo = { ...plan, refDate: historica };
  complete.mockResolvedValueOnce(JSON.stringify(efectivo));
  const observar = vi.fn(async () => {});
  deps.observarPlanEval = observar;
  deps.ordenArticulosEval = async entrada => {
    expect(observar).toHaveBeenCalledExactlyOnceWith(sha(JSON.stringify(efectivo)));
    expect(entrada).toStrictEqual({
      normaId: lau.id, refDate: historica, marcaFicha: lau.fechaActualizacion, copiaDerogada: false,
      anulada: false, fechaDerogacion: null,
      huellaFicha: sha(JSON.stringify(['boe', lau.id, lau.titulo, lau.rango, lau.ambito, lau.fechaVigencia,
        lau.vigenciaAgotada, null, false, lau.fechaActualizacion, lau.url, lau.urlEli, false])),
      keyTerms: plan.keyTerms, bolsa: [
        { blockId: 'primero', elegible: true, huellaRubrica: sha(JSON.stringify(['boe', lau.id, 'primero', 'Artículo 1'])),
          version: { idNorma: 'reforma', fechaVigencia: historica, fechaPublicacion: historica, hasta, huellaPasaje: sha(text) } },
        { blockId: 'a1-2', elegible: true, huellaRubrica: sha(JSON.stringify(['boe', lau.id, 'a1-2', 'Artículo 15 ter'])),
          version: { idNorma: 'reforma', fechaVigencia: historica, fechaPublicacion: historica, hasta: null, huellaPasaje: sha(bloques[1]!.versions[0]!.text) } },
      ],
    });
    entrada.huellaFicha = '';
    entrada.anulada = true;
    entrada.bolsa[0]!.elegible = false;
    entrada.bolsa[0]!.huellaRubrica = '';
    entrada.keyTerms.length = 0;
    entrada.bolsa[0]!.version!.idNorma = 'alteración';
    entrada.bolsa.reverse()[0]!.blockId = 'otro';
    return [];
  };
  await runQuestion({ ...q, question: 'Vivienda el 2015-01-02' }, deps, emit);
  expect(emit.mock.calls.flat()).toContainEqual(expect.objectContaining({
    type: 'evidencia', blockId: 'primero', idNorma: 'reforma', huellaPasaje: sha(text),
  }));
  expect(complete.mock.calls[1]![0].messages[0]!.content).toContain(text.trim());
});

test('el empate literal entre bloques lo decide el número de términos que casan por palabras (A2d)', async () => {
  const { deps, emit, connector } = setup();
  // Ambos casan literalmente solo «vivienda»; el segundo casa además «plazo mínimo» como «plazos mínimos».
  const solo = muestra('solo', 'Artículo 1', 'La vivienda.');
  const mas = muestra('mas', 'Artículo 2', 'La vivienda y los plazos mínimos.');
  connector.getFullText = async () => [solo, mas];
  deps.maxEvidence = 1;
  await runQuestion(q, deps, emit);
  expect(emit.mock.calls.flat().filter(e => e.type === 'evidencia').map(e => e.blockId)).toEqual(['mas']);
});

test('A2d no mete un bloque que solo casa por palabras, sin ningún término literal', async () => {
  const { deps, emit, connector } = setup();
  const literal = muestra('literal', 'Artículo 1', 'La vivienda.');
  const palabras = muestra('palabras', 'Artículo 2', 'Los plazos mínimos.');
  connector.getFullText = async () => [literal, palabras];
  await runQuestion(q, deps, emit);
  expect(emit.mock.calls.flat().filter(e => e.type === 'evidencia').map(e => e.blockId)).toEqual(['literal']);
});

test('respeta número explícito, sufijo y pregunta autónoma incluso con términos vacíos', async () => {
  for (const [question, ids] of [['Artículo 1', ['primero']], ['Otra', ['a1-2']], ['Artículo 8', []]] as const) {
    const { deps, complete, emit } = ensayo();
    complete.mockResolvedValueOnce(JSON.stringify({ ...plan, standaloneQuestion: 'Artículo 15 ter', keyTerms: [] }));
    const ordenar = vi.fn<NonNullable<RunDeps['ordenArticulosEval']>>(async () => []);
    await runQuestion({ ...q, question }, { ...deps, ordenArticulosEval: ordenar }, emit);
    expect(ordenar).toHaveBeenCalledTimes(1);
    expect(ordenar.mock.calls[0]![0].bolsa.map(b => b.blockId)).toEqual(ids);
  }
});

test('omite futuro, blanco y suprimido, conserva el resto y comparte el tope entre normas homónimas', async () => {
  const { deps, connector, emit, bloques } = ensayo();
  const futura = muestra('futura');
  futura.versions = [redaccion('no', parseIsoDate('2099-01-01'))];
  const base = [futura, muestra('blanco', undefined, '   '), muestra('baja', undefined, 'Artículo 1 (Suprimido)'), ...bloques];
  connector.search = async () => [lau, ley30];
  connector.getMetadata = async id => ({ ...lau, id });
  connector.getFullText = async id => id === lau.id ? base : bloques.map(b => ({ ...b, normaId: id }));
  const ordenar = vi.fn<NonNullable<RunDeps['ordenArticulosEval']>>(async entrada => {
    expect(entrada.keyTerms).toEqual(plan.keyTerms);
    entrada.keyTerms.pop();
    if (entrada.normaId === ley30.id) return ['a1-2'];
    expect(entrada.bolsa[0]!.version).toBeNull();
    return ['baja', 'futura'];
  });
  await runQuestion({ ...q, question: 'Artículos 1 y 15 ter' }, { ...deps, ordenArticulosEval: ordenar, maxEvidence: 3 }, emit);
  expect(ordenar).toHaveBeenCalledTimes(2);
  expect(ordenar.mock.calls.map(([e]) => e.bolsa.map(b => b.elegible)))
    .toEqual([[false,false,false,true,true],[true,true]]);
  expect(ordenar.mock.calls[1]![0].bolsa).toHaveLength(2);
  const eventos = emit.mock.calls.flat();
  expect(eventos.filter(e => e.type === 'fetching').map(e => e.blockId)).toEqual(['baja','futura','blanco','primero','a1-2','a1-2']);
  expect(eventos.filter(e => e.type === 'evidencia').map(e => [e.normaId,e.blockId])).toEqual([
    [lau.id,'primero'], [lau.id,'a1-2'], [ley30.id,'a1-2'],
  ]);
});

test.each([true, false])('aplica las guardas de anulación y derogación sin fecha, anulada=%s', async anulada => {
  const { deps, connector, emit } = ensayo();
  connector.getMetadata = async () => ({ ...lau, anulada, derogada: true });
  const ordenar = vi.fn<NonNullable<RunDeps['ordenArticulosEval']>>(async () => ['primero']);
  const final = await runQuestion(q, { ...deps, ordenArticulosEval: ordenar }, emit);
  expect(ordenar.mock.calls[0]![0].copiaDerogada).toBe(true);
  expect(final).toMatchObject({ reason: 'sin_evidencia', message: anulada
    ? 'No he encontrado evidencia vigente suficiente para responder.' : 'El BOE señala una norma derogada sin fecha de derogación.' });
});

test.each([['otro'], ['firma'], ['primero','primero'], [''], [' '], [1], [null], [], ['primero', 'otro']].map(ids => ({ ids })))(
  'rechaza antes de recorrer preferencias mal formadas $ids', async ({ ids }) => {
    const { deps, emit, complete } = ensayo();
    deps.ordenArticulosEval = async () => (ids.length ? ids : 'primero') as string[];
    await expect(runQuestion(q, deps, emit)).rejects.toThrow(invalido);
    expect(complete).toHaveBeenCalledTimes(1);
    expect(emit.mock.calls.flat().some(e => e.type === 'fetching')).toBe(false);
  });

test.each(['duplicado','ajeno','ficha'])('rechaza la base inválida por %s antes de ordenar', async tipo => {
  const { deps, bloques, emit, connector } = ensayo();
  if (tipo === 'duplicado') bloques.push(bloques[0]!);
  if (tipo === 'ajeno') bloques[0]!.normaId = ley30.id;
  if (tipo === 'ficha') connector.getMetadata = async () => ley30;
  const ordenar = vi.fn(async () => []);
  await expect(runQuestion(q, { ...deps, ordenArticulosEval: ordenar }, emit)).rejects.toThrow(invalido);
  expect(ordenar).not.toHaveBeenCalled();
});

test('comunica null solo al no precisar fecha y no ordena', async () => {
  const { deps, emit } = ensayo();
  const observarPlanEval = vi.fn();
  const ordenArticulosEval = vi.fn();
  expect(await runQuestion(consultaA01, { ...deps, observarPlanEval, ordenArticulosEval }, emit)).toMatchObject({ reason: 'fecha_por_precisar' });
  expect(observarPlanEval).toHaveBeenCalledExactlyOnceWith(null);
  expect(ordenArticulosEval).not.toHaveBeenCalled();
});

test('entrega una copia propia del plan efectivo, sin otras claves y junto a la huella', async () => {
  const efectivo = {
    ...plan, keyTerms: ['b', 'a', 'b'], standaloneQuestion: 'Pregunta autónoma',
    searches: [{ source: 'boe', tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: ['plazo', 'plazo'] },
      { source: 'boe', tituloWords: [], textoPhrases: ['fianza'] }],
  };
  const montar = () => setup(system => system === PLANNER_SYSTEM ? JSON.stringify(efectivo) : draft);
  const control = montar();
  await runQuestion(q, control.deps, control.emit);
  const { deps, emit, connector } = montar();
  const huella = vi.fn();
  const capturas: unknown[] = [];
  deps.observarPlanEval = huella;
  deps.observarPlanEfectivoEval = capturado => {
    capturas.push(structuredClone(capturado));
    capturado.keyTerms.length = 0;
    capturado.searches[0]!.tituloWords.push('alterado');
    capturado.searches.pop();
    capturado.standaloneQuestion = 'alterada';
  };
  await runQuestion(q, deps, emit);
  expect(capturas).toStrictEqual([{
    keyTerms: ['b', 'a', 'b'], standaloneQuestion: 'Pregunta autónoma',
    searches: [{ source: 'boe', tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: ['plazo', 'plazo'] },
      { source: 'boe', tituloWords: [], textoPhrases: ['fianza'] }],
  }]);
  expect(Object.keys(capturas[0]!)).toEqual(['keyTerms', 'standaloneQuestion', 'searches']);
  expect(huella).toHaveBeenCalledExactlyOnceWith(sha(JSON.stringify(efectivo)));
  expect(vi.mocked(connector.search).mock.calls).toStrictEqual(vi.mocked(control.connector.search).mock.calls);
  expect(vi.mocked(connector.search).mock.calls[0]).toStrictEqual(
    [{ tituloWords: ['arrendamientos', 'urbanos'], textoPhrases: ['plazo', 'plazo'] }, 3]);
  expect(emit.mock.calls).toStrictEqual(control.emit.mock.calls);
});

test('el plan de respaldo también se entrega una vez y la captura no cambia llamadas, eventos ni respuesta', async () => {
  const ejecutar = async (observar?: RunDeps['observarPlanEfectivoEval']) => {
    const { deps, emit, complete } = setup(system => system === PLANNER_SYSTEM ? 'basura' : draft);
    const final = await runQuestion(q, { ...deps, observarPlanEfectivoEval: observar }, emit);
    const peticiones = JSON.stringify(complete.mock.calls).replace(/id=\\"[a-f0-9]{8}/g, 'id');
    return { final, eventos: emit.mock.calls, peticiones, llamadas: complete.mock.calls.length };
  };
  const observar = vi.fn();
  const control = await ejecutar();
  expect(await ejecutar(observar)).toStrictEqual(control);
  expect(control.llamadas).toBe(3);
  const { keyTerms, standaloneQuestion, searches } = defaultPlan(q.question, today);
  expect(observar).toHaveBeenCalledExactlyOnceWith({ keyTerms, standaloneQuestion, searches });
});

test('sin fecha precisa no entrega el plan', async () => {
  const { deps, emit } = setup();
  const observarPlanEfectivoEval = vi.fn();
  expect(await runQuestion(consultaA01, { ...deps, observarPlanEfectivoEval }, emit)).toMatchObject({ reason: 'fecha_por_precisar' });
  expect(observarPlanEfectivoEval).not.toHaveBeenCalled();
});

test.each(['ordenArticulosEval','observarPlanEval','observarPlanEfectivoEval'] as const)('aísla fallos síncronos y asíncronos de %s', async nombre => {
  const fallo = () => { throw new BudgetExceededError('privado'); };
  for (const callback of [fallo, async () => fallo()]) {
    const { deps, emit, complete, connector } = ensayo();
    deps[nombre] = callback;
    await expect(runQuestion(q, deps, emit)).rejects.toThrow(new Error(invalido));
    expect(complete).toHaveBeenCalledTimes(1);
    expect(connector.search).toHaveBeenCalledTimes(Number(nombre === 'ordenArticulosEval'));
  }
});

test('rechaza un identificador en blanco incluso si nadie lo prefiere', async () => {
  const { deps, bloques, emit } = ensayo();
  bloques[0]!.blockId = '  ';
  await expect(runQuestion(q, { ...deps, ordenArticulosEval: async () => [] }, emit)).rejects.toThrow(invalido);
});

test('la siguiente vigencia es la mínima aunque el conector entregue los cambios en orden creciente', async () => {
  const { deps, bloques, emit, complete } = ensayo();
  const hasta = parseIsoDate('2017-01-01');
  bloques[0]!.versions.push(redaccion('segunda', hasta), redaccion('tercera', today));
  complete.mockResolvedValueOnce(JSON.stringify({ ...plan, refDate: historica }));
  const ordenar = vi.fn<NonNullable<RunDeps['ordenArticulosEval']>>(async () => []);
  await runQuestion({ ...q, question: 'Vivienda el 2015-01-02' }, { ...deps, ordenArticulosEval: ordenar }, emit);
  expect(ordenar.mock.calls[0]![0].bolsa[0]!.version!.hasta).toBe(hasta);
});

test.each([
  [false, null, false, true], [true, null, false, false], [false, null, true, false],
  [false, historica, false, false], [false, today, false, false],
  [false, parseIsoDate('2026-12-12'), true, true],
] as const)('elegibilidad y eventos con anulación %s, baja %s y copia derogada %s', async (anulada, fechaDerogacion, derogada, admite) => {
  const { deps, connector, emit, bloques } = ensayo();
  const ficha = { ...lau, anulada, fechaDerogacion, derogada };
  const vacio = muestra('vacio');
  vacio.versions = [];
  const base = [vacio, ...[' ', 'Artículo 1 (Derogado)', 'Artículo 1 (Suprimido)', 'Artículo 1 (Sin contenido)']
    .map((texto,i) => muestra('b' + i, undefined, texto)), ...bloques];
  connector.getMetadata = vi.fn(async () => ficha);
  connector.getFullText = vi.fn(async () => base);
  const ordenar = vi.fn<NonNullable<RunDeps['ordenArticulosEval']>>(async () => []);
  const pregunta = { ...q, question: 'Artículo 1' };
  const ordinario = await runQuestion(pregunta, deps, emit);
  const eventos = emit.mock.calls.flat();
  expect(ordenar).not.toHaveBeenCalled();
  emit.mockClear();
  expect(await runQuestion(pregunta, { ...deps, ordenArticulosEval: ordenar }, emit)).toStrictEqual(ordinario);
  expect(emit.mock.calls.flat()).toStrictEqual(eventos);
  expect(connector.getMetadata).toHaveBeenCalledTimes(2);
  expect(connector.getFullText).toHaveBeenCalledTimes(2);
  const entrada = ordenar.mock.calls[0]![0];
  expect(entrada).toMatchObject({ anulada, fechaDerogacion, copiaDerogada: derogada });
  expect(entrada.bolsa.map(b => b.elegible)).toEqual([false,false,false,false,false,admite]);
  expect(entrada.bolsa.map(b => Boolean(b.version))).toEqual([false,true,true,true,true,true]);
  expect(entrada.bolsa.filter(b => b.elegible).map(b => b.blockId))
    .toEqual(eventos.filter(e => e.type === 'evidencia').map(e => e.blockId));
  if (derogada && !fechaDerogacion) expect(eventos.filter(e => e.type === 'fetching')).toHaveLength(1);
});

test('espera una notificación sin datos por búsqueda fallida y aísla errores del observador', async () => {
  for (const modo of ['lanza','rechaza','ok']) {
    const { deps, connector, emit } = ensayo();
    vi.mocked(connector.search).mockRejectedValueOnce(new SourceUnavailableError('boe',503));
    const fallo = () => { throw Error('mensaje privado'); };
    const observar = vi.fn(modo === 'lanza' ? fallo : async () => {
      await Promise.resolve();
      if (modo === 'rechaza') fallo();
    });
    const promesa = runQuestion(q, { ...deps, observarFalloBusquedaEval: observar }, emit);
    if (modo === 'ok') await expect(promesa).resolves.toMatchObject({ reason: 'fuente_no_disponible' });
    else await expect(promesa).rejects.toThrow(invalido);
    expect(observar).toHaveBeenCalledExactlyOnceWith();
  }
});

test('valida la proyección de la ficha y la rúbrica antes de exponer la bolsa', async () => {
  for (const campo of ['url','titulo','source','derogada','fechaVigencia','rubrica','fuenteBloque']) {
    const { deps, connector, emit, bloques } = ensayo();
    connector.getMetadata = async () => Object.assign({}, lau, { [campo]: 123 });
    if (campo === 'rubrica') Object.assign(bloques[0]!, { titulo: null });
    if (campo === 'fuenteBloque') Object.assign(bloques[0]!, { source: 'otra' });
    const ordenar = vi.fn(async () => []);
    await expect(runQuestion(q, { ...deps, ordenArticulosEval: ordenar }, emit)).rejects.toThrow(invalido);
    expect(ordenar).not.toHaveBeenCalled();
  }
});

test('resuelve una vez cada miembro del ensayo y solo los recorridos en el chat', async () => {
  const resolver = vi.spyOn(vigencia, 'resolveVigencia');
  try {
    const { deps } = ensayo();
    // La auditoría de citas vuelve a comprobar la vigencia después de redactar.
    const hastaRedaccion: string[][] = [];
    const observar: EmitirEventoPipeline = e => {
      if (e.type === 'drafting') hastaRedaccion.push(resolver.mock.calls.map(([,b]) => b.blockId));
    };
    await runQuestion(q, deps, observar);
    resolver.mockClear();
    await runQuestion(q, { ...deps, ordenArticulosEval: async () => ['a1-2'] }, observar);
    expect(hastaRedaccion).toEqual([['primero'], ['primero','a1-2']]);
  } finally {
    resolver.mockRestore();
  }
});

const ceros = {
  sin_marcador: 0, ref_inexistente: 0, no_vigente: 0, sin_cita: 0,
  cita_no_literal: 0, cita_corta: 0, cifra_sin_respaldo: 0, implicacion: 0,
};

test.each([
  { texto: 'PRIVADO', frases: 1, retiradas: 1, motivos: { ...ceros, sin_marcador: 1 } },
  { texto: '«Cita PRIVADO inventada de longitud suficiente» [E1]', frases: 1, retiradas: 1,
    motivos: { ...ceros, cita_no_literal: 1 } },
  { texto: '', frases: 0, retiradas: 0, motivos: ceros },
  { texto: `PRIVADO\n\n${draft}\nPRIVADO`, frases: 3, retiradas: 2, motivos: { ...ceros, sin_marcador: 2 } },
  { texto: draft, frases: 1, retiradas: 0, motivos: ceros },
])('capturar retiradas conserva la interfaz pública para "$texto"', async ({ texto, frases, retiradas, motivos }) => {
  const script = (system: string) => system === PLANNER_SYSTEM ? JSON.stringify(plan) : texto;
  const base = setup(script);
  const control = await runQuestion(q, base.deps, base.emit);
  const { deps, emit, complete, connector } = setup(script);
  const propiedades = Object.getOwnPropertyDescriptors(emit);
  const canal = abrirRetiradas(emit);
  const final = await runQuestion(q, deps, emit);
  const datos = canal.cerrar(final);
  expect(Object.getOwnPropertyDescriptors(emit)).toStrictEqual(propiedades);
  expect(Reflect.ownKeys(final)).toStrictEqual(Reflect.ownKeys(control));
  expect(Object.getOwnPropertyDescriptors(final)).toStrictEqual(Object.getOwnPropertyDescriptors(control));
  expect(JSON.stringify(final)).toBe(JSON.stringify(control));
  expect(emit.mock.calls).toStrictEqual(base.emit.mock.calls);
  expect(emit.mock.calls.at(-1)).toStrictEqual([{ type: 'auditing', sentences: frases }]);
  // El delimitador de la evidencia incluye ocho dígitos aleatorios por redacción.
  const llamadas = (mock: typeof complete) => JSON.stringify(mock.mock.calls, (clave, valor) =>
    clave === 'content' && typeof valor === 'string'
      ? valor.replace(/(<\/?evidencia id=")[0-9a-f]{8}">/gu, '$1ID">') : valor);
  expect(llamadas(complete)).toBe(llamadas(base.complete));
  for (const metodo of ['search', 'getMetadata', 'getFullText'] as const) {
    expect(vi.mocked(connector[metodo]).mock.calls).toStrictEqual(vi.mocked(base.connector[metodo]).mock.calls);
  }
  if (texto === draft) {
    expect(final.kind).toBe('answer');
    expect(datos).toBeUndefined();
  } else {
    expect(final).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
    expect(datos).toStrictEqual({ origen: 'auditoria', frases, retiradas, motivos });
    expect(JSON.stringify(datos)).not.toContain('PRIVADO');
  }
});

test.each(['plan', 'implicacion', 'tecnico', 'invalida'])('retiradas ante %s', async caso => {
  const { deps, emit, complete } = setup();
  if (caso !== 'plan') complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce(`${draft}\nPRIVADO`);
  if (caso === 'invalida') complete.mockResolvedValueOnce('PRIVADO');
  else complete.mockRejectedValueOnce(caso === 'tecnico'
    ? new LlmUnavailableError('PRIVADO') : new LlmRefusalError('PRIVADO'));
  const canal = abrirRetiradas(emit);
  const final = await runQuestion(q, { ...deps, implicacion: true, failedRatioThreshold: 0.5 }, emit);
  const datos = canal.cerrar(final);
  expect(complete).toHaveBeenCalledTimes(caso === 'plan' ? 1 : 3);
  if (caso === 'tecnico' || caso === 'invalida') {
    expect(final).toMatchObject({ kind: 'abstention', reason: 'llm_no_disponible' });
    expect(datos).toBeUndefined();
  } else {
    expect(final).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
    expect(datos).toStrictEqual(caso === 'plan'
      ? { origen: 'rechazo', frases: null, retiradas: null, motivos: null }
      : { origen: 'rechazo', frases: 2, retiradas: 1, motivos: { ...ceros, sin_marcador: 1 } });
    expect(JSON.stringify(datos)).not.toContain('PRIVADO');
  }
});

test('cerrar con la redacción suspendida no transfiere sus retiradas a la reapertura', async () => {
  const { deps, emit, complete } = setup();
  const inicio = Promise.withResolvers<void>();
  const redaccion = Promise.withResolvers<string>();
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockImplementationOnce(() => {
    inicio.resolve();
    return redaccion.promise;
  });
  const anterior = abrirRetiradas(emit);
  const pendiente = runQuestion(q, deps, emit);
  await inicio.promise;
  expect(anterior.cerrar()).toBeUndefined();
  const nueva = abrirRetiradas(emit);
  complete.mockResolvedValueOnce(JSON.stringify(plan)).mockResolvedValueOnce('');
  const actual = await runQuestion(q, deps, emit);
  redaccion.resolve('PRIVADO');
  const tardia = await pendiente;
  expect(tardia).toMatchObject({ kind: 'abstention', reason: 'auditoria' });
  expect(anterior.cerrar(tardia)).toBeUndefined();
  expect(nueva.cerrar(actual)).toStrictEqual({ origen: 'auditoria', frases: 0, retiradas: 0, motivos: ceros });
});

const verificacionA9 = { responde: true, refs: ['E99', 'E2'], motivo: 'Artículo 9', fragmento: fragmentoVerificador };

async function seleccionar(observar?: RunDeps['observarSeleccionEval'], verificacion: object = verificacionA9) {
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos)).mockResolvedValueOnce(JSON.stringify(verificacion));
  const final = await runQuestion(q, { ...deps, verificador: true, ...(observar && { observarSeleccionEval: observar }) }, emit);
  const peticiones = JSON.stringify(complete.mock.calls).replace(/id=\\"[a-f0-9]{8}/g, 'id');
  return { final, emit, peticiones };
}

test('entrega la selección del verificador en el orden E1…En con la clave y la huella de cada bloque', async () => {
  const capturas: unknown[] = [];
  const { final, emit } = await seleccionar(seleccion => {
    capturas.push(structuredClone(seleccion));
    (seleccion as { blockId: string }[]).length = 0;
  });
  const a9 = emit.mock.calls.flat().find(e => e.type === 'evidencia' && e.blockId === 'a9');
  assert(a9?.type === 'evidencia');
  expect(capturas).toStrictEqual([[{ normaId: lau.id, blockId: 'a9', huellaPasaje: a9.huellaPasaje }]]);
  expect(final).toMatchObject({ kind: 'answer', evidence: [{ ref: 'E1', block: { blockId: 'a9' } }] });
});

test('observar la selección no cambia peticiones, eventos ni respuesta', async () => {
  const control = await seleccionar();
  const observada = await seleccionar(vi.fn());
  expect(observada.peticiones).toBe(control.peticiones);
  expect(observada.emit.mock.calls).toStrictEqual(control.emit.mock.calls);
  expect(observada.final).toStrictEqual(control.final);
});

test.each([
  ['el verificador apagado', false],
  ['el verificador sin respuesta', true],
])('no entrega selección con %s', async (_nombre, verificador) => {
  const observar = vi.fn();
  const { deps, emit, complete } = setup();
  complete.mockResolvedValueOnce(JSON.stringify(planConDosArticulos))
    .mockResolvedValueOnce(JSON.stringify({ responde: false, refs: [], motivo: 'Materia distinta', fragmento: '' }));
  await runQuestion(q, { ...deps, verificador, observarSeleccionEval: observar }, emit);
  expect(observar).not.toHaveBeenCalled();
});
