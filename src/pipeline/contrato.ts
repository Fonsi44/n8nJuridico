// NUEVO-PORQUE: contrato del pipeline (solo tipos) para construir en paralelo el orquestador (T9), la API (T10),
// la interfaz (T11) y el evaluador (T12) sin que se pisen. La implementación de runQuestion vive en run.ts (T9).
import type { AuditResult } from '../core/audit';
import type { Evidence, NormaMeta, SourceId } from '../domain/types';
import type { LlmFailureCause } from '../llm/provider';

/** Un turno del historial de la conversación. */
export interface Turno {
  role: 'user' | 'assistant';
  content: string;
}

/** Progreso que se emite mientras se responde (la respuesta solo llega al final, ya auditada). */
export type ProgressEvent =
  | { type: 'planning' }
  | { type: 'searching'; source: SourceId; terms: string }
  | { type: 'fetching'; normaId: string; blockId: string }
  | { type: 'drafting' }
  | { type: 'auditing'; sentences: number };

export type EventoInstrumento =
  | { type: 'candidata'; normaId: string }
  | { type: 'evidencia'; normaId: string; blockId: string };

export type EmitirEventoPipeline = (evento: ProgressEvent | EventoInstrumento) => void;

/** Lo que se buscó, para explicar una abstención. */
export interface Intento {
  source: SourceId;
  terms: string;
}

export type MotivoAbstencion = 'sin_evidencia' | 'auditoria' | 'fuente_no_disponible' | 'llm_no_disponible' | 'presupuesto' | 'fecha_por_precisar';

/** Respuesta final: auditada (cada evidencia lleva su refDate), o abstención explicada. */
export type FinalAnswer =
  | { kind: 'answer'; text: string; evidence: Evidence[]; audit: AuditResult; notices: string[] }
  | { kind: 'abstention'; reason: MotivoAbstencion; message: string; tried: Intento[]; candidates: NormaMeta[]; notices: string[]; causaTecnica?: LlmFailureCause };

/** runQuestion ya construido con sus dependencias (T9). La API y el evaluador lo reciben inyectado. */
export type RunQuestion = (q: { question: string; history: Turno[] }, emit: EmitirEventoPipeline) => Promise<FinalAnswer>;
