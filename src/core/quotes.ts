// NUEVO-PORQUE: verifica la presencia ordenada de todos los fragmentos de una cita literal.
import { normalizeText } from './normalize';

export type QuoteCheck = { ok: true } | { ok: false; reason: 'too_short' | 'not_found' };

export function verifyQuote(quote: string, sourceText: string): QuoteCheck {
  // Las comillas exteriores delimitan la cita. Tras normalizar, toda comilla doble es «"»; las interiores se cotejan.
  const text = normalizeText(quote).replace(/^"([\s\S]*)"$/u, '$1');
  const fragments = text
    .split(/\[…\]|\[\.\.\.\]|…|\.\.\./u)
    .map(normalizeText)
    .filter(Boolean);

  if (
    fragments.length === 0 ||
    fragments.some((fragment) => [...fragment].length < 25 || fragment.split(' ').length < 4)
  ) {
    return { ok: false, reason: 'too_short' };
  }

  const source = normalizeText(sourceText);
  let offset = 0;
  for (const fragment of fragments) {
    const start = source.indexOf(fragment, offset);
    if (start === -1) return { ok: false, reason: 'not_found' };
    offset = start + fragment.length;
  }
  return { ok: true };
}
