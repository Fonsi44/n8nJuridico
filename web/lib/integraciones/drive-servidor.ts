import { leerRespuestaAcotada, urlDescargaDrive, urlFichaDrive, validarFichaDrive } from "./drive";
import { accesoVigente } from "./credenciales";

export type Descarga =
  | { ok: true; bytes: Buffer; id: string; titulo: string }
  | { ok: false; motivo: string; estado: number };

const pedir = (url: string, acceso: string) =>
  fetch(url, {
    headers: { Authorization: "Bearer " + acceso },
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
const error = (motivo: string, estado: number): Descarga => ({ ok: false, motivo, estado });

// Descarga un archivo concreto de Drive con el acceso de la cuenta (drive.file: solo el que eligió en el Picker).
export async function descargarDeDrive(
  cuenta: string,
  archivo: string,
  limiteBytes: number,
): Promise<Descarga> {
  const vigente = await accesoVigente(cuenta, "google", "drive").catch(() => null);
  if (!vigente) return error("Conecte Google Drive de nuevo.", 409);
  const cruda = await pedir(urlFichaDrive(archivo), vigente.acceso);
  if (cruda.status !== 200)
    return error("Google Drive no permitió leer ese archivo. Vuelva a elegirlo.", 502);
  const ficha = validarFichaDrive(await cruda.json().catch(() => null), limiteBytes);
  if (!ficha.ok) return error(ficha.motivo, 415);
  if (ficha.id !== archivo) return error("El archivo recibido no coincide con la selección.", 409);
  const medio = await pedir(urlDescargaDrive(ficha.id), vigente.acceso);
  const bytes = await leerRespuestaAcotada(medio, limiteBytes, ficha.tamano);
  if (!bytes) return error("No se pudo descargar el archivo de Google Drive.", 502);
  return { ok: true, bytes, id: ficha.id, titulo: ficha.titulo };
}
