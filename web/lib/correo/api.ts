import { z } from "zod";
import { conCuenta } from "../expedientes/api";
import { conExpediente } from "../expedientes/permisos";
import { comprobarAlcance } from "../expedientes/escritura";
import { DocumentoInvalido, type Asunto } from "../documentos/repositorio";
import { fallo } from "../http";
import { limiteCorreo } from "./mime";
import { permisoCorreo, type PermisoCorreo } from "./contrato";

export type RutaCorreo = { params: Promise<{ id: string }> };
export function conCorreo(req: Request, { params }: RutaCorreo, usar: (a: Asunto) => Promise<Response>) {
  return conCuenta(req, async (cuenta) => {
    const expediente = z.uuid().safeParse((await params).id).data;
    if (!expediente) return fallo("Revise el expediente.");
    try {
      return await usar({ cuenta, expediente });
    } catch (e) {
      if (e instanceof DocumentoInvalido) return fallo(e.message, e.estado);
      throw e;
    }
  });
}
export async function verificarEntrada(a: Asunto, p: PermisoCorreo) {
  await conExpediente(a.cuenta, a.expediente, async (c, ficha) => comprobarAlcance(ficha, p));
  if (!limiteCorreo() || !process.env.WEB_ALMACEN_DIR)
    throw new DocumentoInvalido("Falta configurar el almacén de documentos.", 503);
}
export function encabezados(h: Headers) {
  if (h.get("Content-Type") !== "message/rfc822") return;
  const compartido = h.get("X-Compartido-Esperado");
  if (compartido !== "0" && compartido !== "1") return;
  const titulo = h.get("X-Correo-Titulo");
  try {
    return permisoCorreo.safeParse({
      titulo: titulo ? decodeURIComponent(titulo) : null,
      accesoEsperado: h.get("X-Version-Acceso"),
      compartidoEsperado: compartido === "1",
      usoAutorizado: h.get("X-Uso-Autorizado") === "1",
      sinTerceros: h.get("X-Sin-Terceros") === "1",
    }).data;
  } catch {
    return;
  }
}
