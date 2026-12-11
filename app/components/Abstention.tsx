// NUEVO-PORQUE: explica la abstención e identifica las búsquedas y normas candidatas.
import { createElement as h, Fragment } from 'react';
import type { FinalAnswer } from '../../src/pipeline/contrato';
import { Notices } from './Notices';

type AbstentionAnswer = Extract<FinalAnswer, { kind: 'abstention' }>;

export function Abstention({ answer }: { answer: AbstentionAnswer }) {
  const attempts = answer.tried.map(({ source, terms }, index) =>
    h('li', { key: index }, `${source.toUpperCase()} · ${terms}`),
  );
  const candidates = answer.candidates.map((norma) =>
    h('li', { key: norma.id },
      h('a', { href: norma.url, target: '_blank', rel: 'noopener noreferrer' }, norma.titulo),
    ),
  );

  return h(Fragment, null,
    h('p', null, answer.message),
    h('h3', null, 'Se buscó:'),
    attempts.length ? h('ul', null, attempts) : h('p', null, 'No se registraron búsquedas.'),
    h('h3', null, 'Normas candidatas:'),
    candidates.length ? h('ul', null, candidates) : h('p', null, 'No se encontraron normas candidatas.'),
    h(Notices, { notices: answer.notices }),
  );
}
