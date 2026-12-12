import { leerRespuestaAcotada } from "./drive";
import { permitirProveedor, jsonAcotado } from "./red";
import { revalidarLectura, type Lectura } from "./entrada";
import { accesoVigente } from "./credenciales";
import {
  destinoDeDescarga,
  urlContenidoOneDrive,
  urlFichaOneDrive,
  validarFichaOneDrive,
} from "./onedrive";

import type { DescargaDocumento } from "./entrada";

const pedir = (url: string, acceso: string) =>
  fetch(url, {
    headers: { Authorization: "Bearer " + acceso },
    cache: "no-store",
    redirect: "manual",
    signal: AbortSignal.timeout(20000),
  });
const error = (motivo: string, estado: number): DescargaDocumento => ({ ok: false, motivo, estado });

// Descarga el archivo elegido con un token de Graph. La dirección temporal de /content se usa una sola vez, sin credenciales.
export async function descargarDeOneDrive(
  lectura: Lectura,
  disco: string,
  elemento: string,
  limiteBytes: number,
): Promise<DescargaDocumento> {
  const token = await accesoVigente(lectura.asunto.cuenta.id, "microsoft", "onedrive", true).catch(
    () => null,
  );
  if (!token) return error("Conecte OneDrive de nuevo.", 409);
  const verificar = () => revalidarLectura(lectura, "onedrive", token.version, token.vence);
  await verificar();
  permitirProveedor();
  const cruda = await pedir(urlFichaOneDrive(disco, elemento), token.acceso);
  if (cruda.status !== 200)
    return error("OneDrive no permitió leer ese archivo. Vuelva a elegirlo.", 502);
  const ficha = validarFichaOneDrive(await jsonAcotado(cruda).catch(() => null), limiteBytes);
  if (!ficha.ok) return error(ficha.motivo, 415);
  if (ficha.id !== elemento) return error("El archivo recibido no coincide con la selección.", 409);
  await verificar();
  let medio = await pedir(urlContenidoOneDrive(disco, elemento), token.acceso);
  if (medio.status === 302) {
    const destino = destinoDeDescarga(medio.headers.get("location"));
    if (!destino) return error("OneDrive no proporcionó un destino de descarga admitido.", 502);
    await verificar();
    medio = await fetch(destino, {
      redirect: "error",
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(20000),
    });
  }
  const bytes = await leerRespuestaAcotada(medio, limiteBytes, ficha.tamano);
  if (!bytes) return error("No se pudo descargar el archivo de OneDrive.", 502);
  return {
    ok: true,
    bytes,
    origen: {
      proveedor: "microsoft",
      servicio: "onedrive",
      idExterno: disco + "/" + ficha.id,
      versionPermiso: token.version,
      venceGraph: token.vence,
    },
  };
}
