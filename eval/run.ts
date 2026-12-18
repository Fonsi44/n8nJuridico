// NUEVO-PORQUE: sella la entrada, valida los controles y ejecuta el pipeline inyectado.
import { AsyncLocalStorage } from 'node:async_hooks';
import { createHash, randomUUID } from 'node:crypto';
import { link, mkdir, open, readFile, rm } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as esperarMs } from 'node:timers/promises';
import { getNormaConTexto } from '../src/cache/cached-connector';
import { verifyQuote } from '../src/core/quotes';
import { resolveVigencia } from '../src/core/vigencia';
import type { Block, Evidence, IsoDate, NormaMeta } from '../src/domain/types';
import { eurCost } from '../src/llm/budget';
import { abrirObservacion } from '../src/llm/observacion';
import { LlmUnavailableError, type LlmFailureCause, type LlmProvider } from '../src/llm/provider';
import type { EmitirEventoPipeline, FinalAnswer, RunQuestion, VersionPrevia } from '../src/pipeline/contrato';
import { abrirRetiradas, type DiagnosticoRetiradas, type PlanEfectivo, type RunDeps, type SeleccionVerificador } from '../src/pipeline/run';
import { proyectarEvidencia } from '../src/pipeline/contrato';
import { historialParaPlan, PLAN_JSON_SCHEMA } from '../src/pipeline/plan';
import { comprobarImplicacion, IMPLICACION_SYSTEM } from '../src/pipeline/implicacion';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../src/pipeline/prompts';
import { analizarVerificacion, MAX_TOKENS_VERIFICADOR, type MotivoVerificacionInvalida, VERIFIER_SYSTEM } from '../src/pipeline/verificador';
import { SourceUnavailableError, type SourceConnector } from '../src/sources/types';
import { createFixtureConnector, leerBloquesDeControl, leerFixtures } from './fixtures';
import { answerFromDraft, coincideArticulo, judge, summarize, validateCase, type Verdict } from './judge';
import { CaseSchema, type EvalCase } from './schema';

const DIR_FIXTURES = join('tests', 'fixtures', 'boe');
export const MAX_EVIDENCIA = 8;
const JUEZ = 'juez-v3';
const VERSION_BATERIA = /^v\d+\.\d+$/u;
const ESPERAS_REINTENTO_MS = [1000, 2000];
// Solo los bytes públicos de v1.1 pueden publicar su plan. Cualquier otra batería queda sin observador.
const SHA_V11_PUBLICA = '7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f';
const LIMITE_ENTRADA_TOKENS = 95_000;
const MAX_TOKENS = {
  [PLANNER_SYSTEM]: 2000, [WRITER_SYSTEM]: 4000, [VERIFIER_SYSTEM]: MAX_TOKENS_VERIFICADOR, [IMPLICACION_SYSTEM]: 2000,
};
type Peticion = Parameters<LlmProvider['complete']>[0];
type ContarTokens = (peticion: Peticion) => Promise<number>;
type Etapa = 'busqueda';

class FalloBoeTransitorio extends Error {}
class LecturaBoeAusente extends Error {}

type Instantanea = ReturnType<ReturnType<typeof abrirObservacion>['cerrar']>;

function falloVerificador(motivo: MotivoVerificacionInvalida, datos: Instantanea) {
  if (motivo === 'indeterminado') return { motivo, estado: 'indeterminado' } as const;
  if (!datos) return { motivo, estado: 'no_disponible' } as const;
  return { motivo, estado: 'disponible', ...datos } as const;
}

type FalloVerificador = ReturnType<typeof falloVerificador>;

function muestrasSitio() {
  return {
    tokens: [] as number[], bytesVisibles: [] as number[], bytesVisiblesMaxTokens: [] as number[],
    maxTokensSinTexto: 0,
    paradas: {
      end_turn: 0, max_tokens: 0, stop_sequence: 0, tool_use: 0, pause_turn: 0,
      model_context_window_exceeded: 0, nula: 0, noDisponible: 0,
    },
  };
}

function muestrasReplica() {
  return {
    planificador: muestrasSitio(), verificador: muestrasSitio(), redactor: muestrasSitio(), auditoria: muestrasSitio(),
  };
}

type MuestrasReplica = ReturnType<typeof muestrasReplica>;

function sitioSalida(sitios: MuestrasReplica, system: string) {
  if (system === VERIFIER_SYSTEM) return sitios.verificador;
  if (system === PLANNER_SYSTEM) return sitios.planificador;
  if (system === WRITER_SYSTEM) return sitios.redactor;
  if (system === IMPLICACION_SYSTEM) return sitios.auditoria;
}

function contarParada(paradas: ReturnType<typeof muestrasSitio>['paradas'], parada: string | null) {
  switch (parada) {
    case 'end_turn': paradas.end_turn++; break;
    case 'max_tokens': paradas.max_tokens++; break;
    case 'stop_sequence': paradas.stop_sequence++; break;
    case 'tool_use': paradas.tool_use++; break;
    case 'pause_turn': paradas.pause_turn++; break;
    case 'model_context_window_exceeded': paradas.model_context_window_exceeded++; break;
    case null: paradas.nula++; break;
  }
}

type RedactorIntento = { salidas: number; parada?: NonNullable<Instantanea>['stop_reason'] };

function registrarSalida(intento: Intento | undefined, system: string, salida: string, datos: Instantanea) {
  if (!intento?.sitios) return;
  const { sitios, redactor } = intento;
  const sitio = sitioSalida(sitios, system);
  if (!sitio) return;
  const esRedactor = sitio === sitios.redactor;
  if (esRedactor) {
    redactor.salidas++;
    redactor.parada = undefined;
  }
  const bytes = Buffer.byteLength(salida, 'utf8');
  sitio.bytesVisibles.push(bytes);
  if (!datos) {
    sitio.paradas.noDisponible++;
    return;
  }
  const parada = datos.stop_reason;
  if (esRedactor && redactor.salidas === 1) redactor.parada = parada;
  sitio.tokens.push(datos.output_tokens);
  contarParada(sitio.paradas, parada);
  if (parada === 'max_tokens') {
    sitio.bytesVisiblesMaxTokens.push(bytes);
    if (bytes === 0) sitio.maxTokensSinTexto++;
  }
}

// El conector se comparte, pero un fallo de transporte solo afecta al intento que lo originó.
interface Intento {
  transitorio: boolean;
  caseId: string;
  verificaciones: number;
  sitios: MuestrasReplica | undefined;
  redactor: RedactorIntento;
  primerFallo?: FalloVerificador;
  // Abierta solo durante el intento y con la batería pública: una llamada tardía no encuentra dónde escribir.
  trazaPlan?: { plan?: PlanEfectivo; seleccion?: SeleccionVerificador };
}

function observarPlanEfectivo(plan: PlanEfectivo) {
  const traza = intentoBoe.getStore()?.trazaPlan;
  if (traza) traza.plan = structuredClone(plan);
}

function observarSeleccion(seleccion: SeleccionVerificador) {
  const traza = intentoBoe.getStore()?.trazaPlan;
  if (traza) traza.seleccion = structuredClone(seleccion);
}

function montarPregunta(opciones: Opciones, c: EvalCase, connector: SourceConnector, trazarPlan: boolean) {
  return trazarPlan ? opciones.crearRunQuestion(c.fecha_referencia, connector, observarPlanEfectivo, observarSeleccion)
    : opciones.crearRunQuestion(c.fecha_referencia, connector);
}

/** Solo lo que el intento llegó a observar: sin batería pública la traza no existe y no sale ningún campo. */
function trazaPublicada(traza: Intento['trazaPlan']): Pick<Detalle, 'planEfectivo' | 'seleccionVerificador'> {
  return { ...(traza?.plan && { planEfectivo: traza.plan }), ...(traza?.seleccion && { seleccionVerificador: traza.seleccion }) };
}

/** Cada intento estrena su traza: un reintento sin plan no hereda el del intento anterior. */
function abrirTrazaPlan(trazarPlan: boolean): Pick<Intento, 'trazaPlan'> {
  return trazarPlan ? { trazaPlan: {} } : {};
}

const intentoBoe = new AsyncLocalStorage<Intento>();

interface BoeEvaluacion {
  connector: SourceConnector;
  consultas: readonly string[];
  bloqueo: () => number | undefined;
  casoBloqueado?: () => string | undefined;
  falloTransitorio?: () => boolean;
  reiniciarFallo?: () => void;
}

/** Registra intentos HTTP reales, incluidos fallos. El corte persiste para todo el lote. */
export function vigilarBoe(consultar: typeof fetch, ahora: () => Date) {
  const consultas: string[] = [];
  let bloqueo: number | undefined;
  let casoBloqueado: string | undefined;
  const fueraDeCaso = { transitorio: false };
  const estado = () => intentoBoe.getStore() ?? fueraDeCaso;
  const comprobarHttp = ({ status, ok }: Response) => {
    if (status === 403 || status === 429) {
      if (bloqueo === undefined) {
        bloqueo = status;
        casoBloqueado = intentoBoe.getStore()?.caseId;
      }
      throw new Error(`BOE respondió HTTP ${status}`);
    }
    // El cliente reintenta respuestas 5xx. En eval el reintento corresponde al caso completo.
    if (status >= 500) {
      estado().transitorio = true;
      throw new FalloBoeTransitorio(`BOE respondió HTTP ${status}`);
    }
    if (status === 404 || status === 410) throw new LecturaBoeAusente(`BOE respondió HTTP ${status}`);
    if (!ok) throw new Error(`BOE respondió HTTP ${status}`);
  };
  const fetch: typeof globalThis.fetch = async (input, init) => {
    if (bloqueo !== undefined) throw new Error(`BOE respondió HTTP ${bloqueo}`);
    consultas.push(ahora().toISOString());
    let respuesta: Response;
    try {
      respuesta = await consultar(input, init);
    } catch (error) {
      if (init?.signal?.aborted) throw error;
      estado().transitorio = true;
      throw new FalloBoeTransitorio('El BOE no responde');
    }
    comprobarHttp(respuesta);
    return respuesta;
  };
  return {
    fetch, consultas, bloqueo: () => bloqueo, casoBloqueado: () => casoBloqueado,
    falloTransitorio: () => estado().transitorio,
    reiniciarFallo: () => { estado().transitorio = false; },
  };
}

function entradaEstimada(peticion: Peticion, modelo: string): number {
  // Presupuesta un token por byte serializado. El margen cubre el envoltorio y overhead del proveedor.
  return Buffer.byteLength(JSON.stringify(peticion)) + Buffer.byteLength(JSON.stringify(modelo)) + 1024;
}

type CausaEval = Omit<LlmFailureCause, 'sitio' | 'estadoHttp'> & {
  sitio: 'cota_entrada' | 'cota_salida' | 'verificador_invalido' | 'implicacion_invalida' | 'contador_tokens' | 'etapa_busqueda';
  entradaEstimada?: number;
  tokensEntrada?: number;
  limite?: number;
  maxTokens?: number;
  limiteMaxTokens?: number;
};

function falloModeloEval(mensaje: string, causa: CausaEval, estadoHttp: number | null = null): LlmUnavailableError {
  // El pipeline conserva la causa íntegra al construir la abstención. Estos sitios son exclusivos del evaluador.
  const causaTecnica = { ...causa, estadoHttp };
  return new LlmUnavailableError(mensaje, causaTecnica as unknown as LlmFailureCause);
}

async function contarEntrada(peticion: Peticion, entrada: number, contarTokens: ContarTokens) {
  try {
    const tokens = await contarTokens(peticion);
    if (!Number.isSafeInteger(tokens) || tokens < 0) throw new RangeError('Recuento de tokens inválido');
    return tokens;
  } catch (error) {
    const estado = error instanceof Error && 'status' in error && typeof error.status === 'number' ? error.status : null;
    throw falloModeloEval('No se pudieron contar los tokens de entrada', {
      sitio: 'contador_tokens', clase: error instanceof Error ? error.name : 'Error',
      entradaEstimada: entrada, limite: LIMITE_ENTRADA_TOKENS,
    }, estado);
  }
}

async function limitarEntrada(peticion: Peticion, modelo: string, contarTokens: ContarTokens, etapa?: Etapa) {
  if (peticion.system === PLANNER_SYSTEM) return;
  const entrada = entradaEstimada(peticion, modelo);
  const tokensEntrada = entrada > LIMITE_ENTRADA_TOKENS ? await contarEntrada(peticion, entrada, contarTokens) : undefined;
  const detalle = { entradaEstimada: entrada, limite: LIMITE_ENTRADA_TOKENS, tokensEntrada };
  if (etapa === 'busqueda') {
    throw falloModeloEval('La etapa parcial termina tras la búsqueda', { ...detalle, sitio: 'etapa_busqueda', clase: 'etapa_parcial' });
  }
  if (tokensEntrada !== undefined && tokensEntrada > LIMITE_ENTRADA_TOKENS) {
    throw falloModeloEval('La llamada excede la cota de evaluación', { ...detalle, sitio: 'cota_entrada', clase: 'tokens_contados' });
  }
}

export function limitarModeloEval(llm: LlmProvider, modelo: string, contarTokens: ContarTokens, etapa?: Etapa): LlmProvider {
  return { async complete(peticion) {
    const limiteMaxTokens = MAX_TOKENS[peticion.system as keyof typeof MAX_TOKENS];
    const soloBusqueda = etapa === 'busqueda' && peticion.system !== PLANNER_SYSTEM;
    if (!soloBusqueda && (peticion.advisor || peticion.maxTokens !== limiteMaxTokens)) {
      throw falloModeloEval('La llamada excede la cota de evaluación', {
        sitio: 'cota_salida', clase: peticion.advisor ? 'advisor' : 'maxTokens', maxTokens: peticion.maxTokens, limiteMaxTokens,
      });
    }
    await limitarEntrada(peticion, modelo, contarTokens, etapa);
    const celda = abrirObservacion(peticion);
    let salida: string;
    let datos: Instantanea;
    try {
      salida = await celda.ejecutar(() => llm.complete(peticion));
    } finally {
      datos = celda.cerrar();
    }
    return comprobarSalida(peticion, salida, datos);
  } };
}

async function comprobarSalida(peticion: Peticion, salida: string, datos: Instantanea): Promise<string> {
  const system = peticion.system;
  const intento = intentoBoe.getStore();
  registrarSalida(intento, system, salida, datos);
  if (system === VERIFIER_SYSTEM) {
    const resultado = analizarVerificacion(salida);
    if (intento?.sitios) {
      intento.verificaciones++;
      if (!resultado.ok) intento.primerFallo ??= falloVerificador(resultado.motivo, datos);
    }
    if (!resultado.ok) {
      throw falloModeloEval('El verificador devolvió una salida inválida', { sitio: 'verificador_invalido', clase: 'salida_invalida' });
    }
  }
  if (peticion.system === IMPLICACION_SYSTEM) {
    // Reutiliza el contrato de implicación sobre la respuesta ya pagada.
    const { pregunta, frases }: { pregunta: string; frases: { texto: string }[] } = JSON.parse(peticion.messages[0]!.content);
    const veredicto = await comprobarImplicacion({ complete: async () => salida }, pregunta, frases.map(({ texto }) => texto));
    if (veredicto.kind === 'salida_invalida') {
      throw falloModeloEval('La implicación devolvió una salida inválida', { sitio: 'implicacion_invalida', clase: 'salida_invalida' });
    }
  }
  return salida;
}

type PreciosEval = { entrada: number; cacheRead: number; cacheWrite: number; salida: number };

interface Presupuesto {
  topeEur: number;
  precios: PreciosEval;
  preciosRedactor?: PreciosEval;
  gastoAcumuladoEur: () => Promise<number>;
  gastoEvaluacionEur: () => number;
}

interface Opciones {
  concurrencia?: number;
  casosPath: string;
  prerregistroPath: string;
  crearRunQuestion: (
    hoy: IsoDate, fixtures: SourceConnector, observarPlanEfectivoEval?: RunDeps['observarPlanEfectivoEval'],
    observarSeleccionEval?: RunDeps['observarSeleccionEval'],
  ) => RunQuestion;
  umbral: number;
  salidaDir: string;
  ahora: () => Date;
  revisionGit: string;
  modelo?: string;
  modeloRedactor?: string;
  esfuerzoRedactor?: 'medium' | 'high';
  verificador?: boolean;
  implicacion?: boolean;
  etapa?: Etapa;
  boe?: BoeEvaluacion;
  esperar?: (ms: number) => Promise<void>;
  presupuesto?: Presupuesto;
}

function validarReplicas(replicas: number): void {
  if (!Number.isSafeInteger(replicas) || replicas < 1) throw new Error('--replicas debe ser un entero positivo');
}

export function comprobarArbolEvaluacion(estadoPorcelana: string): void {
  if (estadoPorcelana.trim()) {
    throw new Error('Evaluación cancelada: hay cambios sin comitear en src/, eval/ o tests/fixtures/.');
  }
}

function validarConcurrencia(n = 1) {
  if (!Number.isSafeInteger(n) || n < 1) throw new Error('--concurrencia debe ser un entero positivo');
  return n;
}

export function opcionesEval(args: string[]) {
  const { values } = parseArgs({ args, options: {
    concurrencia: { type: 'string' }, bateria: { type: 'string' }, replicas: { type: 'string' }, etapa: { type: 'string' },
  } });
  const bateria = values.bateria ?? 'v1.1';
  if (!VERSION_BATERIA.test(bateria)) throw new Error('--bateria debe tener el formato vN.N');
  const cantidad = values.replicas ?? '1';
  if (!/^\d+$/u.test(cantidad)) throw new Error('--replicas debe ser un entero positivo');
  const replicas = Number(cantidad);
  validarReplicas(replicas);
  const { etapa } = values;
  if (etapa !== undefined && etapa !== 'busqueda') throw new Error('--etapa debe ser busqueda');
  const n = values.concurrencia ?? '1';
  const concurrencia = validarConcurrencia(/^\d+$/u.test(n) ? Number(n) : NaN);
  return { bateria, replicas, concurrencia, ...(etapa && { etapa: 'busqueda' as const }) };
}

async function leerBateriaSellada(casosPath: string, prerregistroPath: string, version: string) {
  let sello = await readFile(prerregistroPath, 'utf8');
  if (VERSION_BATERIA.test(version)) {
    const secciones = sello.split(/^## /mu).filter((seccion) => seccion.split(/\r?\n/u, 1)[0]?.trimEnd() === version);
    const [seccion] = secciones;
    if (seccion === undefined || secciones.length !== 1) {
      throw new Error(`El prerregistro debe contener una única sección ${version}`);
    }
    sello = seccion;
  }
  const lineasSha = sello.split(/\r?\n/u).filter((linea) => linea.startsWith('sha256:'));
  if (lineasSha.length !== 1) throw new Error('El prerregistro debe contener una única línea sha256');
  const esperado = lineasSha[0]?.slice('sha256:'.length).trim();
  if (esperado === 'PENDIENTE') throw new Error('El sellado del prerregistro está PENDIENTE');
  if (esperado === undefined || !/^[a-f0-9]{64}$/iu.test(esperado)) throw new Error('SHA-256 inválido en el prerregistro');

  const contenido = await readFile(casosPath);
  const real = createHash('sha256').update(contenido).digest('hex');
  if (real !== esperado.toLowerCase()) throw new Error('El SHA-256 de la batería no coincide con el prerregistro');

  const ids = new Set<string>();
  const casos = contenido.toString('utf8').split(/\r?\n/u).flatMap((linea, i) => {
    if (!linea.trim()) return [];
    const c = CaseSchema.parse(JSON.parse(linea));
    if (ids.has(c.id)) throw new Error(`Identificador duplicado en línea ${i + 1}: ${c.id}`);
    ids.add(c.id);
    return [c];
  });
  return { casos, sha256Bateria: real };
}

type LecturaNorma = (id: string) => ReturnType<typeof getNormaConTexto>;
type Fuente = { norma: NormaMeta; block: Block };
type Incidencia = { caseId: string; motivo: string };

async function fuentesEsperadas(c: EvalCase, leerNorma: LecturaNorma) {
  const fuentes = new Map<string, Fuente>();
  for (const { norma_id, articulo } of c.citas_esperadas) {
    const { norma, blocks } = await leerNorma(norma_id);
    const candidatos = blocks.filter((block) => coincideArticulo(block, articulo));
    const [block] = candidatos;
    if (block === undefined || candidatos.length !== 1) {
      throw new LecturaBoeAusente(`Artículo ausente o ambiguo: ${norma_id}/${articulo}`);
    }
    fuentes.set(`${norma.id}/${block.blockId}`, { norma, block });
  }
  return [...fuentes.values()];
}

// Anclas del control sellado para casos sin citas esperadas. El orden preserva E1 en adelante.
const ANCLAS_CONTROL = {
  'BOE-A-1994-26003': 'a9',
  'BOE-A-2000-323': 'a455 a517 a52',
  'BOE-A-1992-26318': 'a1',
  'BOE-A-2003-23186': 'a104 a27 a58 a65 a66 a67 a68',
  'BOE-A-2018-16673': 'a1-4 a2-4 a3-4 a5 a7-9 a7',
  'BOE-A-2015-10565': 'a112 a123 a14 a16 a21 a24 a30 a40 a53 a82',
  'BOE-A-1960-10906': 'adieciocho anoveno',
  'BOE-A-2015-10566': 'a23 a24 a32 a34 a49 a8 a9',
  'BOE-A-2010-10544': 'a164 a196 a217 a253 a279 a28 a4 a434 a435 a436',
  'BOE-A-2015-11430': 'a12 a14 a15 a34 a37 a38 a49 a56 a8',
};

async function cargarControlVivo(leerNorma: LecturaNorma): Promise<(Fuente | undefined)[]> {
  const fuentes: (Fuente | undefined)[] = [];
  for (const [id, anclas] of Object.entries(ANCLAS_CONTROL)) {
    const { norma, blocks } = await leerNorma(id);
    for (const ancla of anclas.split(' ')) {
      const block = blocks.find(({ blockId }) => blockId === ancla);
      fuentes.push(block === undefined ? undefined : { norma, block });
    }
  }
  return fuentes;
}

async function evidenciaDelCaso(
  c: EvalCase, leerNorma: LecturaNorma, bloquesControl: () => Promise<(Fuente | undefined)[]>,
): Promise<Evidence[]> {
  const fuentes = c.citas_esperadas.length === 0 ? await bloquesControl() : await fuentesEsperadas(c, leerNorma);
  return fuentes.flatMap((fuente, i) => {
    if (fuente === undefined) return [];
    const { norma, block } = fuente;
    const refDate = c.fecha_referencia;
    const vigencia = resolveVigencia(norma, block, refDate);
    if (vigencia.kind !== 'vigente') return [];
    return [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }];
  });
}

function reintentar(opciones: Opciones, progreso: { reintentos: number }, repetir: () => boolean) {
  return async <T>(intentar: () => Promise<T>): Promise<T> => {
    let resultado = await intentar();
    for (const espera of ESPERAS_REINTENTO_MS) {
      if (!repetir()) break;
      await (opciones.esperar ?? esperarMs)(espera);
      if (opciones.boe?.bloqueo() !== undefined) break;
      progreso.reintentos++;
      resultado = await intentar();
    }
    return resultado;
  };
}

function esTransitorio(error: unknown): boolean {
  return error instanceof FalloBoeTransitorio || (error instanceof SourceUnavailableError
    && (error.status === 'timeout' || error.status >= 500));
}

async function evidenciaConReintento(
  c: EvalCase, opciones: Opciones, progreso: { reintentos: number }, leer: LecturaNorma,
  control: () => Promise<(Fuente | undefined)[]>,
) {
  let transitorio = false;
  return reintentar(opciones, progreso, () => transitorio)(async () => {
    try {
      const evidencia = await evidenciaDelCaso(c, leer, control);
      transitorio = false;
      return evidencia;
    } catch (error) {
      transitorio = opciones.boe !== undefined && esTransitorio(error);
      if (!transitorio) throw error;
      return null;
    }
  });
}

function comprobarAnclas(c: EvalCase, evidencia: Evidence[]) {
  for (const cita of c.citas_esperadas) {
    const fechaCanario = c.canario && cita.version_fecha_vigencia > c.fecha_referencia;
    const coincide = evidencia.some(({ norma, block, version }) => norma.id === cita.norma_id
      && coincideArticulo(block, cita.articulo) && (fechaCanario || version.fechaVigencia === cita.version_fecha_vigencia)
      && verifyQuote(cita.fragmento_literal, version.text).ok);
    if (!coincide) throw new LecturaBoeAusente(`La cita sellada no coincide: ${cita.norma_id}/${cita.articulo}`);
  }
}

function probarControles(c: EvalCase, evidencia: Evidence[], umbral: number, enVivo: boolean) {
  if (enVivo) comprobarAnclas(c, evidencia);
  const gold = answerFromDraft(c.borrador_oro, evidencia, umbral);
  const corrupt = answerFromDraft(c.respuesta_corrupta, evidencia, umbral);
  if (!c.canario) return validateCase(c, gold, corrupt);
  const abstencion = answerFromDraft('', [], umbral);
  if ([gold, corrupt, abstencion].some((respuesta) => judge(c, respuesta).aprobado)) {
    throw new Error(`Un control del canario ${c.id} aprueba`);
  }
  if (enVivo && gold.kind === 'abstention') throw new LecturaBoeAusente('La cita vigente del canario ya no coincide');
  return { valid: true };
}

async function validarBateria(
  casos: EvalCase[], opciones: Opciones, connector: SourceConnector,
  cargarControles: (leerNorma: LecturaNorma) => Promise<(Fuente | undefined)[]>,
) {
  const { boe, umbral } = opciones;
  const normas = new Map<string, Awaited<ReturnType<LecturaNorma>>>();
  const leerNorma: LecturaNorma = async (id) => {
    const dato = normas.get(id) ?? await getNormaConTexto(connector, id);
    normas.set(id, dato);
    return dato;
  };
  let control: (Fuente | undefined)[] | undefined;
  const bloquesControl = async () => control ??= await cargarControles(leerNorma);
  const validos: EvalCase[] = [];
  const rechazados: Incidencia[] = [];
  const deriva: Incidencia[] = [];
  const tecnicos: Verdict[] = [];
  const progreso = { reintentos: 0 };
  const enVivo = boe !== undefined;
  const registrarError = (c: EvalCase, error: unknown) => {
    const incidencia = { caseId: c.id, motivo: error instanceof Error ? error.message : String(error) };
    if (boe?.bloqueo() !== undefined) return incidencia;
    if (enVivo && error instanceof LecturaBoeAusente) deriva.push(incidencia);
    else if (c.canario) throw error;
    else rechazados.push(incidencia);
  };
  let corteBoe: Incidencia | undefined;
  // La etapa parcial ejercita todo el banco sellado sin ejecutar sus controles de adjudicación.
  if (opciones.etapa === 'busqueda') return { validos: casos, rechazados, deriva, tecnicos, ...progreso, corteBoe };
  for (const c of casos) {
    try {
      const evidencia = await evidenciaConReintento(c, opciones, progreso, leerNorma, bloquesControl);
      if (evidencia === null) {
        tecnicos.push(judge(c, { kind: 'abstention', reason: 'fuente_no_disponible',
          message: 'No se pudo validar el caso contra el BOE', tried: [], candidates: [], notices: [] }));
        continue;
      }
      const validacion = probarControles(c, evidencia, umbral, enVivo);
      if (validacion.valid) validos.push(c);
      else (enVivo ? deriva : rechazados).push({ caseId: c.id, motivo: validacion.motivo ?? 'El caso no supera los controles' });
    } catch (error) {
      corteBoe = registrarError(c, error);
      if (corteBoe) break;
    }
  }
  return { validos, rechazados, deriva, tecnicos, ...progreso, corteBoe };
}

/** Lo que respondió el chat en un caso, para diagnosticar sin repetir la ejecución (el juez no lo usa). */
export function describirRespuesta(caseId: string, respuesta: FinalAnswer) {
  if (respuesta.kind === 'abstention') {
    // Búsquedas y normas candidatas: sin ellas no se distingue un fallo del cableado de uno de la búsqueda en vivo.
    const detalle = {
      caseId, kind: respuesta.kind, reason: respuesta.reason, text: respuesta.message,
    };
    const causaTecnica = respuesta.causaTecnica;
    return {
      ...detalle,
      ...(causaTecnica !== undefined && { causaTecnica }),
      intentos: respuesta.tried.map(({ source, terms }) => `${source}: ${terms}`),
      candidatas: respuesta.candidates.map(({ id }) => id),
    };
  }
  return {
    caseId, kind: respuesta.kind, text: respuesta.text, refDate: respuesta.evidence[0]?.refDate ?? null,
    evidencias: respuesta.evidence.map((e) => ({
      ref: e.ref, normaId: e.norma.id, blockId: e.block.blockId, idNorma: e.version.idNorma,
      fechaVigencia: e.version.fechaVigencia,
    })),
    quitadas: respuesta.audit.sentences.flatMap((f) => (f.kind === 'removed' ? [f.reason] : [])),
  };
}

function falloArchivo(ruta: string, cause: unknown) {
  return Object.assign(new Error(`${ruta}: ${String(cause)}`, { cause }), {
    code: (cause as NodeJS.ErrnoException | null)?.code,
  });
}

function propagarFallos(fallos: unknown[]) {
  if (fallos.length === 1) throw fallos[0];
  if (fallos.length > 1) throw new AggregateError(fallos, fallos.join('\n'));
}

async function guardarInforme(salidaDir: string, archivo: string, informe: object, publicados?: string[]): Promise<void> {
  const destino = join(salidaDir, archivo);
  const fallos: Error[] = [];
  await mkdir(salidaDir, { recursive: true });
  const temporal = join(salidaDir, `.${archivo}.${randomUUID()}.tmp`);
  const fichero = await open(temporal, 'wx');
  try {
    try {
      await fichero.writeFile(JSON.stringify(informe, null, 2) + '\n');
    } finally {
      await fichero.close();
    }
    // El enlace publica un archivo completo y falla con EEXIST si el destino ya existe.
    await link(temporal, destino);
    publicados?.push(destino);
  } catch (error) {
    fallos.push(falloArchivo(destino, error));
  }
  try {
    await rm(temporal, { force: true });
  } catch (error) {
    fallos.push(falloArchivo(temporal, error));
  }
  propagarFallos(fallos);
}

function cotaCasoMicroEur(c: EvalCase, opciones: Opciones, presupuesto: Presupuesto, modelo: string) {
  const { precios, preciosRedactor } = presupuesto;
  const cotaLlamada = (entrada: number, sistema: keyof typeof MAX_TOKENS, tarifa: PreciosEval = precios) => {
    const precioEntrada = Math.max(tarifa.entrada, tarifa.cacheRead, tarifa.cacheWrite);
    return Math.ceil(eurCost(entrada, MAX_TOKENS[sistema], precioEntrada, tarifa.salida) * 1_000_000);
  };
  const messages = historialParaPlan(c.historial ?? []);
  messages.push({ role: 'user', content: `Hoy es ${c.fecha_referencia}.\n${c.pregunta}` });
  const entradaPlan = entradaEstimada({
    system: PLANNER_SYSTEM, messages, effort: 'low', maxTokens: MAX_TOKENS[PLANNER_SYSTEM], jsonSchema: PLAN_JSON_SCHEMA,
  }, modelo);
  // Solo falla la fuente antes del verificador, redactor e implicación. Cada intento admite dos planes.
  const intentos = opciones.boe === undefined ? 1 : 1 + ESPERAS_REINTENTO_MS.length;
  const cotaPlan = intentos * 2 * cotaLlamada(entradaPlan, PLANNER_SYSTEM);
  if (opciones.etapa === 'busqueda') return cotaPlan;
  return cotaPlan
    + cotaLlamada(LIMITE_ENTRADA_TOKENS, WRITER_SYSTEM, preciosRedactor)
    + (opciones.verificador === false ? 0 : cotaLlamada(LIMITE_ENTRADA_TOKENS, VERIFIER_SYSTEM))
    + (opciones.implicacion ? cotaLlamada(LIMITE_ENTRADA_TOKENS, IMPLICACION_SYSTEM) : 0);
}

async function estimarLote(opciones: Opciones, casos: EvalCase[], replicas: number, modelo: string) {
  const { presupuesto } = opciones;
  if (presupuesto === undefined) return;
  const { topeEur, precios, preciosRedactor } = presupuesto;
  if (![topeEur, ...Object.values(precios), ...Object.values(preciosRedactor ?? {})].every((valor) => Number.isFinite(valor) && valor > 0)) {
    throw new Error('Configuración de gasto inválida');
  }
  const gasto = await presupuesto.gastoAcumuladoEur();
  if (!Number.isFinite(gasto) || gasto < 0) throw new Error('El gasto acumulado no es válido');
  const saldoMicroEur = Math.max(0, Math.floor(topeEur * 1_000_000) - Math.round(gasto * 1_000_000));
  const porCaso = casos.map((c) => cotaCasoMicroEur(c, opciones, presupuesto, modelo));
  const costeMicroEur = porCaso.reduce((suma, microEur) => suma + microEur, 0) * replicas;
  const saldoEur = saldoMicroEur / 1_000_000;
  const costeEstimadoEur = costeMicroEur / 1_000_000;
  if (!Number.isSafeInteger(costeMicroEur) || costeMicroEur > saldoMicroEur) {
    throw new Error(`La evaluación estima ${costeEstimadoEur.toFixed(4)} € y quedan ${saldoEur.toFixed(4)} €. Se requiere la aprobación del propietario antes de lanzarla.`);
  }
  return {
    origen: 'maxTokens', limiteEntradaTokens: LIMITE_ENTRADA_TOKENS,
    costeEstimadoEur, saldoEur, costePorCasoEur: Math.max(0, ...porCaso) / 1_000_000,
  };
}

function esCorteDeBusqueda(sitio: string | undefined) {
  return sitio === 'etapa_busqueda' || sitio === 'contador_tokens';
}

function corregirFalloFuente(final: FinalAnswer, boe?: BoeEvaluacion): FinalAnswer {
  if (final.kind !== 'abstention' || final.reason !== 'llm_no_disponible') return final;
  if (esCorteDeBusqueda(final.causaTecnica?.sitio)) return final;
  return boe?.falloTransitorio?.() ? { ...final, reason: 'fuente_no_disponible' } : final;
}

function veredictoVerificador(respuesta: FinalAnswer, opciones: Opciones): boolean | null {
  if (opciones.etapa === 'busqueda' || opciones.verificador === false) return null;
  if (respuesta.kind === 'answer') return true;
  if (respuesta.reason === 'sin_evidencia' && respuesta.message === 'La evidencia encontrada no responde a la pregunta') {
    return false;
  }
  return null;
}

type TrazaBusqueda = {
  candidatasPipeline: string[];
  bloquesPrevios: string[];
  versionesPrevias: VersionPrevia[];
};

function diagnosticarAuditoria(captura: DiagnosticoRetiradas | undefined, { salidas, parada }: RedactorIntento) {
  if (!captura) {
    return { origen: 'indeterminado', frases: null, retiradas: null, motivos: null,
      redactor: { estado: 'indeterminado' } } as const;
  }
  const { origen, frases, retiradas, motivos } = captura;
  const redactor = salidas > 1 ? { estado: 'indeterminado' } as const
    : parada === undefined ? { estado: 'no_disponible' } as const
    : { estado: 'disponible', stop_reason: parada } as const;
  // Hermano de motivos: los lectores sellados exigen que motivos conserve sus claves.
  const lineas = 'lineasRetiradas' in captura ? captura.lineasRetiradas : undefined;
  return { origen, frases, retiradas, motivos, redactor, ...(lineas && { lineasRetiradas: lineas }) };
}

type Tiempos = { reintentos: number; duracionMs: number };
type Detalle = ReturnType<typeof describirRespuesta> & TrazaBusqueda & Tiempos & {
  veredictoVerificador: boolean | null;
  diagnosticoAuditoria?: ReturnType<typeof diagnosticarAuditoria>;
  planEfectivo?: PlanEfectivo;
  seleccionVerificador?: SeleccionVerificador;
};
type ResultadoCaso = Tiempos & {
  fallo?: FalloVerificador;
  detalle?: Detalle;
  veredicto?: Verdict;
  error?: Incidencia & Tiempos;
  corteBoe?: Incidencia & Tiempos;
};

async function evaluarCaso(
  opciones: Opciones, c: EvalCase, connector: SourceConnector, sitios: MuestrasReplica, trazarPlan: boolean,
): Promise<ResultadoCaso> {
  const { boe, etapa } = opciones;
  // El bloqueo frena la cola global, pero no invalida respuestas independientes ya en vuelo.
  const bloqueoPropio = () => (boe?.casoBloqueado?.() ?? c.id) === c.id ? boe?.bloqueo() : undefined;
  const inicio = performance.now();
  const progreso = { reintentos: 0 };
  const tiempos = () => ({ ...progreso, duracionMs: Math.round(performance.now() - inicio) });
  let repetir = false;
  const ejecutar = reintentar(opciones, progreso, () => repetir);
  try {
    const runQuestion = montarPregunta(opciones, c, connector, trazarPlan);
    const { respuesta, traza, fallo, captura, redactor, publicada } = await ejecutar(() => intentoBoe.run({
      transitorio: false, caseId: c.id, verificaciones: 0, sitios, redactor: { salidas: 0 },
      ...abrirTrazaPlan(trazarPlan),
    }, async () => {
      const intento = intentoBoe.getStore()!;
      try {
        boe?.reiniciarFallo?.();
        const traza: TrazaBusqueda = { candidatasPipeline: [], bloquesPrevios: [], versionesPrevias: [] };
        const emit: EmitirEventoPipeline = (evento) => {
          if (evento.type === 'candidata') traza.candidatasPipeline.push(evento.normaId);
          if (evento.type === 'evidencia') {
            const { clave, version } = proyectarEvidencia(evento);
            traza.bloquesPrevios.push(clave);
            traza.versionesPrevias.push(version);
          }
        };
        let final: FinalAnswer | undefined;
        let captura: DiagnosticoRetiradas | undefined;
        const canal = abrirRetiradas(emit, { textos: trazarPlan });
        try {
          final = await runQuestion({ question: c.pregunta, history: c.historial ?? [] }, emit);
        } finally {
          captura = canal.cerrar(final);
        }
        const asistida = corregirFalloFuente(final, boe);
        repetir = boe !== undefined && boe.bloqueo() === undefined
          && asistida.kind === 'abstention' && asistida.reason === 'fuente_no_disponible';
        // Solo una observación permite atribuir el fallo a esta respuesta.
        const fallo = intento.verificaciones === 1 ? intento.primerFallo : undefined;
        return { respuesta: asistida, traza, fallo, captura, redactor: intento.redactor, publicada: trazaPublicada(intento.trazaPlan) };
      } finally {
        // Las tareas pendientes pueden conservar el contexto después de este intento.
        intento.sitios = undefined;
        intento.trazaPlan = undefined;
      }
    }));
    const medicion = tiempos();
    const detalle: Detalle = {
      ...describirRespuesta(c.id, respuesta), ...traza, ...medicion,
      veredictoVerificador: veredictoVerificador(respuesta, opciones), ...publicada,
    };
    if (detalle.kind === 'abstention' && detalle.reason === 'auditoria') {
      detalle.diagnosticoAuditoria = diagnosticarAuditoria(captura, redactor);
    }
    const bloqueo = bloqueoPropio();
    if (bloqueo !== undefined) {
      return { ...medicion, fallo, detalle: etapa ? detalle : undefined,
        corteBoe: { ...medicion, caseId: c.id, motivo: `BOE respondió HTTP ${bloqueo}` } };
    }
    return { ...medicion, fallo, detalle, veredicto: etapa ? undefined : judge(c, respuesta) };
  } catch (error) {
    const incidencia = { caseId: c.id, motivo: error instanceof Error ? error.message : String(error), ...tiempos() };
    if (bloqueoPropio() !== undefined) return { ...incidencia, corteBoe: incidencia };
    return { ...incidencia, error: incidencia };
  }
}

function resumirDuraciones(ms: number[]) {
  ms.sort((a, b) => a - b);
  const n = ms.length;
  const duracionMedianaMs = n ? (ms[Math.floor((n - 1) / 2)]! + ms[Math.floor(n / 2)]!) / 2 : null;
  return { duracionMedianaMs, duracionP95Ms: ms[Math.ceil(n * 0.95) - 1] ?? null };
}

function resumirMuestras(muestras: number[], noDisponibles = 0) {
  // JSON representa -0 como 0. Solo se normaliza la copia para las estadísticas.
  const ordenadas = muestras.map(n => n === 0 ? 0 : n).sort((a, b) => a - b);
  const disponibles = ordenadas.length;
  const percentil = (p: number) => ordenadas[Math.ceil(disponibles * p / 100) - 1] ?? null;
  return {
    disponibles, noDisponibles, maximo: ordenadas.at(-1) ?? null,
    p50: percentil(50), p90: percentil(90), p95: percentil(95), p99: percentil(99),
  };
}

function resumirSitio(sitio: ReturnType<typeof muestrasSitio>) {
  return {
    tokens: resumirMuestras(sitio.tokens, sitio.paradas.noDisponible),
    bytesVisibles: resumirMuestras(sitio.bytesVisibles),
    paradas: sitio.paradas,
    maxTokensSinTexto: sitio.maxTokensSinTexto,
    bytesVisiblesMaxTokens: resumirMuestras(sitio.bytesVisiblesMaxTokens),
  };
}

async function evaluarCasos(opciones: Opciones, validos: EvalCase[], connector: SourceConnector, trazarPlan: boolean) {
  const sitios = muestrasReplica();
  const cola = validos.entries();
  const casos: ResultadoCaso[] = [];
  let corteBoe: Incidencia | undefined;
  async function trabajar() {
    // next() asigna cada índice una sola vez, antes de ceder el control al pipeline.
    while (!corteBoe && opciones.boe?.bloqueo() === undefined) {
      const siguiente = cola.next();
      if (siguiente.done) return;
      const [i, caso] = siguiente.value;
      const resultado = await evaluarCaso(opciones, caso, connector, sitios, trazarPlan);
      casos[i] = resultado;
      corteBoe ??= resultado.corteBoe;
    }
  }
  await Promise.all(Array.from({ length: Math.min(opciones.concurrencia ?? 1, validos.length) }, trabajar));
  const salidasPorSitio = {
    planificador: resumirSitio(sitios.planificador), verificador: resumirSitio(sitios.verificador),
    redactor: resumirSitio(sitios.redactor), auditoria: resumirSitio(sitios.auditoria),
  };
  return {
    casos,
    veredictos: casos.flatMap(c => c.veredicto ?? []),
    respuestas: casos.flatMap(c => c.detalle ?? []),
    erroresPipeline: casos.flatMap(c => c.error ?? []),
    reintentos: casos.reduce((total, c) => total + c.reintentos, 0),
    tokensSalidaVerificador: salidasPorSitio.verificador.tokens, salidasPorSitio,
    duraciones: resumirDuraciones(casos.map(c => c.duracionMs)),
    corteBoe,
  };
}

function esFalloVerificador(causa: { sitio?: unknown; clase?: unknown } | null) {
  return causa !== null && typeof causa === 'object'
    && Object.hasOwn(causa, 'sitio') && Object.hasOwn(causa, 'clase')
    && causa.sitio === 'verificador_invalido' && causa.clase === 'salida_invalida';
}

function tieneCausaPropia(detalle: object): detalle is { causaTecnica?: unknown } {
  return Object.hasOwn(detalle, 'causaTecnica');
}

// Después del juez y del resumen, solo el detalle propio pasa a contener el JSON
// que compartirán el pendiente y el definitivo. El contenedor da a toJSON su clave real.
function proyectarCausas(casos: ResultadoCaso[], destino: string) {
  const fallosVerificador: FalloVerificador[] = [];
  const diagnostico = { json_ilegible: 0, esquema_invalido: 0, indeterminado: 0 };
  for (const { detalle, fallo } of casos) {
    if (!detalle || !tieneCausaPropia(detalle)) continue;
    try {
      const plano = JSON.parse(JSON.stringify({ causaTecnica: detalle.causaTecnica }));
      if (!Object.hasOwn(plano, 'causaTecnica')) {
        delete detalle.causaTecnica;
        continue;
      }
      const causa = plano.causaTecnica;
      detalle.causaTecnica = causa;
      if (esFalloVerificador(causa)) {
        const fila = fallo ?? falloVerificador('indeterminado', undefined);
        diagnostico[fila.motivo]++;
        fallosVerificador.push(fila);
      }
    } catch (error) {
      throw falloArchivo(destino, error);
    }
  }
  return { diagnosticoVerificador: diagnostico, fallosVerificador };
}

function configuracionLote(opciones: Opciones, bateria: string, sha256Bateria: string, modelo: string, sha256Fixtures?: string) {
  const { umbral, presupuesto } = opciones;
  return {
    ...(opciones.etapa === 'busqueda' ? { etapa: opciones.etapa, etapaParcial: true } : { juez: JUEZ }), bateria, sha256Bateria, sha256Fixtures: sha256Fixtures, fuente: opciones.boe ? 'boe-vivo' : 'fixtures',
    revisionGit: opciones.revisionGit, umbral, modelo, sha256CambiosGit: createHash('sha256').update('').digest('hex'),
    esfuerzoRedactor: opciones.esfuerzoRedactor ?? 'medium', verificador: opciones.verificador ?? true,
    implicacion: opciones.implicacion ?? false,
    precios: presupuesto?.preciosRedactor
      ? { ...presupuesto.precios, redactor: presupuesto.preciosRedactor }
      : presupuesto?.precios,
    modeloRedactor: opciones.modeloRedactor,
    ...(validarConcurrencia(opciones.concurrencia) > 1 && { concurrencia: opciones.concurrencia }),
  };
}

async function prepararLote(
  opciones: Opciones, casos: EvalCase[], bateria: string, sha256Bateria: string, modelo: string, replicas: number,
) {
  const { boe } = opciones;
  const snapshot = boe === undefined ? await leerFixtures(DIR_FIXTURES) : undefined;
  const connector = boe?.connector ?? createFixtureConnector(snapshot!.archivos);
  const config = configuracionLote(opciones, bateria, sha256Bateria, modelo, snapshot?.sha256);
  const huellaConfiguracion = createHash('sha256').update(JSON.stringify(config)).digest('hex');
  const validacion = await validarBateria(casos, opciones, connector, snapshot
    ? () => leerBloquesDeControl(snapshot.archivos) : cargarControlVivo);
  return {
    config, connector, huellaConfiguracion, validacion, consultasValidacion: boe?.consultas.slice(),
    duracionEstimadaSegundos: boe && estimarDuracion(casos, replicas),
    revalidarSaldo: boe !== undefined && validacion.corteBoe === undefined,
  };
}

function estimarDuracion(casos: EvalCase[], replicas: number) {
  const normas = new Set([...Object.keys(ANCLAS_CONTROL),
    ...casos.flatMap((c) => c.citas_esperadas.map(({ norma_id }) => norma_id))]);
  // Escenario orientativo: dos peticiones por norma para el control y 30 s por caso, incluidas las llamadas al modelo.
  return 2 * normas.size + 30 * casos.length * replicas;
}

function etiquetaLote(bateria: string, replicas: number, aprobado: boolean) {
  const v1Aprobada = aprobado && bateria === 'v1.2' && replicas === 3;
  return { v1Aprobada, aprobadoDesarrollo: aprobado && !v1Aprobada };
}

function resumirBusqueda(resultados: Awaited<ReturnType<typeof evaluarCasos>>, total: number) {
  const fallos = resultados.respuestas.filter((respuesta) => respuesta.kind === 'abstention');
  const peticionesGrandesRechazadas = fallos.filter(({ causaTecnica }) =>
    causaTecnica != null && esCorteDeBusqueda(causaTecnica.sitio)
    && 'entradaEstimada' in causaTecnica && Number(causaTecnica.entradaEstimada) > LIMITE_ENTRADA_TOKENS,
  ).length;
  const tecnicas = fallos.filter(({ reason, causaTecnica }) =>
    String(causaTecnica?.sitio) !== 'etapa_busqueda' && ['llm_no_disponible', 'fuente_no_disponible', 'presupuesto'].includes(reason),
  ).length;
  const erroresTecnicos = resultados.erroresPipeline.length + tecnicas;
  return { total, tecnicas, erroresTecnicos, peticionesGrandesRechazadas, reintentos: resultados.reintentos };
}

function resumirReplica(
  etapa: Etapa | undefined, resultados: Awaited<ReturnType<typeof evaluarCasos>>, veredictos: Verdict[],
  casos: EvalCase[], opciones: NonNullable<Parameters<typeof summarize>[2]>, corteBoe?: Incidencia,
) {
  if (etapa === 'busqueda') {
    const resumen = resumirBusqueda(resultados, casos.length);
    return {
      resumen: { ...resumen, codigoSalida: corteBoe || resumen.erroresTecnicos > 0 ? 2 : 0 },
      mensaje: corteBoe?.motivo,
    };
  }
  const resumen = summarize(veredictos, casos, opciones);
  return { resumen, mensaje: resumen.canarioAprobado ? 'Ejecución inválida: un canario aprobó' : corteBoe?.motivo };
}

async function publicarLote(salidaDir: string, informes: { archivo: string }[], pendientes: string[]) {
  const publicados: string[] = [];
  try {
    for (const informe of informes) {
      await guardarInforme(salidaDir, informe.archivo, informe, publicados);
    }
  } catch (error) {
    // Solo se retiran los enlaces creados aquí. La recuperación sigue completa.
    const fallos = [error];
    for (const ruta of publicados) {
      try {
        await rm(ruta);
      } catch (fallo) {
        fallos.push(falloArchivo(ruta, fallo));
      }
    }
    propagarFallos(fallos);
  }
  const fallos: Error[] = [];
  for (const ruta of pendientes) {
    try {
      await rm(ruta);
    } catch (error) {
      fallos.push(falloArchivo(ruta, error));
    }
  }
  if (fallos.length) {
    throw new AggregateError(fallos, `Lote publicado. Falló la limpieza de pendientes:\n${fallos.join('\n')}`);
  }
}

export async function ejecutarReplicas(opciones: Opciones, replicas: number) {
  validarReplicas(replicas);
  const concurrencia = validarConcurrencia(opciones.concurrencia);
  const { casosPath, prerregistroPath, salidaDir, ahora, presupuesto, boe } = opciones;
  const bateria = basename(casosPath, '.jsonl');
  const { casos, sha256Bateria } = await leerBateriaSellada(casosPath, prerregistroPath, bateria);
  const trazarPlan = bateria === 'v1.1' && sha256Bateria === SHA_V11_PUBLICA;
  const modelo = opciones.modelo ?? 'sin-modelo';
  if (!/^[\w.-]+$/u.test(modelo)) throw new Error('Identificador de modelo inválido');
  const estimacion = await estimarLote(opciones, casos, replicas, modelo);
  const entrada = await prepararLote(opciones, casos, bateria, sha256Bateria, modelo, replicas);
  const { config, connector, huellaConfiguracion, duracionEstimadaSegundos, validacion, consultasValidacion } = entrada;
  const estimacionFinal = entrada.revalidarSaldo ? await estimarLote(opciones, casos, replicas, modelo) : estimacion;
  const inicio = ahora().toISOString();
  const fecha = inicio.slice(0, 10);
  const lote = `${inicio.replaceAll(':', '-')}-${randomUUID()}`;
  await mkdir(salidaDir, { recursive: true });

  const pendientes: string[] = [];
  const etapaArchivo = opciones.etapa === 'busqueda' ? '-busqueda' : '';
  async function ejecutarReplica(replica: number) {
    const gastoInicial = presupuesto?.gastoEvaluacionEur() ?? 0;
    const desde = boe?.consultas.length;
    const resultados = await evaluarCasos(opciones, validacion.corteBoe ? [] : validacion.validos, connector, trazarPlan);
    const corteBoe = validacion.corteBoe ?? resultados.corteBoe;
    const costeEur = presupuesto === undefined ? undefined
      : Math.round((presupuesto.gastoEvaluacionEur() - gastoInicial) * 1_000_000) / 1_000_000;
    const porId = new Map([...resultados.veredictos, ...validacion.tecnicos].map(v => [v.caseId, v]));
    const veredictos = casos.flatMap(c => porId.get(c.id) ?? []);
    const { resumen, mensaje } = resumirReplica(opciones.etapa, resultados, veredictos, casos, {
      enVivo: boe !== undefined, deriva: validacion.deriva.map(({ caseId }) => caseId),
      reintentos: resultados.reintentos + validacion.reintentos, bloqueada: corteBoe !== undefined,
    }, corteBoe);
    const archivo = `${lote}${etapaArchivo}-r${replica}.json`;
    const consultasBoe = boe && [...consultasValidacion!, ...boe.consultas.slice(desde)];
    const pendiente = archivo + '.pendiente';
    const diagnosticos = proyectarCausas(resultados.casos, join(salidaDir, replicas > 1 ? pendiente : archivo));
    const informe = {
      ...config, concurrencia, fecha, inicio, lote, replica, replicas, archivo, huellaConfiguracion, estimacion: estimacionFinal, costeEur,
      respuestas: resultados.respuestas, erroresPipeline: resultados.erroresPipeline, reintentos: resultados.reintentos,
      veredictos, resumen: { ...resumen, ...resultados.duraciones }, rechazados: validacion.rechazados, deriva: validacion.deriva, corteBoe, mensaje,
      duracionEstimadaSegundos, consultasBoe,
      tokensSalidaVerificador: resultados.tokensSalidaVerificador,
      salidasPorSitio: resultados.salidasPorSitio,
      ...diagnosticos,
    };
    if (replicas > 1) {
      await guardarInforme(salidaDir, pendiente, {
        ...informe, resumen: { ...informe.resumen, ...etiquetaLote(bateria, replicas, false) },
      });
      pendientes.push(join(salidaDir, pendiente));
    }
    return informe;
  }

  const informes: [Awaited<ReturnType<typeof ejecutarReplica>>, ...Awaited<ReturnType<typeof ejecutarReplica>>[]] = [
    await ejecutarReplica(1),
  ];
  for (let replica = 2; replica <= replicas && informes.at(-1)?.resumen.codigoSalida !== 2; replica++) {
    informes.push(await ejecutarReplica(replica));
  }
  const codigoSalida = informes.reduce<number>((peor, informe) => Math.max(peor, informe.resumen.codigoSalida), 0);
  const aprobado = codigoSalida === 0 && opciones.etapa !== 'busqueda';
  const etiqueta = etiquetaLote(bateria, replicas, aprobado);
  const etiquetar = (informe: Awaited<ReturnType<typeof ejecutarReplica>>) => ({
    ...informe, resumen: { ...informe.resumen, ...etiqueta },
  });
  const [primero, ...resto] = informes;
  const publicados: [ReturnType<typeof etiquetar>, ...ReturnType<typeof etiquetar>[]] = [
    etiquetar(primero), ...resto.map(etiquetar),
  ];
  await publicarLote(salidaDir, publicados, pendientes);
  return { informes: publicados, aprobado, ...etiqueta, codigoSalida, duracionEstimadaSegundos };
}

export async function ejecutarEvaluacion(opciones: Opciones) {
  const { informes: [informe] } = await ejecutarReplicas(opciones, 1);
  return informe;
}
