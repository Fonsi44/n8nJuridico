// NUEVO-PORQUE: coordina las búsquedas, la vigencia y la auditoría antes de entregar una respuesta.
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getNormaConTexto } from '../cache/cached-connector';
import { auditDraft, type AuditResult } from '../core/audit';
import { registrar } from '../core/registro';
import { resolveVigencia, versionEnFecha } from '../core/vigencia';
import type { Block, Evidence, IsoDate, NormaMeta } from '../domain/types';
import { BudgetExceededError, LlmRefusalError, LlmUnavailableError, type ChatMsg, type LlmFailureCause, type LlmProvider } from '../llm/provider';
import { SourceUnavailableError, type SourceConnector } from '../sources/types';
import type { EmitirEventoPipeline, FinalAnswer, Intento, MotivoAbstencion, ProgressEvent, RunQuestion, Turno } from './contrato';
import { comprobarImplicacion } from './implicacion';
import { hechoConvertidoEnDeber, mensajeHechoDelCaso } from './hecho';
import { corregirConfirmaciones } from './premisa';
import { defaultPlan, historialParaPlan, parsePlan, PLAN_JSON_SCHEMA, validarFechaDelPlan, type SearchPlan } from './plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM, writerUserMessage } from './prompts';
import { crearCanalRetiradas, type ColectorRetiradas } from './retiradas';
import { selectBlocks } from './select';
import { verificarEvidencia } from './verificador';

const { abrir: abrirRetiradas, tomar: tomarRetiradas } = crearCanalRetiradas();
export { abrirRetiradas };
export type { DiagnosticoRetiradas } from './retiradas';
export type { FinalAnswer, Intento, MotivoAbstencion, ProgressEvent, RunQuestion, Turno };

export interface EntradaOrden {
  normaId: string;
  refDate: IsoDate;
  marcaFicha: string;
  copiaDerogada: boolean;
  anulada: boolean;
  fechaDerogacion: IsoDate | null;
  huellaFicha: string;
  keyTerms: string[];
  bolsa: { blockId: string; huellaRubrica: string; elegible: boolean; version: ReturnType<typeof identidadEnFecha> }[];
}

export class ErrorOrdenArticulo extends Error {
  constructor() { super('Intento de orden de artículos inválido'); }
}

/** Términos y búsquedas del plan que usa findEvidence. Copia propia para el instrumento de evaluación. */
export interface PlanEfectivo {
  keyTerms: string[];
  standaloneQuestion: string;
  searches: Pick<SearchPlan['searches'][number], 'source' | 'tituloWords' | 'textoPhrases'>[];
}

/** Bloques que el verificador entrega al redactor, en el orden de sus marcadores E1…En. */
export type SeleccionVerificador = { normaId: string; blockId: string; huellaPasaje: string }[];

export interface RunDeps {
  // Instrumentación interna de evaluación. Nunca se activa desde el chat.
  ordenArticulosEval?: (entrada: EntradaOrden) => Promise<readonly string[]>;
  observarFalloBusquedaEval?: () => void | Promise<void>;
  observarPlanEval?: (huella: string | null) => void | Promise<void>;
  observarPlanEfectivoEval?: (plan: PlanEfectivo) => void | Promise<void>;
  observarSeleccionEval?: (seleccion: SeleccionVerificador) => void | Promise<void>;
  llm: LlmProvider;
  llmRedactor?: LlmProvider;
  connectors: SourceConnector[];
  today: () => IsoDate;
  failedRatioThreshold: number;
  maxEvidence: number;
  verificador?: boolean;
  implicacion?: boolean;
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
  fecha_por_precisar: '¿Puedes precisar la fecha de referencia? La fecha del plan no coincide con la que indicaste.',
};

const NORMS_PER_SEARCH = 3;
const MAX_NORMS = 5;

interface SearchState {
  observarFallo?: RunDeps['observarFalloBusquedaEval'];
  ordenar?: RunDeps['ordenArticulosEval'];
  tried: Intento[];
  candidates: Map<string, NormaMeta>;
  evidence: Evidence[];
  readFailed: boolean;
  undatedRepeal: boolean;
}

function reachedLimit(state: SearchState, maxEvidence: number): boolean {
  return state.candidates.size >= MAX_NORMS || (state.evidence.length > 0 && state.evidence.length >= maxEvidence);
}

function copiarPlan({ keyTerms, standaloneQuestion, searches }: SearchPlan): PlanEfectivo {
  return { keyTerms: [...keyTerms], standaloneQuestion,
    searches: searches.map(({ source, tituloWords, textoPhrases }) => ({ source, tituloWords: [...tituloWords], textoPhrases: [...textoPhrases] })) };
}

async function makePlan(q: { question: string; history: Turno[] }, llm: LlmProvider, today: IsoDate,
  observar?: RunDeps['observarPlanEval'], observarEfectivo?: RunDeps['observarPlanEfectivoEval'],
): Promise<SearchPlan | null> {
  const history = q.history.slice(-6);
  const messages: ChatMsg[] = historialParaPlan(history);
  messages.push({ role: 'user', content: `Hoy es ${today}.\n${q.question}` });
  const request = { system: PLANNER_SYSTEM, messages, maxTokens: 2000, effort: 'low', jsonSchema: PLAN_JSON_SCHEMA } as const;

  const plan = parsePlan(await llm.complete(request), today)
    ?? parsePlan(await llm.complete(request), today) ?? defaultPlan(q.question, today);
  const previous = history.filter(turn => turn.role === 'user').map(turn => turn.content).reverse();
  const refDate = validarFechaDelPlan(plan.refDate, today, [q.question, ...previous]);
  const efectivo = refDate === null ? null : { ...plan, refDate };
  if (observar) await enEnsayo(() => observar(huellaPlan(efectivo)));
  if (observarEfectivo && efectivo) await enEnsayo(() => observarEfectivo(copiarPlan(efectivo)));
  return efectivo;
}

type Consulta = { tituloWords: string[]; textoPhrases: string[] };

/** Conserva la consulta original y reserva hasta tres pasos para trasladar al texto el final del título. */
export function relajaciones(tituloWords: string[], textoPhrases: string[]): Consulta[] {
  const pasos: Consulta[] = [{ tituloWords, textoPhrases }];
  if (textoPhrases.length > 1) {
    pasos.push({ tituloWords, textoPhrases: textoPhrases.slice(0, -1) });
  }
  if (tituloWords.length > 0 && textoPhrases.length > 0) {
    pasos.push({ tituloWords, textoPhrases: [] });
  }
  for (let movidas = 1; movidas <= Math.min(3, tituloWords.length - 1); movidas++) {
    pasos.push({ tituloWords: tituloWords.slice(0, -movidas), textoPhrases: tituloWords.slice(-movidas) });
  }
  return pasos;
}

async function buscar(connector: SourceConnector, query: Consulta, observar: RunDeps['observarFalloBusquedaEval']) {
  try {
    return await connector.search(query, NORMS_PER_SEARCH);
  } catch (error) {
    if (observar) await enEnsayo(observar);
    if (!(error instanceof SourceUnavailableError)) throw error;
    return null;
  }
}

async function findEvidence(
  plan: SearchPlan, question: string, deps: RunDeps, state: SearchState, emit: EmitirEventoPipeline,
): Promise<boolean> {
  let available = false;
  for (const search of plan.searches) {
    if (reachedLimit(state, deps.maxEvidence)) break;
    const connector = deps.connectors.find(connector => connector.source === search.source);
    available = await searchForEvidence(search, connector, plan, question, deps.maxEvidence, state, emit) || available;
  }
  return available;
}

function palabrasSignificativas(texto: string): string[] {
  const normalizado = texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  return (normalizado.match(/[\p{L}\p{N}]+/gu) ?? []).filter(p => p !== 'de' && p !== 'del');
}

function priorizarTitulo(mixtas: NormaMeta[], primera: NormaMeta | undefined, palabras: string[]): NormaMeta[] {
  if (!primera || mixtas.some(norma => norma.id === primera.id)) return mixtas;
  const titulo = palabrasSignificativas(primera.titulo);
  const coincide = titulo.some((_, inicio) => palabras.every((p, i) => titulo[inicio + i] === p));
  return coincide ? [primera, ...mixtas] : mixtas;
}

async function searchForEvidence(
  query: SearchPlan['searches'][number], connector: SourceConnector | undefined, plan: SearchPlan, question: string,
  maxEvidence: number, state: SearchState, emit: EmitirEventoPipeline,
): Promise<boolean> {
  const { source, tituloWords, textoPhrases } = query;
  const palabras = palabrasSignificativas(tituloWords.join(' '));
  // undefined indica que no se ha consultado. null conserva el fallo para el paso ordinario.
  let porTitulo: NormaMeta[] | null | undefined;

  async function consultar(step: Consulta) {
    const terms = [...step.tituloWords, ...step.textoPhrases].join(' ');
    state.tried.push({ source, terms });
    emit({ type: 'searching', source, terms });
    if (!connector) return null;
    if (terms === '') return [];
    return buscar(connector, step, state.observarFallo);
  }

  function admiteComplemento(step: Consulta, cantidad: number) {
    return source === 'boe' && maxEvidence > 0 && porTitulo === undefined
      && cantidad > 0 && cantidad < NORMS_PER_SEARCH
      && step.tituloWords.length === tituloWords.length && palabras.length >= 2
      && palabrasSignificativas(step.textoPhrases.join(' ')).length > 0;
  }

  async function resolverPaso(step: Consulta) {
    if (step.textoPhrases.length === 0 && porTitulo !== undefined) return porTitulo;
    const mixtas = await consultar(step);
    if (!mixtas || !admiteComplemento(step, mixtas.length)) return mixtas;
    porTitulo = await consultar({ tituloWords, textoPhrases: [] });
    const primera = porTitulo?.[0];
    // Añadir una candidata previa haría contar su evidencia como útil para esta mixta.
    if (primera && state.candidates.has(primera.id)) return mixtas;
    return priorizarTitulo(mixtas, primera, palabras);
  }

  let conResultados = false;
  for (const step of relajaciones(tituloWords, textoPhrases)) {
    if (conResultados && step.tituloWords.length < tituloWords.length) break;
    const results = await resolverPaso(step);
    if (!connector || !results) return false;
    conResultados ||= results.length > 0;
    const usable = await collectCandidates(results.slice(0, NORMS_PER_SEARCH), connector, plan, question, maxEvidence, state, emit);
    if (usable || reachedLimit(state, maxEvidence)) break;
  }
  return true;
}

async function collectCandidates(
  candidates: NormaMeta[], connector: SourceConnector, plan: SearchPlan, question: string, maxEvidence: number,
  state: SearchState, emit: EmitirEventoPipeline,
): Promise<boolean> {
  for (const candidate of candidates) {
    if (reachedLimit(state, maxEvidence)) break;
    if (state.candidates.has(candidate.id)) continue;
    state.candidates.set(candidate.id, candidate);
    emit({ type: 'candidata', normaId: candidate.id });
    await collectEvidence(connector, candidate.id, plan, question, state, maxEvidence, emit);
  }
  return candidates.some(candidate => state.evidence.some(({ norma }) => norma.id === candidate.id));
}

async function readCandidate(connector: SourceConnector, id: string, state: SearchState) {
  try {
    return await getNormaConTexto(connector, id);
  } catch (error) {
    if (!(error instanceof SourceUnavailableError)) throw error;
    state.readFailed = true;
    return null;
  }
}

function identidadEnFecha({ versions }: Block, fecha: IsoDate) {
  const v = versionEnFecha(versions, fecha);
  if (!v) return null;
  const { idNorma, fechaPublicacion, fechaVigencia, text } = v;
  let hasta: IsoDate | null = null;
  for (const otra of versions) {
    const inicio = otra.fechaVigencia;
    if (inicio > fechaVigencia && (hasta === null || inicio < hasta)) hasta = inicio;
  }
  return { idNorma, fechaPublicacion, fechaVigencia, hasta,
    huellaPasaje: createHash('sha256').update(text, 'utf8').digest('hex') };
}

function huellaPasaje(texto: string): string {
  return createHash('sha256').update(texto, 'utf8').digest('hex');
}

/** Copia propia para el instrumento: el redactor recibe la evidencia tal cual. */
async function observarSeleccion(evidence: readonly Evidence[], observar?: RunDeps['observarSeleccionEval']) {
  if (!observar) return;
  const seleccion = evidence.map(({ norma, block, version }) =>
    ({ normaId: norma.id, blockId: block.blockId, huellaPasaje: huellaPasaje(version.text) }));
  await enEnsayo(() => observar(seleccion));
}

async function enEnsayo<T>(operacion: () => T | Promise<T>): Promise<T> {
  try {
    return await operacion();
  } catch {
    throw new ErrorOrdenArticulo();
  }
}

type Resolucion = ReturnType<typeof resolveVigencia>;

function aportaEvidencia(v: Resolucion): v is Extract<Resolucion, { kind: 'vigente' }> {
  return v.kind === 'vigente' && v.version.text.trim().length > 0;
}

const ficha = z.tuple([
  z.literal('boe'), z.string().regex(/\S/), z.string(), z.string(), z.string(), z.iso.date().nullable(),
  z.boolean(), z.iso.date().nullable(), z.boolean(), z.string().regex(/\S/), z.string(), z.string().nullable(), z.boolean(),
]);
const rubrica = z.tuple([z.literal('boe'), z.string(), z.string(), z.string()]);

function huellaProyeccion(campos: unknown[]) {
  return createHash('sha256').update(JSON.stringify(campos), 'utf8').digest('hex');
}

async function permutar(
  ordenar: NonNullable<RunDeps['ordenArticulosEval']>, base: Block[], normaId: string,
  norma: NormaMeta & { derogada?: boolean }, { refDate, keyTerms }: SearchPlan,
) {
  const restantes = new Map(base.map(b => [b.blockId, b]));
  if (norma.id !== normaId || restantes.size !== base.length ||
      base.some(b => b.normaId !== normaId || !b.blockId.trim())) throw new ErrorOrdenArticulo();
  const copiaDerogada = z.boolean().optional().parse(norma.derogada) === true;
  const huellaFicha = huellaProyeccion(ficha.parse([
    norma.source, norma.id, norma.titulo, norma.rango, norma.ambito, norma.fechaVigencia, norma.vigenciaAgotada,
    norma.fechaDerogacion, norma.anulada, norma.fechaActualizacion, norma.url, norma.urlEli, copiaDerogada,
  ]));
  const resoluciones = new Map<Block, Resolucion>();
  const bolsa = base.map(b => {
    const huellaRubrica = huellaProyeccion(rubrica.parse([b.source, b.normaId, b.blockId, b.titulo]));
    const v = resolveVigencia(norma, b, refDate);
    resoluciones.set(b, v);
    // El índice puede localizar una redacción incluso cuando no aporta evidencia.
    return { blockId: b.blockId, huellaRubrica, elegible: aportaEvidencia(v), version: identidadEnFecha(b, refDate) };
  });
  const ids = z.array(z.string().min(1)).parse(await ordenar({
    normaId, refDate, marcaFicha: norma.fechaActualizacion, copiaDerogada, huellaFicha,
    anulada: norma.anulada, fechaDerogacion: norma.fechaDerogacion, keyTerms: [...keyTerms], bolsa,
  }));
  const primeros = ids.map(id => {
    const bloque = restantes.get(id);
    if (!bloque) throw new ErrorOrdenArticulo();
    restantes.delete(id);
    return bloque;
  });
  return { orden: [...primeros, ...restantes.values()], resoluciones };
}

async function collectEvidence(
  connector: SourceConnector, id: string, plan: SearchPlan, question: string, state: SearchState,
  maxEvidence: number, emit: EmitirEventoPipeline,
): Promise<void> {
  if (maxEvidence <= 0) return;
  const { evidence } = state;
  const pair = await readCandidate(connector, id, state);
  if (!pair) return;
  const { norma, blocks } = pair;
  const { refDate } = plan;
  const base = selectBlocks(blocks, plan, question, refDate, blocks.length, { porPalabras: 'desempate' });
  const { ordenar } = state;
  const { orden, resoluciones } = ordenar
    ? await enEnsayo(() => permutar(ordenar, base, id, norma, plan))
    : { orden: base, resoluciones: undefined };
  for (const block of orden) {
    emit({ type: 'fetching', normaId: norma.id, blockId: block.blockId });
    const vigencia = resoluciones ? resoluciones.get(block)! : resolveVigencia(norma, block, refDate);
    if (vigencia.kind === 'norma_derogada_sin_fecha') {
      state.undatedRepeal = true;
      break;
    }
    if (!aportaEvidencia(vigencia)) continue;
    evidence.push({ ref: `E${evidence.length + 1}`, norma, block, version: vigencia.version, refDate });
    emit({
      type: 'evidencia', normaId: norma.id, blockId: block.blockId, idNorma: vigencia.version.idNorma,
      fechaVigencia: vigencia.version.fechaVigencia, fechaPublicacion: vigencia.version.fechaPublicacion,
      fechaReferencia: refDate, marcaFicha: norma.fechaActualizacion,
      huellaPasaje: huellaPasaje(vigencia.version.text),
    });
    if (evidence.length >= maxEvidence) break;
  }
}

function abstain(
  state: SearchState, reason: MotivoAbstencion, message = MESSAGES[reason], causaTecnica?: LlmFailureCause,
): FinalAnswer {
  return {
    kind: 'abstention', reason, message, tried: state.tried,
    candidates: [...state.candidates.values()],
    notices: [...NOTICES],
    ...(causaTecnica && { causaTecnica }),
  };
}

function abstainWithoutEvidence(state: SearchState, available: boolean): FinalAnswer {
  if (!available || state.readFailed) return abstain(state, 'fuente_no_disponible');
  if (state.undatedRepeal) return abstain(state, 'sin_evidencia', 'El BOE señala una norma derogada sin fecha de derogación.');
  return abstain(state, 'sin_evidencia');
}

async function auditarRespuesta(
  draft: string, pregunta: string, evidence: Evidence[], deps: RunDeps, emit: EmitirEventoPipeline,
  colector?: ColectorRetiradas,
): Promise<AuditResult | { kind: 'salida_invalida' }> {
  const audit = auditDraft(draft, evidence, { failedRatioThreshold: deps.failedRatioThreshold });
  colector?.auditoria(audit.sentences);
  emit({ type: 'auditing', sentences: audit.sentences.length });
  if (audit.abstain || deps.implicacion !== true) return audit;

  const aprobadas = audit.sentences.filter(frase => frase.kind === 'ok');
  const resultado = await comprobarImplicacion(deps.llm, pregunta, aprobadas.map(({ text }) => text));
  if (resultado.kind === 'salida_invalida') return resultado;
  const conservadas = new Set(aprobadas.filter((_, indice) => !resultado.rechazadas.has(indice)));
  colector?.implicacion(aprobadas.length - conservadas.size);
  const sentences = audit.sentences.filter(frase => frase.kind === 'removed' || conservadas.has(frase));
  const failedRatio = (audit.sentences.length - conservadas.size) / audit.sentences.length;
  const debeAbstenerse = conservadas.size === 0 || failedRatio > deps.failedRatioThreshold;
  const finalText = debeAbstenerse ? '' : [...conservadas].map(({ text }) => text).join('\n');
  return { sentences, failedRatio, abstain: debeAbstenerse, finalText };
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

function abstenerPorAuditoria(state: SearchState, colector?: ColectorRetiradas): FinalAnswer {
  const final = abstain(state, 'auditoria');
  colector?.vincular(final);
  return final;
}

function abstainOnError(error: unknown, state: SearchState, colector?: ColectorRetiradas): FinalAnswer {
  if (error instanceof ErrorOrdenArticulo) throw error;
  if (error instanceof BudgetExceededError) {
    return abstain(state, 'presupuesto', undefined, { sitio: 'gasto', clase: 'presupuesto_agotado', estadoHttp: null });
  }
  if (error instanceof LlmUnavailableError) return abstain(state, 'llm_no_disponible', undefined, error.causa);
  if (error instanceof LlmRefusalError) {
    const final = abstain(state, 'auditoria', 'El modelo rechazó redactar la respuesta.');
    colector?.rechazo(final);
    return final;
  }
  const nombreError = error instanceof TypeError ? 'TypeError' : error instanceof Error ? 'Error' : '[omitido]';
  try {
    registrar('error_inesperado', { sitio: 'runQuestion', nombreError });
  } catch {
    // Conserva el error público aunque falle el registro.
  }
  throw new Error('Error interno del pipeline');
}

function proveedorRedactor(deps: RunDeps): LlmProvider {
  return deps.llmRedactor ?? deps.llm;
}

function huellaPlan(plan: SearchPlan | null) {
  return plan === null ? null : createHash('sha256').update(JSON.stringify(plan), 'utf8').digest('hex');
}

/** La evidencia que pasa al redactor, o la abstención: el verificador y, después, la pregunta de hecho (sin-lsc-firma). */
async function evidenciaParaRedactar(
  pregunta: string, plan: SearchPlan, evidence: Evidence[], deps: RunDeps, state: SearchState,
): Promise<Evidence[] | FinalAnswer> {
  let seleccion = evidence;
  if (deps.verificador) {
    const resultado = await verificarEvidencia(deps.llm, plan.standaloneQuestion, evidence);
    if ('kind' in resultado) return abstain(state, 'llm_no_disponible', 'El verificador devolvió una salida inválida.');
    if (!resultado.responde) return abstain(state, 'sin_evidencia', 'La evidencia encontrada no responde a la pregunta');
    seleccion = resultado.evidencia;
    await observarSeleccion(seleccion, deps.observarSeleccionEval);
  }
  // Si P convierte una pregunta de hecho en una de deber, la norma no responde a lo preguntado.
  if (hechoConvertidoEnDeber(pregunta, plan.standaloneQuestion)) return abstain(state, 'sin_evidencia', mensajeHechoDelCaso(seleccion));
  return seleccion;
}

export async function runQuestion(
  q: { question: string; history: Turno[] }, deps: RunDeps, emit: EmitirEventoPipeline,
): Promise<FinalAnswer> {
  const colector = tomarRetiradas(emit);
  const state: SearchState = { tried: [], candidates: new Map(), evidence: [], readFailed: false, undatedRepeal: false };
  try {
    emit({ type: 'planning' });
    const plan = await makePlan(q, deps.llm, deps.today(), deps.observarPlanEval, deps.observarPlanEfectivoEval);
    state.ordenar = deps.ordenArticulosEval;
    state.observarFallo = deps.observarFalloBusquedaEval;
    if (plan === null) return abstain(state, 'fecha_por_precisar');
    const available = await findEvidence(plan, q.question, deps, state, emit);
    let { evidence } = state;
    if (evidence.length === 0) return abstainWithoutEvidence(state, available);

    const paraRedactar = await evidenciaParaRedactar(q.question, plan, evidence, deps, state);
    if (!Array.isArray(paraRedactar)) return paraRedactar;
    evidence = paraRedactar;

    emit({ type: 'drafting' });
    const draft = await proveedorRedactor(deps).complete({
      system: WRITER_SYSTEM,
      messages: [{ role: 'user', content: writerUserMessage(plan.standaloneQuestion, evidence) }],
      maxTokens: 4000,
      effort: deps.esfuerzoRedactor ?? 'medium',
    });
    const audit = await auditarRespuesta(draft, plan.standaloneQuestion, evidence, deps, emit, colector);
    if ('kind' in audit) return abstain(state, 'llm_no_disponible', 'La comprobación de implicación devolvió una salida inválida.');
    if (audit.abstain) return abstenerPorAuditoria(state, colector);
    return answer(corregirConfirmaciones(q.question, audit), evidence);
  } catch (error) {
    return abstainOnError(error, state, colector);
  }
}

export function createRunQuestion(deps: RunDeps): RunQuestion {
  return (q, emit) => runQuestion(q, deps, emit);
}
