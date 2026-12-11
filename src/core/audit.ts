// NUEVO-PORQUE: filtra las líneas del borrador según su respaldo y calcula cuándo abstenerse.
import type { Evidence } from '../domain/types';
import { normalizeText } from './normalize';
import { verifyQuote } from './quotes';
import { resolveVigencia } from './vigencia';

export type SentenceVerdict =
  | { kind: 'ok'; text: string; refs: string[] }
  | { kind: 'removed'; text: string; reason: 'sin_marcador' | 'ref_inexistente' | 'cita_no_literal' | 'cita_corta' | 'no_vigente' | 'cifra_sin_respaldo' };

export interface AuditResult {
  sentences: SentenceVerdict[];
  failedRatio: number;
  abstain: boolean;
  finalText: string;
}

function estaVigente({ norma, block, refDate, version }: Evidence): boolean {
  const vigencia = resolveVigencia(norma, block, refDate);
  return vigencia.kind === 'vigente' && vigencia.version.fechaVigencia === version.fechaVigencia;
}

function falloCitas(linea: string, fuentes: string[]): 'cita_corta' | 'cita_no_literal' | undefined {
  for (const [cita] of linea.matchAll(/"([^"]+)"/g)) {
    const comprobaciones = fuentes.map((fuente) => verifyQuote(cita, fuente));
    if (comprobaciones.some((resultado) => resultado.ok)) continue;
    if (comprobaciones.some((resultado) => !resultado.ok && resultado.reason === 'too_short')) {
      return 'cita_corta';
    }
    return 'cita_no_literal';
  }
}

// Una cifra cuenta solo como palabra completa: «30 días» no está en «130 días», ni «uno» en «ninguno».
const BORDE_ANTES = '(?<![\\p{L}\\p{N}])';
const BORDE_DESPUES = '(?![\\p{L}\\p{N}])';
const CIFRA = new RegExp(
  `${BORDE_ANTES}(\\d+|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte|treinta)\\s+(días|meses|años|euros|por ciento|%)${BORDE_DESPUES}`,
  'giu',
);

function cifrasRespaldadas(linea: string, fuentes: string[]): boolean {
  const textos = fuentes.map(normalizeText);
  for (const [cifra] of linea.matchAll(CIFRA)) {
    const enFuente = new RegExp(`${BORDE_ANTES}${cifra}${BORDE_DESPUES}`, 'iu')   // la cifra solo tiene letras, dígitos, espacios y %;
    if (!textos.some((texto) => enFuente.test(texto))) return false;
  }
  return true;
}

function auditarLinea(text: string, evidencias: ReadonlyMap<string, Evidence>): SentenceVerdict {
  const refs = [...new Set(Array.from(text.matchAll(/\[E(\d+)\]/g), ([, numero]) => `E${numero}`))];
  if (refs.length === 0) return { kind: 'removed', text, reason: 'sin_marcador' };

  const citadas: Evidence[] = [];
  for (const ref of refs) {
    const evidencia = evidencias.get(ref);
    if (evidencia === undefined) return { kind: 'removed', text, reason: 'ref_inexistente' };
    citadas.push(evidencia);
  }
  if (!citadas.every(estaVigente)) return { kind: 'removed', text, reason: 'no_vigente' };

  const linea = normalizeText(text);
  const fuentes = citadas.map(({ version }) => version.text);
  const cita = falloCitas(linea, fuentes);
  if (cita !== undefined) return { kind: 'removed', text, reason: cita };
  if (!cifrasRespaldadas(linea, fuentes)) return { kind: 'removed', text, reason: 'cifra_sin_respaldo' };

  return { kind: 'ok', text, refs };
}

export function auditDraft(draft: string, evidence: Evidence[], opts: { failedRatioThreshold: number }): AuditResult {
  const evidencias = new Map<string, Evidence>(evidence.map((evidencia) => [evidencia.ref, evidencia]));
  const lineas = draft.split('\n').map((linea) => linea.trim()).filter(Boolean);
  const sentences = lineas.map((linea) => auditarLinea(linea, evidencias));
  const aprobadas = sentences.filter((veredicto) => veredicto.kind === 'ok');
  const failedRatio = sentences.length === 0 ? 0 : (sentences.length - aprobadas.length) / sentences.length;
  const abstain = aprobadas.length === 0 || failedRatio > opts.failedRatioThreshold;
  const finalText = abstain ? '' : aprobadas.map(({ text }) => text).join('\n');
  return { sentences, failedRatio, abstain, finalText };
}
