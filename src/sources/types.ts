// NUEVO-PORQUE: define el contrato de consulta y recuperación para las fuentes oficiales.
import type { Block, NormaMeta, SourceId } from '../domain/types';

export interface SearchQuery {
  tituloWords: string[];
  textoPhrases: string[];
}

export interface SourceConnector {
  source: SourceId;
  search(q: SearchQuery, limit: number): Promise<NormaMeta[]>;
  getIndex(normaId: string): Promise<{ blockId: string; titulo: string }[]>;
  getBlock(normaId: string, blockId: string): Promise<Block>;
  getMetadata(normaId: string): Promise<NormaMeta>;
  getFullText(normaId: string): Promise<Block[]>;
}

export class SourceUnavailableError extends Error {
  constructor(public source: SourceId, public status: number | 'timeout') {
    super(`Fuente ${source} no disponible (${status})`);
    this.name = 'SourceUnavailableError';
  }
}
