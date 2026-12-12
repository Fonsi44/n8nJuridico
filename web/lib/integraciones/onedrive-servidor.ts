import { leerRespuestaAcotada } from "./drive";
import { ALCANCE_GRAPH, tokenParaAlcance } from "./microsoft-servidor";
import {
  destinoDeDescarga,
  urlContenidoOneDrive,
  urlFichaOneDrive,
  validarFichaOneDrive,
} from "./onedrive";

export type DescargaOneDrive =
  | { ok: true; bytes: Buffer; id: string; titulo: string }
  | { ok: false; motivo: string; estado: number };

const pedir = (url: string, acceso: string) =>
  fetch(url, {
    headers: { Authorization: "Bearer " + acceso },
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
const error = (motivo: string, estado: number): DescargaOneDrive => ({ ok: false, motivo, estado });

// Descarga el archivo elegido con un token de Graph. La dirección temporal de /content se usa una sola vez, sin credenciales.
export async function descargarDeOneDrive(
  cuenta: string,
  disco: string,
  elemento: string,
  limiteBytes: number,
): Promise<DescargaOneDrive> {
  const token = await tokenParaAlcance(cuenta, ALCANCE_GRAPH).catch(() => null);
  if (!token) return error("Conecte OneDrive de nuevo.", 409);
  const cruda = await pedir(urlFichaOneDrive(disco, elemento), token.acceso);
  if (cruda.status !== 200)
    return error("OneDrive no permitió leer ese archivo. Vuelva a elegirlo.", 502);
  const ficha = validarFichaOneDrive(await cruda.json().catch(() => null), limiteBytes);
  if (!ficha.ok) return error(ficha.motivo, 415);
  if (ficha.id !== elemento) return error("El archivo recibido no coincide con la selección.", 409);
  let medio = await pedir(urlContenidoOneDrive(disco, elemento), token.acceso);
  if (medio.status === 302) {
    const destino = destinoDeDescarga(medio.headers.get("location"));
    if (!destino) return error("OneDrive no proporcionó un destino de descarga admitido.", 502);
    medio = await fetch(destino, {
      redirect: "error",
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(20000),
    });
  }
  const bytes = await leerRespuestaAcotada(medio, limiteBytes, ficha.tamano);
  if (!bytes) return error("No se pudo descargar el archivo de OneDrive.", 502);
  return { ok: true, bytes, id: ficha.id, titulo: ficha.titulo };
}
