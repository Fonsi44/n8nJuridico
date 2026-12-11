// NUEVO-PORQUE: sella la entrada, valida los controles y ejecuta el pipeline inyectado.
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { resolveVigencia } from '../src/core/vigencia';
import type { Block, Evidence, IsoDate, NormaMeta } from '../src/domain/types';
import type { FinalAnswer, RunQuestion } from '../src/pipeline/contrato';
import type { SourceConnector } from '../src/sources/types';
import { createFixtureConnector, leerBloquesDeControl } from './fixtures';
import { answerFromDraft, coincideArticulo, judge, summarize, validateCase, type Verdict } from './judge';
import { CaseSchema, type EvalCase } from './schema';

interface Opciones {
  casosPath: string;
  prerregistroPath: string;
  crearRunQuestion: (hoy: IsoDate) => RunQuestion;
  umbral: number;
  salidaDir: string;
  ahora: () => Date;
  modelo?: string;
}

async function leerBateriaSellada(casosPath: string, prerregistroPath: string, version: string): Promise<EvalCase[]> {
  let sello = await readFile(prerregistroPath, 'utf8');
  if (/^v\d+\.\d+$/u.test(version)) {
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
  return contenido.toString('utf8').split(/\r?\n/u).flatMap((linea, i) => {
    if (!linea.trim()) return [];
    const c = CaseSchema.parse(JSON.parse(linea));
    if (ids.has(c.id)) throw new Error(`Identificador duplicado en línea ${i + 1}: ${c.id}`);
    ids.add(c.id);
    return [c];
  });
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

async function evidenciaDelCaso(c: EvalCase, fixtures: SourceConnector, dirFixtures: string): Promise<Evidence[]> {
  const fuentes = c.citas_esperadas.length === 0
    ? await leerBloquesDeControl(dirFixtures) : await fuentesEsperadas(c, fixtures);
  return fuentes.flatMap(({ norma, block }, i) => {
    const refDate = c.fecha_referencia;
    const vigencia = resolveVigencia(norma, block, refDate);
    if (vigencia.kind !== 'vigente') return [];
    return [{ ref: `E${i + 1}`, norma, block, version: vigencia.version, refDate }];
  });
}

async function validarBateria(casos: EvalCase[], umbral: number, version: string) {
  const dirFixtures = join('tests', 'fixtures', 'boe');
  const fixtures = createFixtureConnector(dirFixtures);
  const validos: EvalCase[] = [];
  const rechazados: { caseId: string; motivo: string }[] = [];
  for (const c of casos) {
    const controlNegativo = c.canario && version === 'v1.1';
    try {
      const evidencia = await evidenciaDelCaso(c, fixtures, dirFixtures);
      const gold = answerFromDraft(c.borrador_oro, evidencia, umbral);
      const corrupt = answerFromDraft(c.respuesta_corrupta, evidencia, umbral);
      if (controlNegativo) {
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
      if (controlNegativo) throw error;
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
    await rename(temporal, join(salidaDir, archivo));
  } finally {
    await rm(temporal, { force: true });
  }
}

export async function ejecutarEvaluacion({ casosPath, prerregistroPath, crearRunQuestion, umbral, salidaDir, ahora, modelo }: Opciones) {
  const version = basename(casosPath, '.jsonl');
  const casos = await leerBateriaSellada(casosPath, prerregistroPath, version);
  const nombreModelo = modelo ?? 'sin-modelo';
  if (!/^[\w.-]+$/u.test(nombreModelo)) throw new Error('Identificador de modelo inválido');
  const fecha = ahora().toISOString().slice(0, 10);
  const { validos, rechazados } = await validarBateria(casos, umbral, version);
  const veredictos: Verdict[] = [];
  const respuestas: ReturnType<typeof describirRespuesta>[] = [];
  for (const c of validos) {
    const runQuestion = crearRunQuestion(c.fecha_referencia);
    const respuesta = await runQuestion({ question: c.pregunta, history: c.historial ?? [] }, () => {});
    veredictos.push(judge(c, respuesta));
    respuestas.push(describirRespuesta(c.id, respuesta));
  }
  const resumen = summarize(veredictos, validos);
  const mensaje = resumen.canarioAprobado ? 'Ejecución inválida: un canario aprobó' : undefined;
  const informe = { fecha, modelo: nombreModelo, veredictos, resumen, rechazados, mensaje, respuestas };
  await guardarInforme(salidaDir, `${fecha}-${nombreModelo}.json`, JSON.stringify(informe, null, 2) + '\n');
  return informe;
}
