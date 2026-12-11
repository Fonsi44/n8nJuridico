// NUEVO-PORQUE: sella la entrada, valida los controles y ejecuta el pipeline inyectado.
import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { link, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { z } from 'zod';
import { resolveVigencia } from '../src/core/vigencia';
import type { Block, Evidence, IsoDate, NormaMeta } from '../src/domain/types';
import { eurCost } from '../src/llm/budget';
import type { FinalAnswer, RunQuestion } from '../src/pipeline/contrato';
import { PLAN_JSON_SCHEMA } from '../src/pipeline/plan';
import { PLANNER_SYSTEM, WRITER_SYSTEM } from '../src/pipeline/prompts';
import { VERIFICACION_JSON_SCHEMA, VERIFIER_SYSTEM } from '../src/pipeline/verificador';
import type { SourceConnector } from '../src/sources/types';
import { bytesMaximosEvidencia, createFixtureConnector, leerBloquesDeControl, leerFixtures } from './fixtures';
import { answerFromDraft, coincideArticulo, judge, summarize, validateCase, type Verdict } from './judge';
import { CaseSchema, type EvalCase } from './schema';

const DIR_FIXTURES = join('tests', 'fixtures', 'boe');
export const MAX_EVIDENCIA = 8;
const JUEZ = 'juez-v2';
const ejecutar = promisify(execFile);
const VERSION_BATERIA = /^v\d+\.\d+$/u;
type ArchivosFixtures = Awaited<ReturnType<typeof leerFixtures>>['archivos'];

interface Presupuesto {
  topeEur: number;
  precios: { entrada: number; cacheRead: number; cacheWrite: number; salida: number };
  gastoAcumuladoEur: () => Promise<number>;
  gastoEvaluacionEur: () => number;
}

interface Opciones {
  casosPath: string;
  prerregistroPath: string;
  crearRunQuestion: (hoy: IsoDate, fixtures: SourceConnector) => RunQuestion;
  umbral: number;
  salidaDir: string;
  ahora: () => Date;
  modelo?: string;
  esfuerzoRedactor?: 'medium' | 'high';
  verificador?: boolean;
  presupuesto?: Presupuesto;
}

function validarReplicas(replicas: number): void {
  if (!Number.isSafeInteger(replicas) || replicas < 1) throw new Error('--replicas debe ser un entero positivo');
}

export function opcionesEval(args: string[]) {
  const { values } = parseArgs({ args, options: { bateria: { type: 'string' }, replicas: { type: 'string' } } });
  const bateria = values.bateria ?? 'v1.1';
  if (!VERSION_BATERIA.test(bateria)) throw new Error('--bateria debe tener el formato vN.N');
  const cantidad = values.replicas ?? '1';
  if (!/^\d+$/u.test(cantidad)) throw new Error('--replicas debe ser un entero positivo');
  const replicas = Number(cantidad);
  validarReplicas(replicas);
  return { bateria, replicas };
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

async function fuentesEsperadas(c: EvalCase, fixtures: SourceConnector) {
  const fuentes = new Map<string, { norma: NormaMeta; block: Block }>();
  for (const { norma_id, articulo } of c.citas_esperadas) {
    const [norma, bloques] = await Promise.all([fixtures.getMetadata(norma_id), fixtures.getFullText(norma_id)]);
    const candidatos = bloques.filter((block) => coincideArticulo(block, articulo));
    const [block] = candidatos;
    if (block === undefined || candidatos.length !== 1) throw new Error(`Artículo ausente o ambiguo: ${norma_id}/${articulo}`);
    fuentes.set(`${norma.id}/${block.blockId}`, { norma, block });
  }
  return [...fuentes.values()];
}

async function evidenciaDelCaso(
  c: EvalCase, fixtures: SourceConnector, bloquesControl: () => ReturnType<typeof leerBloquesDeControl>,
): Promise<Evidence[]> {
  const fuentes = c.citas_esperadas.length === 0
    ? await bloquesControl() : await fuentesEsperadas(c, fixtures);
  return fuentes.flatMap(({ norma, block }, i) => {
    const refDate = c.fecha_referencia;
    const vigencia = resolveVigencia(norma, block, refDate);
    if (vigencia.kind !== 'vigente') return [];
    return [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }];
  });
}

async function validarBateria(casos: EvalCase[], umbral: number, fixtures: SourceConnector, archivos: ArchivosFixtures) {
  let control: ReturnType<typeof leerBloquesDeControl> | undefined;
  const bloquesControl = () => control ??= leerBloquesDeControl(archivos);
  const validos: EvalCase[] = [];
  const rechazados: { caseId: string; motivo: string }[] = [];
  for (const c of casos) {
    try {
      const evidencia = await evidenciaDelCaso(c, fixtures, bloquesControl);
      const gold = answerFromDraft(c.borrador_oro, evidencia, umbral);
      const corrupt = answerFromDraft(c.respuesta_corrupta, evidencia, umbral);
      if (c.canario) {
        const abstencion = answerFromDraft('', [], umbral);
        if ([gold, corrupt, abstencion].some((respuesta) => judge(c, respuesta).aprobado)) {
          throw new Error(`Un control del canario ${c.id} aprueba`);
        }
        validos.push(c);
        continue;
      }
      const validacion = validateCase(c, gold, corrupt);
      if (validacion.valid) validos.push(c);
      else rechazados.push({ caseId: c.id, motivo: validacion.motivo ?? 'El caso no supera los controles' });
    } catch (error) {
      if (c.canario) throw error;
      rechazados.push({ caseId: c.id, motivo: error instanceof Error ? error.message : String(error) });
    }
  }
  return { validos, rechazados };
}

/** Lo que respondió el chat en un caso, para diagnosticar sin repetir la ejecución (el juez no lo usa). */
export function describirRespuesta(caseId: string, respuesta: FinalAnswer) {
  if (respuesta.kind === 'abstention') {
    return { caseId, kind: respuesta.kind, reason: respuesta.reason, text: respuesta.message };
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

async function guardarInforme(salidaDir: string, archivo: string, contenido: string): Promise<void> {
  await mkdir(salidaDir, { recursive: true });
  const temporal = join(salidaDir, `.${archivo}.${randomUUID()}.tmp`);
  try {
    await writeFile(temporal, contenido, { flag: 'wx' });
    // El enlace publica un archivo completo y falla con EEXIST si el destino ya existe.
    await link(temporal, join(salidaDir, archivo));
  } finally {
    await rm(temporal, { force: true });
  }
}

const InformeConCoste = z.object({
  inicio: z.iso.datetime(),
  huellaConfiguracion: z.string(),
  costeEur: z.number().positive(),
  veredictos: z.array(z.unknown()).min(1),
  resumen: z.object({ codigoSalida: z.union([z.literal(0), z.literal(1)]) }),
});

async function ultimoCosteComparable(dir: string, huella: string, casos: number) {
  const entradas = await readdir(dir, { withFileTypes: true });
  const informes = entradas.filter((e) => e.isFile() && /^\d{4}-\d{2}-\d{2}T.*-r\d+\.json$/u.test(e.name));
  const candidatos = await Promise.all(informes.map(async ({ name }) => {
    const ruta = join(dir, name);
    return { archivo: name, ruta, mtimeMs: (await stat(ruta)).mtimeMs };
  }));
  candidatos.sort((a, b) => b.mtimeMs - a.mtimeMs || b.archivo.localeCompare(a.archivo, 'en', { numeric: true }));
  for (const { archivo, ruta } of candidatos) {
    try {
      const dato: unknown = JSON.parse(await readFile(ruta, 'utf8'));
      const r = InformeConCoste.safeParse(dato);
      if (r.success && r.data.huellaConfiguracion === huella && r.data.veredictos.length === casos) {
        return { origen: archivo, costePorCasoEur: r.data.costeEur / casos };
      }
    } catch (error) {
      if (!(error instanceof SyntaxError) && !(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
    }
  }
}

async function cotaCostePorCaso(casos: EvalCase[], archivos: ArchivosFixtures, verificador: boolean, presupuesto: Presupuesto) {
  // Límites de salida de makePlan (dos intentos), verificarEvidencia y runQuestion.
  const maxTokensPlan = 2000;
  const salidas = 2 * maxTokensPlan + Number(verificador) * 1000 + 4000;
  const bytesPregunta = Math.max(0, ...casos.map((c) => Buffer.byteLength(c.pregunta)));
  const bytesHistorial = Math.max(0, ...casos.map((c) => (c.historial ?? []).slice(-6)
    .reduce((suma, turno) => suma + Buffer.byteLength(turno.content.slice(0, 2000)), 0)));
  const bytesEvidencia = await bytesMaximosEvidencia(archivos, MAX_EVIDENCIA);
  // Se reserva un token por byte de entrada y margen para el formato del proveedor.
  const plan = Buffer.byteLength(PLANNER_SYSTEM + JSON.stringify(PLAN_JSON_SCHEMA)) + bytesPregunta + bytesHistorial + 1024;
  const preguntaAutonoma = Math.max(bytesPregunta, maxTokensPlan * 16);
  const redaccion = bytesEvidencia + preguntaAutonoma + 1024;
  const entradas = 2 * plan + redaccion + Buffer.byteLength(WRITER_SYSTEM)
    + Number(verificador) * (redaccion + Buffer.byteLength(VERIFIER_SYSTEM + JSON.stringify(VERIFICACION_JSON_SCHEMA)));
  const { entrada, cacheRead, cacheWrite, salida } = presupuesto.precios;
  return eurCost(entradas, salidas, Math.max(entrada, cacheRead, cacheWrite), salida)
    + (3 + Number(verificador)) / 1_000_000; // Redondeo por llamada del almacén.
}

async function estimarLote(opciones: Opciones, casos: EvalCase[], archivos: ArchivosFixtures, replicas: number, huella: string) {
  const presupuesto = opciones.presupuesto;
  if (presupuesto === undefined) return;
  const { topeEur, precios } = presupuesto;
  if (![topeEur, ...Object.values(precios)].every((valor) => Number.isFinite(valor) && valor > 0)) {
    throw new Error('Configuración de gasto inválida');
  }
  const gasto = await presupuesto.gastoAcumuladoEur();
  if (!Number.isFinite(gasto) || gasto < 0) throw new Error('El gasto acumulado no es válido');
  const saldoMicroEur = Math.max(0, Math.round(topeEur * 1_000_000) - Math.round(gasto * 1_000_000));
  const referencia = await ultimoCosteComparable(opciones.salidaDir, huella, casos.length) ?? {
    origen: 'maxTokens',
    costePorCasoEur: await cotaCostePorCaso(casos, archivos, opciones.verificador ?? true, presupuesto),
  };
  const costeMicroEur = Math.round(referencia.costePorCasoEur * casos.length * replicas * 1_000_000);
  const saldoEur = saldoMicroEur / 1_000_000;
  const costeEstimadoEur = costeMicroEur / 1_000_000;
  if (costeMicroEur > saldoMicroEur) {
    throw new Error(`La evaluación estima ${costeEstimadoEur.toFixed(4)} € y quedan ${saldoEur.toFixed(4)} €. Se requiere la aprobación del propietario antes de lanzarla.`);
  }
  return { ...referencia, costeEstimadoEur, saldoEur };
}

async function evaluarCasos(opciones: Opciones, validos: EvalCase[], fixtures: SourceConnector) {
  const veredictos: Verdict[] = [];
  const respuestas: ReturnType<typeof describirRespuesta>[] = [];
  const erroresPipeline: { caseId: string; motivo: string }[] = [];
  for (const c of validos) {
    try {
      const runQuestion = opciones.crearRunQuestion(c.fecha_referencia, fixtures);
      const respuesta = await runQuestion({ question: c.pregunta, history: c.historial ?? [] }, () => {});
      const veredicto = judge(c, respuesta);
      const descripcion = describirRespuesta(c.id, respuesta);
      veredictos.push(veredicto);
      respuestas.push(descripcion);
    } catch (error) {
      erroresPipeline.push({ caseId: c.id, motivo: error instanceof Error ? error.message : String(error) });
    }
  }
  return { veredictos, respuestas, erroresPipeline };
}

export async function ejecutarReplicas(opciones: Opciones, replicas: number) {
  validarReplicas(replicas);
  const { casosPath, prerregistroPath, salidaDir, ahora, umbral, presupuesto } = opciones;
  const bateria = basename(casosPath, '.jsonl');
  const { casos, sha256Bateria } = await leerBateriaSellada(casosPath, prerregistroPath, bateria);
  const modelo = opciones.modelo ?? 'sin-modelo';
  if (!/^[\w.-]+$/u.test(modelo)) throw new Error('Identificador de modelo inválido');
  const [snapshot, git, cambios] = await Promise.all([
    leerFixtures(DIR_FIXTURES),
    ejecutar('git', ['rev-parse', 'HEAD'], { timeout: 5000 }),
    ejecutar('git', ['--no-optional-locks', 'diff', '--no-ext-diff', '--no-textconv', 'HEAD', '--',
      'src', 'eval/*.ts', 'package.json', 'pnpm-lock.yaml'], { timeout: 5000, maxBuffer: 8 * 1024 * 1024 }),
  ]);
  const config = {
    juez: JUEZ, bateria, sha256Bateria, sha256Fixtures: snapshot.sha256, revisionGit: git.stdout.trim(), umbral, modelo,
    sha256CambiosGit: createHash('sha256').update(cambios.stdout).digest('hex'),
    esfuerzoRedactor: opciones.esfuerzoRedactor ?? 'medium', verificador: opciones.verificador ?? true,
    precios: presupuesto?.precios,
  };
  const huellaConfiguracion = createHash('sha256').update(JSON.stringify(config)).digest('hex');
  const fixtures = createFixtureConnector(snapshot.archivos);
  const { validos, rechazados } = await validarBateria(casos, umbral, fixtures, snapshot.archivos);
  await mkdir(salidaDir, { recursive: true });
  const estimacion = await estimarLote(opciones, casos, snapshot.archivos, replicas, huellaConfiguracion);
  const inicio = ahora().toISOString();
  const fecha = inicio.slice(0, 10);
  const lote = `${inicio.replaceAll(':', '-')}-${randomUUID()}`;

  async function ejecutarReplica(replica: number) {
    const gastoInicial = presupuesto?.gastoEvaluacionEur() ?? 0;
    const resultados = await evaluarCasos(opciones, validos, fixtures);
    const costeEur = presupuesto === undefined ? undefined
      : Math.round((presupuesto.gastoEvaluacionEur() - gastoInicial) * 1_000_000) / 1_000_000;
    const resumen = summarize(resultados.veredictos, casos);
    const mensaje = resumen.canarioAprobado ? 'Ejecución inválida: un canario aprobó' : undefined;
    const archivo = `${lote}-r${replica}.json`;
    const informe = {
      ...config, fecha, inicio, lote, replica, replicas, archivo, huellaConfiguracion, estimacion, costeEur,
      ...resultados, resumen, rechazados, mensaje,
    };
    await guardarInforme(salidaDir, archivo, JSON.stringify(informe, null, 2) + '\n');
    return informe;
  }

  const informes: [Awaited<ReturnType<typeof ejecutarReplica>>, ...Awaited<ReturnType<typeof ejecutarReplica>>[]] = [
    await ejecutarReplica(1),
  ];
  for (let replica = 2; replica <= replicas; replica++) informes.push(await ejecutarReplica(replica));
  const codigoSalida = informes.reduce<number>((peor, informe) => Math.max(peor, informe.resumen.codigoSalida), 0);
  return { informes, aprobado: codigoSalida === 0, codigoSalida };
}

export async function ejecutarEvaluacion(opciones: Opciones) {
  const { informes: [informe] } = await ejecutarReplicas(opciones, 1);
  return informe;
}
