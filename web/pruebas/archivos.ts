import PDFDocument from "pdfkit";
import { Document, Packer, Paragraph } from "docx";
import sharp from "sharp";

// Documentos no personales generados al probar. La referencia se resuelve en la copia del BOE.
export const mencion = "artículo 9 de la Ley 29/1994";
export function pdfDePrueba(opciones: PDFKit.PDFDocumentOptions = {}, accion = false) {
  const archivo = new PDFDocument({ size: "A4", ...opciones });
  const trozos: Buffer[] = [];
  return new Promise<Buffer>((resolve, reject) => {
    archivo.on("data", (datos: Buffer) => trozos.push(datos));
    archivo.on("error", reject);
    archivo.on("end", () => resolve(Buffer.concat(trozos)));
    archivo.fontSize(20).text("Anexo de lectura");
    archivo
      .moveDown()
      .fontSize(13)
      .text("Consulte el " + mencion + " sobre el plazo del alquiler.");
    archivo.moveDown().text("Compare con el artículo 12 de la Ley Orgánica 3/2018.");
    archivo.addPage().text("Segunda página. Artículo 38 del Real Decreto Legislativo 2/2015.");
    if (accion) archivo.addNamedJavaScript("vacio", "void 0");
    archivo.end();
  });
}

export function wordDePrueba() {
  return Packer.toBuffer(
    new Document({ sections: [{ children: [new Paragraph("Relación de documentos.")] }] }),
  );
}

export function imagenDePrueba(formato: "png" | "jpeg" = "png") {
  return sharp({
    create: { width: 24, height: 18, channels: 3, background: { r: 240, g: 241, b: 240 } },
  })
    .toFormat(formato)
    .toBuffer();
}
