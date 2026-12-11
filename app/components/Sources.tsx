// NUEVO-PORQUE: expone los bloques oficiales y el texto literal de cada versión citada.
import { createElement as h } from 'react';
import type { Evidence } from '../../src/domain/types';

export function Sources({ evidence, prefix = '' }: { evidence: Evidence[]; prefix?: string }) {
  if (evidence.length === 0) return null;

  return h('section', { className: 'sources' },
    h('h3', null, 'Fuentes'),
    h('ol', { className: 'source-list' }, evidence.map(({ ref, norma, block, version, refDate }) => {
      const number = ref.slice(1);
      const date = refDate.split('-').reverse().join('/');
      return h('li', { key: ref, id: `${prefix}fuente-${number}` },
        h('h4', null, h('span', { className: 'source-ref' }, `[${number}]`), ' ', norma.titulo),
        h('p', null, block.titulo),
        h('p', null, `versión vigente a ${date}`),
        h('a', { href: norma.url, target: '_blank', rel: 'noopener noreferrer' }, `Ver ${norma.titulo} en el BOE`),
        h('details', null,
          h('summary', null, 'Texto literal de la versión'),
          h('p', { className: 'literal' }, version.text),
        ),
      );
    })),
  );
}
