// NUEVO-PORQUE: centraliza la normalización de texto y números de artículo para cotejar citas.
/** Repite hasta que no queden etiquetas: al quitar «<br/>» de «<p<br/>>» aparece «<p >». */
export function sinEtiquetas(s: string): string {
  for (let actual = s; ; ) {
    const siguiente = actual.replace(/<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^<>]*)?\/?>/gu, ' ');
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
