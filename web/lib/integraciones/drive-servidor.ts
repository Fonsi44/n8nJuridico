import { leerRespuestaAcotada, urlDescargaDrive, urlFichaDrive, validarFichaDrive } from "./drive";
import { permitirProveedor, jsonAcotado } from "./red";
import { revalidarLectura, type Lectura } from "./entrada";
import { accesoVigente } from "./credenciales";

import type { DescargaDocumento } from "./entrada";

const pedir = (url: string, acceso: string) =>
  fetch(url, {
    headers: { Authorization: "Bearer " + acceso },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
const error = (motivo: string, estado: number): DescargaDocumento => ({ ok: false, motivo, estado });

// Descarga un archivo concreto de Drive con el acceso de la cuenta (drive.file: solo el que eligió en el Picker).
export async function descargarDeDrive(
  lectura: Lectura,
  archivo: string,
  limiteBytes: number,
): Promise<DescargaDocumento> {
  const vigente = await accesoVigente(lectura.asunto.cuenta.id, "google", "drive").catch(() => null);
  if (!vigente) return error("Conecte Google Drive de nuevo.", 409);
  const verificar = () => revalidarLectura(lectura, "drive", vigente.version);
  await verificar();
  permitirProveedor();
  const cruda = await pedir(urlFichaDrive(archivo), vigente.acceso);
  if (cruda.status !== 200)
    return error("Google Drive no permitió leer ese archivo. Vuelva a elegirlo.", 502);
  const ficha = validarFichaDrive(await jsonAcotado(cruda).catch(() => null), limiteBytes);
  if (!ficha.ok) return error(ficha.motivo, 415);
  if (ficha.id !== archivo) return error("El archivo recibido no coincide con la selección.", 409);
  await verificar();
  const medio = await pedir(urlDescargaDrive(ficha.id), vigente.acceso);
  const bytes = await leerRespuestaAcotada(medio, limiteBytes, ficha.tamano);
  if (!bytes) return error("No se pudo descargar el archivo de Google Drive.", 502);
  return {
    ok: true,
    bytes,
    origen: {
      proveedor: "google",
      servicio: "drive",
      idExterno: ficha.id,
      versionPermiso: vigente.version,
    },
  };
}
