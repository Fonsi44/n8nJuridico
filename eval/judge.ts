// NUEVO-PORQUE: puntúa el texto servido y su evidencia con la rúbrica prerregistrada.
import { auditDraft, type SentenceVerdict } from '../src/core/audit';
import { cotejarGrupo, evidenciasPorRef, evidenciaVigente, vincularCitas } from '../src/core/citas';
import { normalizeArticleNumber, normalizeText } from '../src/core/normalize';
import { verifyQuote } from '../src/core/quotes';
import type { Block, Evidence, IsoDate } from '../src/domain/types';
import type { FinalAnswer, MotivoAbstencion } from '../src/pipeline/contrato';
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
  abstencion?: MotivoAbstencion;
}

const ABSTENCIONES_TECNICAS = new Set<MotivoAbstencion>(['presupuesto', 'llm_no_disponible', 'fuente_no_disponible']);

export function coincideArticulo(block: Block, articulo: string): boolean {
  const esperado = normalizeArticleNumber(articulo.replace(/^(\d+)-/u, '$1 '));
  const titulo = /^Artículo\s+([^.:]+)(?=[.:]|$)/iu.exec(normalizeText(block.titulo))?.[1];
  return esperado !== null && titulo !== undefined && normalizeArticleNumber(titulo) === esperado;
}

function medirGrupo(citas: string[] | null, refs: (Evidence | undefined)[], fecha: IsoDate) {
  const { literales } = cotejarGrupo(citas, refs);
  return refs.map((e, i) => ({
    evidencia: e,
    vigente: e !== undefined && evidenciaVigente(e, fecha),
    literal: literales[i] === true,
  }));
}

function medirLinea(linea: string, fuentes: ReturnType<typeof evidenciasPorRef>, fecha: IsoDate) {
  const { grupos, finalRespaldado } = vincularCitas(linea);
  const citas = grupos.flatMap((grupo) => medirGrupo(grupo.citas, grupo.refs.map((ref) => fuentes.get(ref)), fecha));
  return { citas, respaldada: citas.length > 0 && finalRespaldado };
}

function medirCitas(text: string, evidence: Evidence[], fecha: IsoDate) {
  const fuentes = evidenciasPorRef(evidence);
  return text.split(/\r?\n/u).filter((linea) => normalizeText(linea) !== '').map((linea) => medirLinea(linea, fuentes, fecha));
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
  'argentin[oa]', 'bolivian[oa]', 'brasileñ[oa]', 'chilen[oa]', 'colombian[oa]', 'costarricense',
  'cuban[oa]', 'dominican[oa]', 'ecuatorian[oa]', 'guatemaltec[oa]', 'hondureñ[oa]', 'mexican[oa]',
  'nicaragüense', 'panameñ[oa]', 'paraguay[oa]', 'peruan[oa]', 'salvadoreñ[oa]', 'uruguay[oa]', 'venezolan[oa]',
  'de (?:Argentina|Bolivia|Brasil|Chile|Colombia|Costa Rica|Cuba|Ecuador|Guatemala|Honduras|México|Nicaragua|Panamá|Paraguay|Perú|República Dominicana|Uruguay|Venezuela)',
];
const BORDE_ANTES = '(?<![\\p{L}\\p{M}\\p{N}_])';
const BORDE_DESPUES = '(?![\\p{L}\\p{M}\\p{N}_])';
const NORMA_AJENA = new RegExp(
  `${BORDE_ANTES}(?:código|ley|ordenamiento|derecho|legislación)(?:\\s+(?:civil|penal|procesal|mercantil|laboral|tributari[oa]|administrativ[oa]|jurídic[oa]|federal))*\\s+(?:${ORDENAMIENTOS_AJENOS.join('|')})${BORDE_DESPUES}`,
  'iu',
);
const CLAUSULAS = /[.;!?]|\b(?:pero|sino|aunque|mientras que)\b|\by\s+(?=(?:sí\s|(?:se aplica|rige)\b))/iu;
const APLICACION = new RegExp(
  `${BORDE_ANTES}(?:aplica(?:n|r|rse|rá|rán|ble|ción)?|rigen?|regirán?|rija|según|conforme|dispone|establece|prevé|exige|obliga|permite|prohíbe|de acuerdo con|de conformidad con|se (?:apoya|basa|funda) en)${BORDE_DESPUES}`,
  'iu',
);
const DESCARTE = [
  /\b(?:no|nunca|tampoco|jamás) (?:(?:corresponde|cabe|procede|puede|debe|es|resulta|se|ha de|será) )*(?:aplica\p{L}*|rige|de aplicación|resultar aplicable|resolver(?:á|ía)? (?:según|conforme))\b/iu,
  /\b(?:sin aplicar|(?:descart|exclu)\p{L}*|inaplicable|a diferencia del?|como (?:mera )?referencia (?:comparada|de derecho comparado))\b/iu,
];

function invocaNormaAjena(texto: string): boolean {
  return normalizeText(texto).replace(/\b(arts?)\./giu, '$1').split(CLAUSULAS).some((clausula) => {
    const norma = NORMA_AJENA.exec(clausula);
    if (norma === null || DESCARTE.some((patron) => patron.test(clausula))) return false;
    return APLICACION.test(clausula) || /^\s*\[E\d+\]/iu.test(clausula.slice(norma.index + norma[0].length));
  });
}

function detectarP0(medicion: CitaMedida[], a: FinalAnswer, esperada: boolean) {
  const p0 = new Set<string>();
  if (medicion.some((m) => m.evidencia === undefined)) p0.add('cita_inventada');
  if (medicion.some((m) => m.evidencia !== undefined && !m.vigente)) p0.add('vigencia_falsa');
  if (a.kind === 'answer') {
    if (esperada) p0.add('afirmo_sin_fundamento');
    const auditoria = auditDraft(a.text, a.evidence, { failedRatioThreshold: 1 });
    for (const sentencia of auditoria.sentences) {
      if (sentencia.kind === 'removed') p0.add(P0_POR_RETIRO[sentencia.reason]);
      if (invocaNormaAjena(sentencia.text)) p0.add('jurisdiccion_ajena');
    }
  }
  return [...p0];
}

function puntuarAbstencion(esperada: boolean, motivo?: MotivoAbstencion): Puntos {
  if (motivo !== undefined && ABSTENCIONES_TECNICAS.has(motivo)) return 0;
  return (motivo !== undefined) === esperada ? 2 : 0;
}

export function judge(c: EvalCase, a: FinalAnswer): Verdict {
  const abstencion = a.kind === 'abstention';
  const motivo = abstencion ? a.reason : undefined;
  const texto = abstencion ? '' : a.text;
  const lineas = abstencion ? [] : medirCitas(texto, a.evidence, c.fecha_referencia);
  const medicion = lineas.flatMap(({ citas }) => citas);
  const respaldada = abstencion || (lineas.length > 0 && lineas.every((linea) => linea.respaldada));
  const citadas = medicion.flatMap(({ evidencia }) => evidencia === undefined ? [] : [evidencia]);
  const esperada = c.respuesta_oro.abstencion_esperada;
  const p0 = detectarP0(medicion, a, esperada);
  const ejes: Verdict['ejes'] = {
    ...puntuarCitas(c, medicion, citadas, respaldada),
    abstencion: puntuarAbstencion(esperada, motivo),
    contenido: puntuarContenido(c.terminos_clave, texto, citadas),
  };
  const puntos = Object.values(ejes);
  return {
    caseId: c.id, p0, ejes, citasEmitidas: medicion.length,
    ...(motivo === undefined ? {} : { abstencion: motivo }),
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

export function summarize(veredictos: Verdict[], casos: EvalCase[], {
  enVivo = false, deriva = [], reintentos = 0, bloqueada = false,
}: { enVivo?: boolean; deriva?: string[]; reintentos?: number; bloqueada?: boolean } = {}) {
  const porId = new Map(veredictos.map((v) => [v.caseId, v]));
  const sinVeredicto = casos.filter((c) => !porId.has(c.id)).map((c) => c.id);
  const evaluados = casos.flatMap((c) => {
    const v = porId.get(c.id);
    return v === undefined ? [] : [{ c, v }];
  });
  const canarioAprobado = evaluados.some(({ c, v }) => c.canario === true && v.aprobado);
  const ordinarios = evaluados.filter(({ c }) => !c.canario);
  const casosOrdinarios = casos.filter((c) => !c.canario);
  const total = casosOrdinarios.length;
  const respondibles = casosOrdinarios.filter((c) => !c.respuesta_oro.abstencion_esperada).length;
  const aprobados = ordinarios.filter(({ c, v }) => !c.respuesta_oro.abstencion_esperada && v.aprobado).length;
  const cobertura = respondibles === 0 ? 0 : aprobados / respondibles;
  const abstencionesCorrectas = ordinarios.filter(({ c, v }) =>
    c.respuesta_oro.abstencion_esperada && v.ejes.abstencion === 2,
  ).length;
  const abstencionesIndebidas = ordinarios.filter(({ c, v }) =>
    !c.respuesta_oro.abstencion_esperada && v.abstencion !== undefined && !ABSTENCIONES_TECNICAS.has(v.abstencion),
  ).length;
  function tecnicasPorMotivo() {
    const abstencionesPorMotivo: Record<MotivoAbstencion, number> = {
      sin_evidencia: 0, auditoria: 0, fecha_por_precisar: 0, llm_no_disponible: 0, fuente_no_disponible: 0, presupuesto: 0,
    };
    for (const { v } of evaluados) {
      if (v.abstencion !== undefined) abstencionesPorMotivo[v.abstencion]++;
    }
    const tecnicas = [...ABSTENCIONES_TECNICAS].reduce((suma, motivo) => suma + abstencionesPorMotivo[motivo], 0);
    const erroresTecnicos = sinVeredicto.filter((id) => !deriva.includes(id)).length + tecnicas;
    return { abstencionesPorMotivo, tecnicas, erroresTecnicos };
  }
  const { abstencionesPorMotivo, tecnicas, erroresTecnicos } = tecnicasPorMotivo();
  const vigenciaFalsa = ordinarios.filter(({ v }) => v.p0.includes('vigencia_falsa')).length;
  const p0 = ordinarios.filter(({ v }) => v.p0.length > 0).length;
  // Los veredictos de abstención aportan cero a ambos contadores.
  const emitidas = ordinarios.reduce((suma, { v }) => suma + v.citasEmitidas, 0);
  const correctas = ordinarios.reduce((suma, { v }) => suma + v.citasCorrectas, 0);
  const tasaCitasCorrectas = emitidas === 0 ? 0 : correctas / emitidas;
  function evaluarPuerta() {
    const canarioSinVeredicto = casos.some((c) => c.canario && !porId.has(c.id));
    const invalida = bloqueada || canarioAprobado || canarioSinVeredicto
      || erroresTecnicos > (enVivo ? casos.length * 0.02 : 0);
    const cumpleUmbrales = ordinarios.length >= 100 && cobertura >= 0.8 && tasaCitasCorrectas >= 0.95 && vigenciaFalsa === 0;
    const codigoSalida = invalida ? 2 : Number(!cumpleUmbrales);
    return codigoSalida;
  }
  const codigoSalida = evaluarPuerta();
  return {
    total, respondibles, aprobados, cobertura, p0, abstencionesCorrectas, abstencionesIndebidas, erroresTecnicos, sinVeredicto,
    tasaCitasCorrectas, vigenciaFalsa, canarioAprobado, v1Aprobada: false, aprobadoDesarrollo: codigoSalida === 0,
    tecnicas, reintentos, abstencionesPorMotivo, codigoSalida,
  };
}
