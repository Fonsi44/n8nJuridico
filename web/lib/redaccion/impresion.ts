import type { CitaNumerada, DocumentoEscrito } from "./escrito";
export class ErrorDeImpresion extends Error {
  constructor(
    mensaje: string,
    readonly estado: 400 | 422 = 422,
  ) {
    super(mensaje);
  }
}

type Parrafo = { tipo: "titulo" | "apartado" | "texto" | "cita"; texto: string; nota?: CitaNumerada };

// Ambos formatos omiten los apartados vacíos, las ayudas y los datos de las consultas.
export function parrafos(documento: DocumentoEscrito) {
  const partes: Parrafo[] = [{ tipo: "titulo", texto: documento.titulo }];
  for (const a of documento.apartados) {
    if (!a.tramos.some((t) => t.cita || t.texto.trim())) continue;
    partes.push({ tipo: "apartado", texto: a.titulo });
    for (const t of a.tramos) {
      if (t.texto.trim()) {
        for (const texto of t.texto.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"))
          partes.push({ tipo: "texto", texto });
      }
      if (t.cita) partes.push({ tipo: "cita", texto: "«" + t.cita.literal + "»", nota: t.cita });
    }
  }
  if (partes.length === 1)
    throw new ErrorDeImpresion("Escriba en un apartado o añada una cita antes de exportar.", 400);
  if (partes.length > 2500)
    throw new ErrorDeImpresion(
      "El escrito tiene demasiados saltos de línea. Redúzcalos y vuelva a intentarlo.",
    );
  return partes;
}
export type { Parrafo };

// Esta es la vista que revisa el usuario. Excluye la pregunta privada, los
// identificadores internos y las ayudas de la plantilla.
export function vistaEscrito(d: DocumentoEscrito) {
  return parrafos(d).map(({ tipo, texto, nota }) => ({
    tipo,
    texto,
    nota: nota ? { numero: nota.numero, referencia: nota.referencia } : null,
  }));
}
export async function huellaVista(d: DocumentoEscrito) {
  const texto = new TextEncoder().encode(JSON.stringify(vistaEscrito(d)));
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", texto));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
