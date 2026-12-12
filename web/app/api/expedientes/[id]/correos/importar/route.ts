import { conCorreo, verificarEntrada, type RutaCorreo } from "@/lib/correo/api";
import { seleccionMensaje } from "@/lib/correo/contrato";
import { descargarMensaje } from "@/lib/correo/buzon";
import { errorLectura } from "@/lib/integraciones/entrada";
import { repositorioDocumentos } from "@/lib/documentos";
import { integracionActiva } from "@/lib/integraciones/activas";
import { cuerpo, json, fallo } from "@/lib/http";

export function POST(req: Request, ruta: RutaCorreo) {
  if (!integracionActiva("gmail") && !integracionActiva("outlook")) return fallo("No disponible.", 404);
  return conCorreo(req, ruta, async (a) => {
    const seleccion = await cuerpo(req, seleccionMensaje);
    if (!seleccion)
      return fallo("Revise el identificador del mensaje y confirme que puede incorporarlo.");
    const { servicio, mensaje, ...permiso } = seleccion;
    if (!integracionActiva(servicio)) return fallo("No disponible.", 404);
    await verificarEntrada(a, permiso);
    const original = await descargarMensaje({ asunto: a, permiso }, servicio, mensaje).catch(
      errorLectura,
    );
    if (!original)
      return fallo("No se pudo comprobar el correo elegido. Pruebe con el archivo .eml.", 502);
    const { ficha, nuevo } = await repositorioDocumentos().guardarCorreo(
      a,
      permiso,
      original.bytes,
      original.origen,
    );
    return json(ficha, nuevo ? 201 : 200);
  });
}
