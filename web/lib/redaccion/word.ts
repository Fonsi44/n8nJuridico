import {
  Document,
  Footer,
  FootnoteReferenceRun,
  HeadingLevel,
  PageNumber,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  LineRuleType,
} from "docx";
import type { DocumentoEscrito } from "./escrito";
import { parrafos, type Parrafo } from "./impresion";
import { tipos } from "./tipografia";

const lectura = tipos.lectura.fuente.familyName;
const interfaz = tipos.interfaz.fuente.familyName;
const pie = { font: interfaz, size: 19 };
const linea = { line: 360, lineRule: LineRuleType.AUTO, after: 120 };

function apartado(p: Parrafo) {
  if (p.tipo === "titulo")
    return new Paragraph({
      heading: HeadingLevel.TITLE,
      keepNext: true,
      keepLines: true,
      spacing: { before: 0, after: 280 },
      children: [new TextRun({ font: lectura, text: p.texto, size: 40, color: "auto" })],
    });
  if (p.tipo === "apartado")
    return new Paragraph({
      heading: HeadingLevel.HEADING_1,
      keepNext: true,
      spacing: { before: 240, after: 115 },
      children: [new TextRun({ font: interfaz, text: p.texto, bold: true, size: 27, color: "auto" })],
    });
  if (p.nota)
    return new Paragraph({
      spacing: linea,
      indent: { left: 360, right: 240 },
      keepLines: true,
      children: [new TextRun(p.texto), new FootnoteReferenceRun(p.nota.numero)],
    });
  return new Paragraph({ spacing: linea, widowControl: true, children: [new TextRun(p.texto)] });
}

export function crearWord(escrito: DocumentoEscrito) {
  const contenido = parrafos(escrito).map(apartado);
  const notas = escrito.notas.map((n) => [
    n.numero,
    {
      children: [
        new Paragraph({
          style: "FootnoteText",
          spacing: { after: 75 },
          children: [new TextRun({ ...pie, text: " " + n.referencia })],
        }),
      ],
    },
  ]);
  const pagina = new Paragraph({
    alignment: AlignmentType.RIGHT,
    children: [
      new TextRun({ ...pie, children: ["Página ", PageNumber.CURRENT, " de ", PageNumber.TOTAL_PAGES] }),
    ],
  });
  return Packer.toBuffer(
    new Document({
      creator: "Cotejo",
      lastModifiedBy: "Cotejo",
      title: escrito.titulo,
      styles: {
        default: {
          document: { run: { font: lectura, size: 23, language: { value: "es-ES" } } },
          footnoteReference: { run: { superScript: true } },
          footnoteText: { run: pie },
        },
      },
      footnotes: Object.fromEntries(notas),
      sections: [
        {
          properties: {
            page: {
              size: { width: 11906, height: 16838 },
              margin: { top: 1250, right: 1280, bottom: 1320, left: 1280, footer: 720 },
            },
          },
          footers: { default: new Footer({ children: [pagina] }) },
          children: contenido,
        },
      ],
    }),
  );
}
