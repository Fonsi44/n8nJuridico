import { z } from "zod";
import { leerAcotado } from "../http";
import { DocumentoInvalido } from "../documentos/repositorio";
import { revalidarLectura, type Lectura } from "../integraciones/entrada";
import { accesoVigente } from "../integraciones/credenciales";
import { jsonAcotado, permitirProveedor } from "../integraciones/red";
import { identificadorMensaje, procedenciaCorreo, type ServicioCorreo } from "./contrato";
import { limiteCorreo } from "./mime";

const raiz = {
  gmail: "https://gmail.googleapis.com/gmail/v1/users/me/messages",
  outlook: "https://graph.microsoft.com/v1.0/me/messages",
};
const idExterno = procedenciaCorreo.shape.idExterno;
export function urlConsulta(servicio: ServicioCorreo, valor: string) {
  const mensaje = identificadorMensaje.parse(valor);
  const u = new URL(raiz[servicio]);
  // Se piden como máximo dos referencias para rechazar una selección ambigua.
  if (servicio === "gmail") {
    u.searchParams.set("q", "rfc822msgid:" + mensaje);
    u.searchParams.set("fields", "messages(id),nextPageToken");
    u.searchParams.set("maxResults", "2");
  } else {
    u.searchParams.set("$filter", "internetMessageId eq '" + mensaje + "'");
    u.searchParams.set("$select", "id,internetMessageId");
    u.searchParams.set("$top", "2");
  }
  return u.toString();
}
export function urlOriginal(servicio: ServicioCorreo, id: string) {
  const base = raiz[servicio] + "/" + encodeURIComponent(idExterno.parse(id));
  return servicio === "gmail" ? base + "?format=raw&fields=id,raw" : base + "/$value";
}
async function pedir(servicio: ServicioCorreo, url: string, acceso: string) {
  permitirProveedor();
  const headers = new Headers({ Authorization: "Bearer " + acceso });
  if (servicio === "outlook") headers.set("Prefer", 'IdType="ImmutableId"');
  const r = await fetch(url, {
    headers,
    method: "GET",
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (r.status !== 200) {
    await r.body?.cancel();
    throw new DocumentoInvalido(
      "No se pudo leer el mensaje. Revise el permiso y el identificador o use un archivo .eml.",
      502,
    );
  }
  return r;
}
const falloSeleccion = () =>
  new DocumentoInvalido(
    "El identificador debe corresponder a un único mensaje. Revíselo o use un archivo .eml.",
    409,
  );
function seleccion(servicio: ServicioCorreo, mensaje: string, datos: unknown) {
  if (servicio === "gmail") {
    const resultado = z
      .object({
        messages: z.array(z.object({ id: idExterno })).length(1),
        nextPageToken: z.never().optional(),
      })
      .safeParse(datos);
    if (!resultado.success) throw falloSeleccion();
    return resultado.data.messages[0].id;
  }
  const resultado = z
    .object({
      value: z.array(z.object({ id: idExterno, internetMessageId: z.literal(mensaje) })).length(1),
      "@odata.nextLink": z.never().optional(),
    })
    .safeParse(datos);
  if (!resultado.success) throw falloSeleccion();
  return resultado.data.value[0].id;
}
const muyGrande = () =>
  new DocumentoInvalido("El mensaje con sus adjuntos supera el tamaño admitido.", 413);
async function originalGmail(r: Response, id: string, limite: number) {
  const maximo = Math.ceil(limite / 3) * 4;
  const cuerpo = await leerAcotado(r, maximo + 4096);
  if (!cuerpo) throw muyGrande();
  const { raw } = z
    .object({
      id: z.literal(id),
      raw: z
        .string()
        .min(1)
        .regex(/^[A-Za-z0-9_-]+={0,2}$/),
    })
    .parse(JSON.parse(cuerpo.toString("utf8")));
  return decodificarMensaje(raw, limite);
}
export function decodificarMensaje(raw: string, limite: number) {
  if (raw.length > Math.ceil(limite / 3) * 4) throw muyGrande();
  const bytes = Buffer.from(raw, "base64url");
  if (bytes.length > limite) throw muyGrande();
  if (bytes.toString("base64url") !== raw.replace(/={1,2}$/, "")) throw falloSeleccion();
  return bytes;
}
export async function descargarMensaje(lectura: Lectura, servicio: ServicioCorreo, mensaje: string) {
  const proveedor = servicio === "gmail" ? "google" : "microsoft";
  const token = await accesoVigente(lectura.asunto.cuenta.id, proveedor, servicio).catch(() => null);
  if (!token)
    throw new DocumentoInvalido(
      "Autorice la lectura en Conexiones con la cuenta del buzón o use un archivo .eml.",
      409,
    );
  await revalidarLectura(lectura, servicio, token.version);
  const respuesta = await pedir(servicio, urlConsulta(servicio, mensaje), token.acceso);
  const id = seleccion(servicio, mensaje, await jsonAcotado(respuesta, 16384));
  await revalidarLectura(lectura, servicio, token.version);
  const r = await pedir(servicio, urlOriginal(servicio, id), token.acceso);
  const limite = limiteCorreo();
  const bytes = servicio === "gmail" ? await originalGmail(r, id, limite) : await leerAcotado(r, limite);
  if (!bytes) throw muyGrande();
  return { bytes, origen: { servicio, idExterno: id, mensaje, versionPermiso: token.version } };
}
