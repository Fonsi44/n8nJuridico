// NUEVO-PORQUE: coordina las búsquedas, la vigencia y la auditoría antes de entregar una respuesta.
import { auditDraft, type AuditResult } from '../core/audit';
import { resolveVigencia } from '../core/vigencia';
import type { Evidence, IsoDate, NormaMeta } from '../domain/types';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type ChatMsg, type LlmProvider } from '../llm/provider';
import { SourceUnavailableError, type SourceConnector } from '../sources/types';
import type { FinalAnswer, Intento, MotivoAbstencion, ProgressEvent, RunQuestion, Turno } from './contrato';
import { defaultPlan, parsePlan, PLAN_JSON_SCHEMA, type SearchPlan } from './plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM, writerUserMessage } from './prompts';
import { selectBlocks } from './select';
import { verificarEvidencia } from './verificador';

export type { FinalAnswer, Intento, MotivoAbstencion, ProgressEvent, RunQuestion, Turno };

export interface RunDeps {
  llm: LlmProvider;
  connectors: SourceConnector[];
  today: () => IsoDate;
  failedRatioThreshold: number;
  maxEvidence: number;
  verificador?: boolean;
  esfuerzoRedactor?: 'medium' | 'high';   // medium por defecto; high se mide antes de adoptarlo
}

const NOTICES = [
  'La consolidación del BOE solo refleja modificaciones y derogaciones expresas y tarda de 1 a 3 días en aplicar una modificación publicada. Cada cita muestra la fecha de su última actualización consolidada.',
  'El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.',
  'La herramienta no sustituye el asesoramiento profesional.',
];

const MESSAGES: Record<MotivoAbstencion, string> = {
  sin_evidencia: 'No he encontrado evidencia vigente suficiente para responder.',
  auditoria: 'La evidencia verificada no basta para respaldar la respuesta.',
  fuente_no_disponible: 'No he podido consultar el BOE.',
  llm_no_disponible: 'El modelo no responde.',
  presupuesto: 'Presupuesto de evaluación agotado.',
};

const NORMS_PER_SEARCH = 3;
const MAX_NORMS = 5;

interface SearchState {
  tried: Intento[];
  candidates: Map<string, { norma: NormaMeta; connector: SourceConnector }>;
}

async function makePlan(q: { question: string; history: Turno[] }, llm: LlmProvider, today: IsoDate): Promise<SearchPlan> {
  const messages: ChatMsg[] = q.history.slice(-6).map(({ role, content }) => ({ role, content: content.slice(0, 2000) }));
  messages.push({ role: 'user', content: `Hoy es ${today}.\n${q.question}` });
  const request = { system: PLANNER_SYSTEM, messages, maxTokens: 2000, effort: 'low', jsonSchema: PLAN_JSON_SCHEMA } as const;

  const first = parsePlan(await llm.complete(request), today);
  if (first !== null) return first;
  return parsePlan(await llm.complete(request), today) ?? defaultPlan(q.question, today);
}

type Consulta = { tituloWords: string[]; textoPhrases: string[] };

/** Consultas cada vez menos exigentes: sin las frases de una en una y, al final, con una sola palabra de título.
 *  La búsqueda del BOE une todo con «and»: un plan muy concreto no encuentra nada (primera prueba real, issue 0004). */
export function relajaciones(tituloWords: string[], textoPhrases: string[]): Consulta[] {
  const pasos: Consulta[] = [];
  for (let n = textoPhrases.length; n >= 0; n--) pasos.push({ tituloWords, textoPhrases: textoPhrases.slice(0, n) });
  if (tituloWords.length > 1) pasos.push({ tituloWords: tituloWords.slice(0, 1), textoPhrases: [] });
  return pasos.filter(({ tituloWords: t, textoPhrases: f }) => t.length + f.length > 0);
}

async function buscarRelajando(connector: SourceConnector, consulta: Consulta) {
  for (const paso of relajaciones(consulta.tituloWords, consulta.textoPhrases)) {
    const results = await connector.search(paso, NORMS_PER_SEARCH);
    if (results.length > 0) return results;
  }
  return [];
}

async function findCandidates(
  plan: SearchPlan, connectors: SourceConnector[], state: SearchState, emit: (e: ProgressEvent) => void,
): Promise<boolean> {
  let available = false;
  for (const { source, tituloWords, textoPhrases } of plan.searches) {
    if (state.candidates.size >= MAX_NORMS) break;

    const terms = [...tituloWords, ...textoPhrases].join(' ');
    state.tried.push({ source, terms });
    emit({ type: 'searching', source, terms });

    const connector = connectors.find(connector => connector.source === source);
    if (!connector) continue;
    try {
      const results = await buscarRelajando(connector, { tituloWords, textoPhrases });
      available = true;
      for (const norma of results.slice(0, NORMS_PER_SEARCH)) {
        if (state.candidates.size >= MAX_NORMS) break;
        if (!state.candidates.has(norma.id)) state.candidates.set(norma.id, { norma, connector });
      }
    } catch (error) {
      if (!(error instanceof SourceUnavailableError)) throw error;
    }
  }
  return available;
}

async function collectEvidence(
  plan: SearchPlan, question: string, state: SearchState, maxEvidence: number, emit: (e: ProgressEvent) => void,
): Promise<Evidence[]> {
  const { refDate } = plan;
  const evidence: Evidence[] = [];
  for (const { norma: candidate, connector } of state.candidates.values()) {
    const norma = await connector.getMetadata(candidate.id);
    const blocks = await connector.getFullText(candidate.id);
    const selected = selectBlocks(blocks, plan, question, refDate, maxEvidence - evidence.length);
    for (const block of selected) {
      emit({ type: 'fetching', normaId: norma.id, blockId: block.blockId });
      const vigencia = resolveVigencia(norma, block, refDate);
      if (vigencia.kind !== 'vigente') continue;
      evidence.push({ ref: `E${evidence.length + 1}`, norma, block, version: vigencia.version, refDate });
    }
  }
  return evidence;
}

function abstain(state: SearchState, reason: MotivoAbstencion, message = MESSAGES[reason]): FinalAnswer {
  return {
    kind: 'abstention', reason, message, tried: state.tried,
    candidates: Array.from(state.candidates.values(), ({ norma }) => norma),
    notices: [...NOTICES],
  };
}

function answer(audit: AuditResult, evidence: Evidence[]): FinalAnswer {
  const refs = new Set(audit.sentences.flatMap(line => line.kind === 'ok' ? line.refs : []));
  const cited = evidence.filter(({ ref }) => refs.has(ref));
  const updates = new Map(cited.map(({ norma }) => [norma.id, norma.fechaActualizacion]));
  return {
    kind: 'answer', text: audit.finalText, evidence: cited, audit,
    notices: [...NOTICES, ...Array.from(updates.values(), date => `Texto consolidado del BOE actualizado a ${date}`)],
  };
}

function abstainOnError(error: unknown, state: SearchState): FinalAnswer {
  if (error instanceof BudgetExceededError) return abstain(state, 'presupuesto');
  if (error instanceof LlmUnavailableError) return abstain(state, 'llm_no_disponible');
  if (error instanceof LlmRefusalError) return abstain(state, 'auditoria', 'El modelo rechazó redactar la respuesta.');
  // Inesperado: al usuario, un mensaje genérico; al log del servidor, el error completo para poder diagnosticarlo.
  console.error('[runQuestion] error inesperado', error);
  return abstain(state, 'llm_no_disponible', 'No he podido completar la consulta.');
}

export async function runQuestion(
  q: { question: string; history: Turno[] }, deps: RunDeps, emit: (e: ProgressEvent) => void,
): Promise<FinalAnswer> {
  const state: SearchState = { tried: [], candidates: new Map() };
  try {
    emit({ type: 'planning' });
    const plan = await makePlan(q, deps.llm, deps.today());
    const available = await findCandidates(plan, deps.connectors, state, emit);
    if (!available) return abstain(state, 'fuente_no_disponible');

    let evidence = await collectEvidence(plan, q.question, state, deps.maxEvidence, emit);
    if (evidence.length === 0) return abstain(state, 'sin_evidencia');

    if (deps.verificador) {
      const resultado = await verificarEvidencia(deps.llm, plan.standaloneQuestion, evidence);
      if (!resultado.responde) return abstain(state, 'sin_evidencia', 'La evidencia encontrada no responde a la pregunta');
      evidence = resultado.evidencia;
    }

    emit({ type: 'drafting' });
    const draft = await deps.llm.complete({
      system: WRITER_SYSTEM,
      messages: [{ role: 'user', content: writerUserMessage(plan.standaloneQuestion, evidence) }],
      maxTokens: 4000,
      effort: deps.esfuerzoRedactor ?? 'medium',
    });
    const audit = auditDraft(draft, evidence, { failedRatioThreshold: deps.failedRatioThreshold });
    emit({ type: 'auditing', sentences: audit.sentences.length });
    if (audit.abstain) return abstain(state, 'auditoria');
    return answer(audit, evidence);
  } catch (error) {
    return abstainOnError(error, state);
  }
}

export function createRunQuestion(deps: RunDeps): RunQuestion {
  return (q, emit) => runQuestion(q, deps, emit);
}
