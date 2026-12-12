import sharp from "sharp";
import { fromBufferPromise, type ZipFile, type Entry } from "yauzl";
import { crc32 } from "node:zlib";
import { z } from "zod";
import type { Formato } from "./contrato";
import { DocumentoInvalido } from "./repositorio";

const limitePixeles = 25_000_000;
const limiteEntradas = 1200;
const maximoDescomprimido = 64 * 1024 * 1024;
type Identificado = { formato: Formato; paginas: number | null };
export function limiteMB() {
  return z.coerce
    .number()
    .int()
    .min(1)
    .max(64)
    .catch(0)
    .parse(process.env.WEB_LIMITE_DOCUMENTO_MB || 20);
}

async function analizarPdf(bytes: Buffer): Promise<Identificado> {
  // Solo estructura local. No se piden recursos asociados ni se ejecutan acciones del PDF.
  const pdf = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const tarea = pdf.getDocument({
    data: Uint8Array.from(bytes),
    verbosity: 0,
    stopAtErrors: true,
    useWasm: false,
    useWorkerFetch: false,
    useSystemFonts: false,
    disableFontFace: true,
    maxImageSize: limitePixeles,
    canvasMaxAreaInBytes: limitePixeles * 4,
  });
  try {
    const documento = await tarea.promise;
    if (documento.numPages > 2000)
      throw new DocumentoInvalido("El documento supera las 2.000 páginas.", 413);
    const meta = await documento.getMetadata();
    if (
      ("EncryptFilterName" in meta.info && meta.info.EncryptFilterName) ||
      (await documento.hasJSActions()) ||
      (await documento.getJSActions()) ||
      (await documento.getAttachments())
    ) {
      throw Error("El archivo tiene funciones no permitidas.");
    }
    for (let i = 1; i <= documento.numPages; i++) {
      const pagina = await documento.getPage(i);
      if (await pagina.getJSActions()) throw Error("Acción en una página.");
      const anotaciones: unknown[] = await pagina.getAnnotations();
      if (
        anotaciones.some(
          (a) => a && typeof a === "object" && (("actions" in a && a.actions) || "file" in a),
        )
      )
        throw Error("Anotación activa.");
      pagina.cleanup();
    }
    return { formato: "pdf", paginas: documento.numPages };
  } finally {
    await tarea.destroy();
  }
}
function pdfPermitido(datos: Buffer) {
  // Los nombres PDF pueden venir codificados. También se revisan las acciones que resuelve el lector.
  const texto = datos
    .toString("latin1")
    .replace(/#([a-f0-9]{2})/gi, (_, n: string) => String.fromCharCode(parseInt(n, 16)));
  return !/\/(?:JavaScript|JS|Encrypt|Launch|RichMedia|EmbeddedFile|XFA)\b/i.test(texto);
}
async function validarPdf(datos: Buffer) {
  const error = "Elija un PDF legible, sin cifrado, JavaScript ni adjuntos.";
  if (!pdfPermitido(datos)) throw new DocumentoInvalido(error);
  try {
    return await analizarPdf(datos);
  } catch (e) {
    if (e instanceof DocumentoInvalido) throw e;
    throw new DocumentoInvalido(error);
  }
}

async function leerEntrada(zip: ZipFile, entrada: Entry) {
  const flujo = await zip.openReadStreamPromise(entrada);
  const partes: Buffer[] = [];
  let leido = 0;
  for await (const parte of flujo) {
    leido += parte.length;
    if (leido > entrada.uncompressedSize) throw Error();
    partes.push(parte);
  }
  const datos = Buffer.concat(partes);
  if (leido !== entrada.uncompressedSize || crc32(datos) !== entrada.crc32) throw Error();
  return datos;
}

function permitida(entrada: Entry) {
  return (
    !entrada.isEncrypted() &&
    entrada.canDecodeFileData() &&
    entrada.fileName.split("/").length < 12 &&
    !/(?:vbaProject|activeX|embeddings\/|\.zip$|\.docm$)/i.test(entrada.fileName)
  );
}

async function comprobarWord(zip: ZipFile) {
  if (zip.entryCount > limiteEntradas) throw Error();
  let total = 0;
  const vistos = new Set<string>();
  const xml = new Map<string, string>();
  for await (const entrada of zip.eachEntry()) {
    const nombre = entrada.fileName;
    total += entrada.uncompressedSize;
    if (total > maximoDescomprimido || !permitida(entrada) || vistos.has(nombre)) throw Error();
    vistos.add(nombre);
    if (nombre.endsWith("/")) continue;
    const datos = await leerEntrada(zip, entrada);
    if (["[Content_Types].xml", "word/document.xml", "_rels/.rels"].includes(nombre))
      xml.set(nombre, datos.toString("utf8"));
  }
  comprobarPartes(xml);
}
function comprobarPartes(xml: Map<string, string>) {
  const tipo = xml.get("[Content_Types].xml");
  if (!tipo?.includes("wordprocessingml.document.main+xml")) throw Error();
  if (!xml.get("_rels/.rels")?.includes("word/document.xml")) throw Error();
  if (!/<(?:\w+:)?document\b/.test(xml.get("word/document.xml") ?? "")) throw Error();
}
async function validarWord(bytes: Buffer): Promise<Identificado> {
  try {
    const zip = await fromBufferPromise(bytes, { strictFileNames: true, validateEntrySizes: true });
    try {
      await comprobarWord(zip);
    } finally {
      zip.close();
    }
    return { formato: "docx", paginas: null };
  } catch {
    throw new DocumentoInvalido("Elija un DOCX válido sin macros, archivos incrustados ni cifrado.");
  }
}
async function validarImagen(datos: Buffer): Promise<Identificado> {
  try {
    const imagen = sharp(datos, { limitInputPixels: limitePixeles, failOn: "warning" });
    const { format, pages } = await imagen.metadata();
    if ((format !== "jpeg" && format !== "png") || (pages && pages !== 1)) throw Error();
    await imagen.resize(8, 8).toBuffer();
    return { formato: format, paginas: 1 };
  } catch {
    throw new DocumentoInvalido("Elija una imagen PNG o JPEG válida de hasta 25 megapíxeles.");
  }
}
export async function identificar(bytes: Buffer) {
  if (!bytes.length) throw new DocumentoInvalido("El archivo está vacío. Elija otro.", 400);
  if (bytes.length > limiteMB() * 1024 * 1024)
    throw new DocumentoInvalido("El archivo supera el límite de tamaño.", 413);
  if (bytes.subarray(0, 5).toString() === "%PDF-") return validarPdf(bytes);
  if (bytes.subarray(0, 4).equals(Buffer.from([80, 75, 3, 4]))) return validarWord(bytes);
  if (
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
    bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
  )
    return validarImagen(bytes);
  throw new DocumentoInvalido("El tipo de archivo no es compatible. Elija PDF, DOCX, PNG o JPEG.");
}
