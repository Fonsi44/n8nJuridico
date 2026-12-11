// NUEVO-PORQUE: coloca los avisos del pipeline al pie de ambos resultados.
import { createElement as h } from 'react';

export function Notices({ notices }: { notices: string[] }) {
  return h('footer', { className: 'notices' },
    notices.map((notice, index) => h('p', { key: index }, notice)),
  );
}
