import { z } from "zod";
import { leerAcotado } from "../http";
import { DocumentoInvalido } from "../documentos/repositorio";
import { revalidarLectura, type Lectura } from "../integraciones/entrada";
import { accesoVigente } from "../integraciones/credenciales";
import { jsonAcotado, permitirProveedor } from "../integraciones/red";
import { identificadorMensaje, procedenciaCorreo, type ServicioCorreo } from "./contrato";
import { limiteCorreo } from "./mime";

const raiz = "https://graph.microsoft.com/v1.0/me/messages";
const idExterno = procedenciaCorreo.shape.idExterno;

function exigirOutlook(servicio: ServicioCorreo) {
  if (servicio !== "outlook") throw new DocumentoInvalido("No disponible.", 404);
}

export function urlConsulta(servicio: ServicioCorreo, valor: string) {
  exigirOutlook(servicio);
  const mensaje = identificadorMensaje.parse(valor);
  const u = new URL(raiz);
  u.searchParams.set("$filter", "internetMessageId eq '" + mensaje + "'");
  u.searchParams.set("$select", "id,internetMessageId");
  u.searchParams.set("$top", "2");
  return u.toString();
}
export function urlOriginal(servicio: ServicioCorreo, id: string) {
  exigirOutlook(servicio);
  return raiz + "/" + encodeURIComponent(idExterno.parse(id)) + "/$value";
}

export function opcionesLectura(acceso: string): RequestInit {
  return {
    headers: { Authorization: "Bearer " + acceso, Prefer: 'IdType="ImmutableId"' },
    method: "GET",
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  };
}
async function pedir(url: string, acceso: string) {
  permitirProveedor();
  return fetch(url, opcionesLectura(acceso));
}

function falloLectura(): never {
  throw new DocumentoInvalido(
    "No se pudo leer el mensaje. Revise el permiso y el identificador o use un archivo .eml.",
    502,
  );
}
async function comprobarRespuesta(r: Response) {
  if (r.status !== 200) {
    await r.body?.cancel().catch(falloLectura);
    falloLectura();
  }
}

export async function leerSeleccion(r: Response, mensaje: string) {
  await comprobarRespuesta(r);
  // Un SyntaxError de JSON.parse puede incluir fragmentos de la respuesta.
  const datos = await jsonAcotado(r, 16384).catch(falloLectura);
  const resultado = z
    .object({
      value: z.array(z.object({ id: idExterno, internetMessageId: z.literal(mensaje) })).length(1),
      "@odata.nextLink": z.never().optional(),
    })
    .safeParse(datos);
  if (!resultado.success)
    throw new DocumentoInvalido(
      "El identificador debe corresponder a un único mensaje. Revíselo o use un archivo .eml.",
      409,
    );
  return resultado.data.value[0].id;
}

export async function leerOriginal(r: Response, limite: number) {
  await comprobarRespuesta(r);
  const bytes = await leerAcotado(r, limite).catch(falloLectura);
  if (!bytes) throw new DocumentoInvalido("El mensaje con sus adjuntos supera el tamaño admitido.", 413);
  return bytes;
}

export async function descargarMensaje(lectura: Lectura, servicio: ServicioCorreo, mensaje: string) {
  exigirOutlook(servicio);
  const token = await accesoVigente(lectura.asunto.cuenta.id, "microsoft", servicio).catch(() => null);
  if (!token)
    throw new DocumentoInvalido(
      "Autorice la lectura en Conexiones con la cuenta del buzón o use un archivo .eml.",
      409,
    );
  await revalidarLectura(lectura, servicio, token.version);
  const respuesta = await pedir(urlConsulta(servicio, mensaje), token.acceso);
  const id = await leerSeleccion(respuesta, mensaje);
  await revalidarLectura(lectura, servicio, token.version);
  const r = await pedir(urlOriginal(servicio, id), token.acceso);
  const bytes = await leerOriginal(r, limiteCorreo());
  return { bytes, origen: { servicio, idExterno: id, mensaje, versionPermiso: token.version } };
}
