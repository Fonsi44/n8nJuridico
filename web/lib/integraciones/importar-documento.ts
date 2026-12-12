import type { Cuenta } from "../cuenta/sesion";
import { z } from "zod";
import { repositorioDocumentos } from "../documentos";
import { datosSubida } from "../documentos/contrato";
import { limiteMB } from "../documentos/formatos";
import { DocumentoInvalido } from "../documentos/repositorio";
import { conCuenta } from "../expedientes/api";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente } from "../expedientes/permisos";
import { cuerpo, fallo, json } from "../http";
import { integracionActiva } from "./activas";
import { idDrive } from "./drive";
import { descargarDeDrive } from "./drive-servidor";
import { idOneDrive } from "./onedrive";
import { descargarDeOneDrive } from "./onedrive-servidor";

const permiso = datosSubida.required().extend({ sinTerceros: z.literal(true) });
export const seleccionDrive = permiso.extend({ archivo: idDrive });
export const seleccionOneDrive = permiso.extend({ disco: idOneDrive, elemento: idOneDrive });
export type RutaImportacion = { params: Promise<{ id: string }> };

export function importarDocumento(
  peticion: Request,
  { params }: RutaImportacion,
  servicio: "drive" | "onedrive",
) {
  const google = servicio === "drive";
  if (!integracionActiva(google ? "google_drive" : "onedrive"))
    return Promise.resolve(fallo("No disponible.", 404));
  return conCuenta(peticion, async (cuenta) => {
    const expediente = z.uuid().safeParse((await params).id).data;
    const datos = google
      ? await cuerpo(peticion, seleccionDrive)
      : await cuerpo(peticion, seleccionOneDrive);
    if (!expediente || !datos)
      return fallo(
        "Revise el archivo elegido y confirme que es público o propio y no contiene datos de terceros.",
      );
    // La consulta al proveedor también requiere permiso. Se revalida bajo bloqueo al guardar.
    await conExpediente(cuenta, expediente, async (_, actual) => comprobarAlcance(actual, datos));
    return descargar(cuenta, expediente, datos);
  });
}

async function descargar(
  cuenta: Cuenta,
  expediente: string,
  datos: z.infer<typeof seleccionDrive> | z.infer<typeof seleccionOneDrive>,
) {
  const max = limiteMB() * 1024 * 1024;
  if (!max || !process.env.WEB_ALMACEN_DIR) return fallo("El almacén local no está configurado.", 503);
  const descarga = await (
    "archivo" in datos
      ? descargarDeDrive(cuenta.id, datos.archivo, max)
      : descargarDeOneDrive(cuenta.id, datos.disco, datos.elemento, max)
  ).catch(() => null);
  if (!descarga) return fallo("Se interrumpió la descarga. Vuelva a elegir el documento.", 502);
  if (!descarga.ok) return fallo(descarga.motivo, descarga.estado);
  try {
    const { ficha, nuevo } = await repositorioDocumentos().guardar(
      { cuenta, expediente },
      {
        titulo: datos.titulo,
        compartidoEsperado: datos.compartidoEsperado,
        accesoEsperado: datos.accesoEsperado,
        usoAutorizado: true,
      },
      descarga.bytes,
      "disco" in datos
        ? { proveedor: "microsoft", servicio: "onedrive", idExterno: datos.disco + "/" + descarga.id }
        : { proveedor: "google", servicio: "drive", idExterno: descarga.id },
    );
    return json(ficha, nuevo ? 201 : 200);
  } catch (e) {
    if (e instanceof DocumentoInvalido) return fallo(e.message, e.estado);
    throw e;
  }
}
