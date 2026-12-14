// NUEVO-PORQUE: contrato compartido del pipeline y proyección interna de cada evidencia
// en la clave del bloque y los datos de versión que conserva el evaluador.
import type { AuditResult } from '../core/audit';
import type { Evidence, IsoDate, NormaMeta, SourceId } from '../domain/types';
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

export interface VersionPrevia {
  normaId: string;
  blockId: string;
  /** Disposición que da esta redacción. */
  idNorma: string;
  fechaVigencia: IsoDate;
  fechaPublicacion: IsoDate;
  fechaReferencia: IsoDate;
  /** Fecha de actualización de la ficha observada. No acredita lectura atómica, versión del índice ni identidad del corpus. */
  marcaFicha: string;
  /** SHA-256 del texto íntegro del bloque en UTF-8, sin el encabezado añadido al trozo del índice. */
  huellaPasaje: string;
}

export type EventoInstrumento =
  | { type: 'candidata'; normaId: string }
  | ({ type: 'evidencia' } & VersionPrevia);

export function proyectarEvidencia(
  evento: Extract<EventoInstrumento, { type: 'evidencia' }>,
): { clave: string; version: VersionPrevia } {
  const { normaId, blockId, idNorma, fechaVigencia, fechaPublicacion, fechaReferencia, marcaFicha, huellaPasaje } = evento;
  return {
    clave: normaId + '#' + blockId,
    version: { normaId, blockId, idNorma, fechaVigencia, fechaPublicacion, fechaReferencia, marcaFicha, huellaPasaje },
  };
}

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
