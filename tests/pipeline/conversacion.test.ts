// NUEVO-PORQUE: fija lo que cada etapa ve de una conversación con varios turnos (#0328), sin red.
import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { parseIsoDate } from '../../src/domain/types';
import { createFakeProvider } from '../../src/llm/fake';
import type { ChatMsg } from '../../src/llm/provider';
type Vista = { system: string; messages: ChatMsg[] };
import type { SearchPlan } from '../../src/pipeline/plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../../src/pipeline/prompts';
import { runQuestion, type RunDeps, type Turno } from '../../src/pipeline/run';
import { parseFullText, parseIndex, parseMetadata, parseSearch } from '../../src/sources/boe/parse';
import type { SourceConnector } from '../../src/sources/types';

const fixture = (name: string) => readFileSync(new URL(`../fixtures/boe/${name}`, import.meta.url), 'utf8');
const lau = parseMetadata(JSON.parse(fixture('lau-metadatos.json')));
const lauResults = parseSearch(JSON.parse(fixture('busqueda-lau.json'))).filter(({ id }) => id === lau.id);
const lauBlocks = parseFullText(lau.id, fixture('lau-texto.xml'));
const lauIndex = parseIndex(fixture('lau-indice.xml'));
const today = parseIsoDate('2026-12-11');
const cita = 'Según el art. 9 de la LAU, «por las partes. Si esta fuera inferior a cinco años» [E1]';

const boe: SourceConnector = {
  source: 'boe',
  search: async () => lauResults,
  getMetadata: async () => lau,
  getFullText: async () => lauBlocks,
  getIndex: async () => lauIndex,
  getBlock: async (_id, blockId) => lauBlocks.find(block => block.blockId === blockId)!,
};

function plan(standaloneQuestion: string, refDate: string): SearchPlan {
  return {
    standaloneQuestion, ambito: 'civil', refDate: parseIsoDate(refDate), normasCandidatas: [],
    searches: [{ source: 'boe', tituloWords: ['arrendamientos'], textoPhrases: ['plazo mínimo'] }],
    keyTerms: ['plazo mínimo', 'arrendamiento', 'vivienda'],
  };
}

/** Un planificador honrado: solo puede usar lo que el pipeline le enseña. */
function ensayar(planificar: (visto: string) => SearchPlan, opciones: Partial<RunDeps> = {}, borrador = cita) {
  const llamadas: Vista[] = [];
  const llm = createFakeProvider((request) => {
    llamadas.push(request);
    const visto = request.messages.map(({ content }) => content).join('\n');
    if (request.system === PLANNER_SYSTEM) return JSON.stringify(planificar(visto));
    return borrador;
  });
  const deps: RunDeps = { llm, connectors: [boe], today: () => today, failedRatioThreshold: 0.3, maxEvidence: 8, ...opciones };
  const vistoPor = (system: string) => llamadas.filter(l => l.system === system).map(l => l.messages.map(m => m.content).join('\n'));
  return { deps, emit: vi.fn(), vistoPor };
}

const relleno = 'Le cuento los antecedentes del piso con detalle. '.repeat(45);

test('#0328 una fecha de un turno del usuario tras el carácter 2000 llega al planificador y no fuerza «fecha por precisar»', async () => {
  expect(relleno.length).toBeGreaterThan(2000);
  const history: Turno[] = [
    { role: 'user', content: `${relleno}El contrato lo firmamos en 2021.` },
    { role: 'assistant', content: 'Entendido.' },
  ];
  const { deps, emit } = ensayar(visto => plan('¿Cuál era el plazo mínimo del alquiler en 2021?',
    visto.includes('2021') ? '2021-01-01' : today));

  const final = await runQuestion({ question: '¿Y cuál era el plazo mínimo?', history }, deps, emit);
  expect(final.kind === 'abstention' ? final.reason : final.kind).toBe('answer');
  expect(final).toMatchObject({ evidence: [{ refDate: '2021-01-01' }] });
});

test('#0328 una negación del usuario tras el carácter 2000 llega al planificador', async () => {
  const negacion = 'No firmamos contrato escrito.';
  const history: Turno[] = [{ role: 'user', content: `${relleno}${negacion}` }, { role: 'assistant', content: 'Entendido.' }];
  const { deps, emit, vistoPor } = ensayar(() => plan('¿Cuál es el plazo mínimo?', today));

  await runQuestion({ question: '¿Y el plazo mínimo?', history }, deps, emit);
  expect(vistoPor(PLANNER_SYSTEM)[0]).toContain(negacion);
});

test('#0331 el chat no confirma una premisa cuya cifra contradice su cita: quita solo el marcador', async () => {
  const question = '¿Es cierto que el plazo mínimo del alquiler de vivienda es de diez años?';
  const borrador = `Sí, la premisa es correcta: ${cita.charAt(0).toLowerCase()}${cita.slice(1)}`;
  const { deps, emit } = ensayar(() => plan(question, today), {}, borrador);

  expect(await runQuestion({ question, history: [] }, deps, emit)).toMatchObject({ kind: 'answer', text: cita });
});

test('#0331 una confirmación cuya cifra coincide con la cita se conserva', async () => {
  const question = '¿Es cierto que el plazo mínimo del alquiler de vivienda es de cinco años?';
  const borrador = `Sí, la premisa es correcta: ${cita.charAt(0).toLowerCase()}${cita.slice(1)}`;
  const { deps, emit } = ensayar(() => plan(question, today), {}, borrador);

  expect(await runQuestion({ question, history: [] }, deps, emit)).toMatchObject({ kind: 'answer', text: borrador });
});

test('sin-lsc-firma: si el planificador convierte una pregunta de hecho en una de deber, el chat se abstiene y lo explica', async () => {
  const question = '¿Firmaron las partes el contrato de alquiler? Solo tenemos un borrador sin firmas.';
  const { deps, emit, vistoPor } = ensayar(() => plan('¿Deben firmar las partes el contrato de arrendamiento?', today));

  const final = await runQuestion({ question, history: [] }, deps, emit);
  expect(final).toMatchObject({ kind: 'abstention', reason: 'sin_evidencia' });
  expect(final.kind === 'abstention' && final.message).toMatch(/^La pregunta pide un hecho de su caso, y la norma no puede acreditar si ocurrió/);
  expect(final.kind === 'abstention' && final.message).toMatch(/La norma encontrada regula lo que se exige, no si se cumplió: .+ \(Ley 29\/1994/);
  expect(vistoPor(WRITER_SYSTEM)).toEqual([]);
});

test('sin-lsc-firma: si la autónoma conserva la pregunta de hecho, el chat responde como siempre', async () => {
  const question = '¿Firmaron las partes el contrato de alquiler?';
  const { deps, emit } = ensayar(() => plan('¿Firmaron las partes el contrato de arrendamiento de vivienda?', today));

  expect(await runQuestion({ question, history: [] }, deps, emit)).toMatchObject({ kind: 'answer', text: cita });
});
