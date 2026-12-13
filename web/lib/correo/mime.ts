import { extraerTexto } from "./texto";
import PostalMime, { type Email, type Attachment } from "postal-mime";
import { z } from "zod";
import { DocumentoInvalido } from "../documentos/repositorio";
import { limiteMB } from "../documentos/formatos";

const maximo = 10;
export const limiteCorreo = () => Math.min(limiteMB(), maximo) * 1024 * 1024;
const simple = (valor: string) => valor.replace(/[\p{Cc}\p{Cf}]/gu, " ").trim();
const defecto = () =>
  new DocumentoInvalido("Elija un mensaje .eml completo, con remitente y texto o adjuntos compatibles.");
function cabecera(m: Email) {
  if (!m.from?.address || m.headers.filter((h) => h.key === "from").length !== 1) throw defecto();
  const remitente = simple([m.from.name, m.from.address].filter(Boolean).join(" · "));
  const asunto = simple(m.subject ?? "");
  if (!remitente || remitente.length > 512 || asunto.length > 512) throw defecto();
  const fecha = z.iso.datetime({ offset: true }).safeParse(m.date).data ?? null;
  return { remitente, asunto, fecha };
}
function bytesAdjunto(a: Attachment) {
  if (
    typeof a.content === "string" ||
    a.rfc822DepthExceeded ||
    a.mimeType.toLowerCase().startsWith("message/")
  )
    throw new DocumentoInvalido("No se admiten correos anidados. Seleccione el mensaje original.");
  return Buffer.from(new Uint8Array(a.content));
}
async function analizar(bytes: Buffer, lectura: boolean) {
  if (!bytes.length) throw defecto();
  if (bytes.length > (lectura ? maximo * 1024 * 1024 : limiteCorreo()))
    throw new DocumentoInvalido("El mensaje supera el límite de tamaño.", 413);
  try {
    return await PostalMime.parse(bytes, {
      forceRfc822Attachments: true,
      maxRfc822NestingDepth: 0,
      maxPartCount: 64,
      maxHeadersSize: 128 * 1024,
      maxNestingDepth: 12,
      maxForwardedAddresses: 100,
    });
  } catch {
    throw defecto();
  }
}
function comprobarIdentificador(m: Email, esperado: string) {
  const campos = m.headers.filter((h) => h.key === "message-id");
  if (campos.length !== 1 || campos[0].value.trim() !== esperado)
    throw new DocumentoInvalido(
      "El original no coincide con el mensaje seleccionado. Revise el identificador.",
      409,
    );
}
export async function interpretarCorreo(
  bytes: Buffer,
  modo: "alta" | "lectura" = "alta",
  esperado?: string,
) {
  const m = await analizar(bytes, modo === "lectura");
  if (esperado) comprobarIdentificador(m, esperado);
  const datos = cabecera(m);
  const texto = (m.text?.trim() || extraerTexto(m.html ?? ""))
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
  if (!texto && !m.attachments.length) throw defecto();
  if (texto.length > 200_000 || m.attachments.length > 10)
    throw new DocumentoInvalido(
      "El correo admite hasta diez adjuntos y 200.000 caracteres de texto.",
      413,
    );
  // No se devuelven HTML, nombres de archivo, direcciones de destino ni cabeceras originales.
  return { ...datos, texto, adjuntos: m.attachments.map(bytesAdjunto) };
}
