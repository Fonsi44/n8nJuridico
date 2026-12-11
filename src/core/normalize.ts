// NUEVO-PORQUE: centraliza la normalización de texto y números de artículo para cotejar citas.
/** Quita etiquetas hasta que no quede ninguna: «<<>>» deja «< >», que vuelve a ser etiqueta (fast-check, H02). */
export function sinEtiquetas(s: string): string {
  for (let actual = s; ; ) {
    const siguiente = actual.replace(/<[^<>]*>/gu, ' ');
    if (siguiente === actual) return actual;
    actual = siguiente;
  }
}

export function normalizeText(s: string): string {
  return sinEtiquetas(s.normalize('NFC'))
    .replace(/[«»“”„"]/gu, '"')
    .replace(/[‘’']/gu, "'")
    .replace(/[–—‐‑]/gu, '-')
    .replace(/\s+/gu, ' ')
    .trim();
}

export function normalizeArticleNumber(s: string): string | null {
  const match = /^(?:(?:artículo|art)\s+|art\.\s*)?([0-9]+)(?:\s*(bis|ter|quater|quinquies|sexies|septies|octies|novies|decies))?$/iu.exec(
    s.normalize('NFC').trim(),
  );
  const digits = match?.[1];
  if (digits === undefined) return null;

  const number = digits.replace(/^0+(?=[0-9])/u, '');
  const suffix = match?.[2];
  return suffix === undefined ? number : `${number}-${suffix.toLowerCase()}`;
}
