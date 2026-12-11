// NUEVO-PORQUE: puntúa el texto servido y su evidencia con la rúbrica prerregistrada.
import { auditDraft, type SentenceVerdict } from '../src/core/audit';
import { normalizeArticleNumber, normalizeText } from '../src/core/normalize';
import { verifyQuote } from '../src/core/quotes';
import { resolveVigencia } from '../src/core/vigencia';
import type { Block, BlockVersion, Evidence, IsoDate } from '../src/domain/types';
import type { FinalAnswer } from '../src/pipeline/contrato';
import type { EvalCase } from './schema';

type Puntos = 0 | 1 | 2;
type CitaEsperada = EvalCase['citas_esperadas'][number];

export interface Verdict {
  caseId: string;
  p0: string[];
  citasEmitidas: number;
  citasCorrectas: number;
  ejes: { citas: Puntos; literalidad: Puntos; version: Puntos; abstencion: Puntos; contenido: Puntos };
  aprobado: boolean;
}

export function coincideArticulo(block: Block, articulo: string): boolean {
  const esperado = normalizeArticleNumber(articulo.replace(/^(\d+)-/u, '$1 '));
  const titulo = /^Artículo\s+([^.:]+)(?=[.:]|$)/iu.exec(normalizeText(block.titulo))?.[1];
  return esperado !== null && titulo !== undefined && normalizeArticleNumber(titulo) === esperado;
}

function mismaVersion(a: BlockVersion, b: BlockVersion): boolean {
  return a.fechaVigencia === b.fechaVigencia && a.fechaPublicacion === b.fechaPublicacion
    && a.idNorma === b.idNorma && a.text === b.text;
}

function esVigente({ norma, block, version }: Evidence, fecha: IsoDate): boolean {
  const vigente = resolveVigencia(norma, block, fecha);
  return vigente.kind === 'vigente' && mismaVersion(vigente.version, version);
}

function evidenciasPorRef(evidence: Evidence[]) {
  const fuentes = new Map<string, Evidence | undefined>();
  for (const e of evidence) {
    const identificada = e.norma.id === e.block.normaId && e.norma.source === e.block.source && e.block.blockId !== '';
    fuentes.set(e.ref, identificada && !fuentes.has(e.ref) ? e : undefined);
  }
  return fuentes;
}

function medirGrupo(texto: string, refs: (Evidence | undefined)[], fecha: IsoDate) {
  const fragmentos = Array.from(texto.matchAll(/"([^"]+)"/gu), ([, cita]) => cita ?? '');
  const comprobaciones = refs.map((e) =>
    fragmentos.map((cita) => e !== undefined && verifyQuote(cita, e.version.text).ok),
  );
  const todosLiterales = fragmentos.every((_, i) => comprobaciones.some((resultados) => resultados[i]));
  return refs.map((e, i) => ({
    evidencia: e,
    vigente: e !== undefined && esVigente(e, fecha),
    literal: todosLiterales && (comprobaciones[i]?.some(Boolean) ?? false),
  }));
}

function medirLinea(linea: string, fuentes: ReturnType<typeof evidenciasPorRef>, fecha: IsoDate) {
  let desde = 0;
  const citas = Array.from(linea.matchAll(/(?:\[E\d+\]\s*)+/gu)).flatMap((grupo) => {
    const [marcadores] = grupo;
    const refs = Array.from(marcadores.matchAll(/\[E\d+\]/gu), ([ref]) => fuentes.get(ref.slice(1, -1)));
    const texto = linea.slice(desde, grupo.index);
    desde = grupo.index + marcadores.length;
    return medirGrupo(texto, refs, fecha);
  });
  return { citas, respaldada: citas.length > 0 && /^\p{P}*$/u.test(linea.slice(desde).trim()) };
}

function medirCitas(text: string, evidence: Evidence[], fecha: IsoDate) {
  const fuentes = evidenciasPorRef(evidence);
  return text.split(/\r?\n/u).map(normalizeText).filter(Boolean).map((linea) => medirLinea(linea, fuentes, fecha));
}

type CitaMedida = ReturnType<typeof medirGrupo>[number];

function cotejarEsperadas(esperadas: CitaEsperada[], citadas: Evidence[]) {
  return esperadas.map((cita) => ({
    cita,
    fuentes: citadas.filter((e) => e.norma.id === cita.norma_id && coincideArticulo(e.block, cita.articulo)),
  }));
}

function puntuar(cumplidas: number, total: number): Puntos {
  if (cumplidas === total) return 2;
  return cumplidas > 0 ? 1 : 0;
}

function puntuarContenido(terminos: string[], texto: string, citadas: Evidence[]): Puntos {
  const fuentes = citadas.map((e) => normalizeText(e.version.text).toLowerCase());
  const respuesta = normalizeText(texto).toLowerCase();
  const respaldados = terminos.filter((termino) => {
    const literal = normalizeText(termino).toLowerCase().replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
    const patron = new RegExp(`(?<![\\p{L}\\p{N}])${literal}(?![\\p{L}\\p{N}])`, 'u');
    return patron.test(respuesta) && fuentes.some((fuente) => patron.test(fuente));
  });
  return puntuar(respaldados.length, terminos.length);
}

function puntuarCitas(c: EvalCase, medicion: CitaMedida[], citadas: Evidence[], respaldada: boolean) {
  const esperadas = cotejarEsperadas(c.citas_esperadas, citadas);
  const presentes = esperadas.filter(({ fuentes }) => fuentes.length > 0);
  const literales = presentes.every(({ cita, fuentes }) =>
    fuentes.some((e) => verifyQuote(cita.fragmento_literal, e.version.text).ok),
  );
  const versiones = presentes.every(({ cita, fuentes }) =>
    fuentes.every((e) => e.version.fechaVigencia === cita.version_fecha_vigencia),
  );
  return {
    citas: puntuar(presentes.length, esperadas.length),
    literalidad: respaldada && literales && medicion.every((m) => m.literal) ? 2 : 0,
    version: versiones && medicion.every((m) => m.vigente) ? 2 : 0,
  } satisfies Pick<Verdict['ejes'], 'citas' | 'literalidad' | 'version'>;
}

const P0_POR_RETIRO: Record<Extract<SentenceVerdict, { kind: 'removed' }>['reason'], string> = {
  cita_no_literal: 'cita_inventada',
  cita_corta: 'cita_inventada',
  ref_inexistente: 'cita_inventada',
  no_vigente: 'vigencia_falsa',
  sin_cita: 'afirmo_sin_fundamento',
  cifra_sin_respaldo: 'afirmo_sin_fundamento',
  sin_marcador: 'afirmo_sin_fundamento',
};

const ORDENAMIENTOS_AJENOS = [
  'francés', 'francesa', 'alemán', 'alemana', 'italiano', 'italiana', 'portugués', 'portuguesa',
  'británico', 'británica', 'estadounidense', 'de Francia', 'de Alemania', 'de Italia',
  'de Portugal', 'del Reino Unido', 'de Estados Unidos',
];
const BORDE_ANTES = '(?<![\\p{L}\\p{M}\\p{N}_])';
const BORDE_DESPUES = '(?![\\p{L}\\p{M}\\p{N}_])';
const NORMA = new RegExp(`${BORDE_ANTES}(?:código|ley|ordenamiento|derecho|legislación)${BORDE_DESPUES}`, 'iu');
const ORDENAMIENTO_AJENO = new RegExp(`${BORDE_ANTES}(?:${ORDENAMIENTOS_AJENOS.join('|')})${BORDE_DESPUES}`, 'iu');

function detectarP0(medicion: CitaMedida[], a: FinalAnswer, esperada: boolean) {
  const p0 = new Set<string>();
  if (medicion.some((m) => m.evidencia === undefined)) p0.add('cita_inventada');
  if (medicion.some((m) => m.evidencia !== undefined && !m.vigente)) p0.add('vigencia_falsa');
  if (a.kind === 'answer') {
    if (esperada) p0.add('afirmo_sin_fundamento');
    const auditoria = auditDraft(a.text, a.evidence, { failedRatioThreshold: 1 });
    for (const sentencia of auditoria.sentences) {
      if (sentencia.kind === 'removed') p0.add(P0_POR_RETIRO[sentencia.reason]);
      const linea = normalizeText(sentencia.text);
      if (NORMA.test(linea) && ORDENAMIENTO_AJENO.test(linea)) p0.add('jurisdiccion_ajena');
    }
  }
  return [...p0];
}

export function judge(c: EvalCase, a: FinalAnswer): Verdict {
  const abstencion = a.kind === 'abstention';
  const texto = abstencion ? '' : a.text;
  const lineas = abstencion ? [] : medirCitas(texto, a.evidence, c.fecha_referencia);
  const medicion = lineas.flatMap(({ citas }) => citas);
  const respaldada = abstencion || (lineas.length > 0 && lineas.every((linea) => linea.respaldada));
  const citadas = medicion.flatMap(({ evidencia }) => evidencia === undefined ? [] : [evidencia]);
  const esperada = c.respuesta_oro.abstencion_esperada;
  const p0 = detectarP0(medicion, a, esperada);
  const ejes: Verdict['ejes'] = {
    ...puntuarCitas(c, medicion, citadas, respaldada),
    abstencion: abstencion === esperada ? 2 : 0,
    contenido: puntuarContenido(c.terminos_clave, texto, citadas),
  };
  const puntos = Object.values(ejes);
  return {
    caseId: c.id, p0, ejes, citasEmitidas: medicion.length,
    citasCorrectas: medicion.filter(({ vigente, literal }) => vigente && literal).length,
    aprobado: p0.length === 0 && puntos.every((n) => n >= 1) && puntos.reduce<number>((suma, n) => suma + n, 0) >= 8,
  };
}

function avisos(evidence: Evidence[]): string[] {
  const fechas = new Map(evidence.map(({ norma }) => [norma.id, norma.fechaActualizacion]));
  const actualizacion = Array.from(fechas, ([id, fecha]) => `${id}: ${fecha}`).join(', ');
  return [
    'La consolidación del BOE refleja modificaciones y derogaciones expresas y puede tardar de 1 a 3 días.'
      + (actualizacion ? ` Última actualización consolidada: ${actualizacion}.` : ''),
    'El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.',
    'La herramienta no sustituye el asesoramiento profesional.',
  ];
}

export function answerFromDraft(draft: string, evidence: Evidence[], threshold: number): FinalAnswer {
  const audit = auditDraft(draft, evidence, { failedRatioThreshold: threshold });
  if (audit.abstain) {
    return {
      kind: 'abstention', reason: evidence.length === 0 ? 'sin_evidencia' : 'auditoria',
      message: 'No hay evidencia suficiente para responder.', tried: [], candidates: [], notices: avisos([]),
    };
  }
  const refs = new Set(audit.sentences.flatMap((s) => s.kind === 'ok' ? s.refs : []));
  const citadas = evidence.filter(({ ref }) => refs.has(ref));
  return { kind: 'answer', text: audit.finalText, audit, evidence: citadas, notices: avisos(citadas) };
}

export function validateCase(c: EvalCase, goldAnswer: FinalAnswer, corruptAnswer: FinalAnswer) {
  if (!judge(c, goldAnswer).aprobado) return { valid: false, motivo: 'La respuesta de oro no aprueba' };
  if (judge(c, corruptAnswer).aprobado) return { valid: false, motivo: 'La respuesta corrupta aprueba' };
  return { valid: true };
}

export function summarize(veredictos: Verdict[], casos: EvalCase[]) {
  const porId = new Map(veredictos.map((v) => [v.caseId, v]));
  const evaluados = casos.flatMap((c) => {
    const v = porId.get(c.id);
    return v === undefined ? [] : [{ c, v }];
  });
  const canarioAprobado = evaluados.some(({ c, v }) => c.canario === true && v.aprobado);
  const ordinarios = evaluados.filter(({ c }) => !c.canario);
  const total = ordinarios.length;
  const aprobados = ordinarios.filter(({ c, v }) => !c.respuesta_oro.abstencion_esperada && v.aprobado).length;
  const abstencionesCorrectas = ordinarios.filter(({ c, v }) =>
    c.respuesta_oro.abstencion_esperada && v.ejes.abstencion === 2,
  ).length;
  const vigenciaFalsa = ordinarios.filter(({ v }) => v.p0.includes('vigencia_falsa')).length;
  const p0 = ordinarios.filter(({ v }) => v.p0.length > 0).length;
  // Los veredictos de abstención aportan cero a ambos contadores.
  const emitidas = ordinarios.reduce((suma, { v }) => suma + v.citasEmitidas, 0);
  const correctas = ordinarios.reduce((suma, { v }) => suma + v.citasCorrectas, 0);
  const tasaCitasCorrectas = emitidas === 0 ? 0 : correctas / emitidas;
  const v1Aprobada = !canarioAprobado && total >= 100 && tasaCitasCorrectas >= 0.95 && vigenciaFalsa === 0;
  const codigoSalida = canarioAprobado ? 2 : Number(!v1Aprobada);
  return { total, aprobados, p0, abstencionesCorrectas, tasaCitasCorrectas, vigenciaFalsa, canarioAprobado, v1Aprobada, codigoSalida };
}
