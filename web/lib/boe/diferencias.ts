import { diffWordsWithSpace } from "diff";

export function cambios(comparada: string, referencia: string) {
  const partes = diffWordsWithSpace(comparada, referencia, { maxEditLength: 1800 });
  // En bloques muy extensos se muestran las dos redacciones enteras.
  return (
    partes ?? [
      { value: comparada, added: false, removed: true },
      { value: referencia, added: true, removed: false },
    ]
  );
}
