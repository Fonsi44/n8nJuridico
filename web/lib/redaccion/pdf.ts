import PDFDocument from "pdfkit";
import type { DocumentoEscrito } from "./escrito";
import { parrafos } from "./impresion";
import { tipografo, type Tipografo } from "./lineas";
import { paginar, altoNota, nota, margen, fondo } from "./paginar";

type Hoja = ReturnType<typeof paginar>[number];

function imprimir(doc: PDFKit.PDFDocument, t: Tipografo, p: Hoja, pagina: string) {
  for (const { formato, base, texto, numero } of p.lineas) {
    const x = margen + formato.sangria;
    const fin = t.imprimir(texto, formato, x, base);
    if (numero) t.imprimir(String(numero), { nombre: "interfaz", puntos: 8 }, fin + 2, base - 4.9);
    if (formato.sangria)
      doc
        .moveTo(margen + 4, base - 12.5)
        .lineTo(margen + 4, base + 5.1)
        .lineWidth(0.65)
        .stroke();
  }
  const y = fondo - altoNota * (p.notas.length - 1);
  if (p.notas.length)
    doc
      .moveTo(margen, y - 17)
      .lineTo(margen + 110, y - 17)
      .lineWidth(0.45)
      .stroke();
  p.notas.forEach((s, i) => t.imprimir(s, nota, margen, y + i * altoNota));
  const ancho = t.imprimir(pagina, nota);
  t.imprimir(pagina, nota, doc.page.width - margen - ancho, doc.page.height - 39);
}
export async function crearPdf(escrito: DocumentoEscrito) {
  const contenido = parrafos(escrito);
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    lang: "es-ES",
    info: { Title: escrito.titulo, Creator: "Cotejo" },
  });
  try {
    const t = tipografo(doc);
    const paginas = paginar(contenido, t, doc.page.width - margen * 2);
    const partes: Buffer[] = [];
    doc.on("data", (datos: Buffer) => partes.push(datos));
    const salida = new Promise<Buffer>((resolver, fallar) => {
      doc.once("error", fallar);
      doc.once("end", () => resolver(Buffer.concat(partes)));
    });
    for (const [i, pagina] of paginas.entries()) {
      if (i) doc.addPage();
      imprimir(doc, t, pagina, "Página " + (i + 1) + " de " + paginas.length);
    }
    doc.end();
    return await salida;
  } finally {
    doc.destroy();
  }
}
