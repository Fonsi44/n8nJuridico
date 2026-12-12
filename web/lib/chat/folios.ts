import type { Evidencia, Frase, TurnoVisible } from "./contrato";

export type Folio = { numero: number; evidencia: Evidencia; cita?: string; origen?: Frase };
export function foliar(final: TurnoVisible["resultado"]): Folio[] {
  if (final.kind !== "answer") return [];
  const usadas = new Set(final.audit.sentences.flatMap((f) => (f.kind === "ok" ? f.refs : [])));
  return final.evidence
    .filter((e) => usadas.has(e.ref))
    .map((evidencia, i) => ({ numero: i + 1, evidencia }));
}
export function citasDe(frase: Extract<Frase, { kind: "ok" }>, folios: Folio[]) {
  const citas = Array.from(
    frase.text.matchAll(/«([^»]+)»|“([^”]+)”|"([^"]+)"/g),
    (m) => m[1] ?? m[2] ?? m[3],
  );
  return folios
    .filter((f) => frase.refs.includes(f.evidencia.ref))
    .map((f) => ({
      ...f,
      origen: frase,
      cita: citas.find((c) => f.evidencia.version.text.includes(c)),
    }));
}

export function primerPasaje(resultado: TurnoVisible["resultado"]) {
  const folios = foliar(resultado);
  if (!folios.length || resultado.kind !== "answer") return;
  const primera = resultado.audit.sentences.find((f) => f.kind === "ok");
  const actual = primera ? citasDe(primera, folios)[0] : undefined;
  return { actual: actual ?? folios[0], folios };
}
