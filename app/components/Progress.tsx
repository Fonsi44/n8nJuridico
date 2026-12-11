// NUEVO-PORQUE: anuncia el estado de la consulta con los textos del plan.
import { createElement as h } from 'react';
import type { ProgressEvent } from '../../src/pipeline/contrato';

export type ChatProgress = ProgressEvent | 'complete' | null;

function progressText(event: Exclude<ChatProgress, null>): string {
  if (event === 'complete') return 'Respuesta disponible.';
  switch (event.type) {
    case 'planning': return 'Analizando la consulta…';
    case 'searching': return `Buscando en BOE: ${event.terms}`;
    case 'fetching': return `Leyendo ${event.normaId} ${event.blockId}`;
    case 'drafting': return 'Redactando…';
    case 'auditing': return `Verificando ${event.sentences} frases…`;
  }
}

export function Progress({ event }: { event: ChatProgress }) {
  return h('div', { className: 'progress', 'aria-live': 'polite' }, event && h('p', null, progressText(event)));
}
