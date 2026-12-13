import { transaccion } from "../bd/conexion";
import { leerConexion, renovarConexion, type Conexion, type Proveedor } from "./boveda";
import { claveDeTokens } from "./cifrado";
import { leerRespuestaToken, peticionIntercambio, peticionRenovacion } from "./google";
import {
  leerTokenMicrosoft,
  peticionIntercambioMicrosoft,
  peticionRenovacionMicrosoft,
} from "./microsoft";
import { archivosGraph, disponible, retorno, servicioDe, type Servicio } from "./servicios";
import { enviarFormulario, jsonAcotado } from "./red";
import { verificarSujeto } from "./identidad";

export function credenciales(proveedor: Proveedor) {
  const google = proveedor === "google";
  const clientId = google ? process.env.AUTH_GOOGLE_ID : process.env.AUTH_MICROSOFT_ENTRA_ID_ID;
  const secreto = google ? process.env.AUTH_GOOGLE_SECRET : process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET;
  return clientId && secreto ? { clientId, secreto } : null;
}
const autoridad = (s: Servicio) =>
  s.servicio === "onedrive" ? ("consumers" as const) : ("common" as const);
const interpretar = (s: Servicio, datos: unknown, alcance: string) =>
  s.proveedor === "google"
    ? leerRespuestaToken(datos, new Date(), alcance)
    : leerTokenMicrosoft(datos, [alcance]);

export async function intercambiar(s: Servicio, codigo: string, verificador: string, origen: string) {
  const claves = credenciales(s.proveedor);
  if (!claves) return null;
  const p = { ...claves, codigo, verificador, redirectUri: retorno(s, origen) };
  const peticion =
    s.proveedor === "google"
      ? peticionIntercambio(p)
      : peticionIntercambioMicrosoft({
          ...p,
          alcances: [s.alcance],
          autoridad: autoridad(s),
          identificar: true,
        });
  const r = await enviarFormulario(peticion);
  if (!r.ok) return null;
  const datos = await jsonAcotado(r);
  const token = interpretar(s, datos, s.alcance);
  if (!token?.renovacion) return null;
  return { token, sujeto: await verificarSujeto(datos, s, claves.clientId, verificador) };
}

async function refrescar(s: Servicio, actual: Conexion, alcance: string) {
  const claves = credenciales(s.proveedor);
  if (!claves || !actual.renovacion) return null;
  const p = { ...claves, renovacion: actual.renovacion };
  const peticion =
    s.proveedor === "google"
      ? peticionRenovacion(p)
      : peticionRenovacionMicrosoft({ ...p, alcances: [alcance], autoridad: autoridad(s) });
  const r = await enviarFormulario(peticion);
  const datos = await jsonAcotado(r);
  if (!r.ok) {
    if (datos && typeof datos === "object" && "error" in datos && datos.error === "invalid_grant") {
      await transaccion((c) =>
        c.query("DELETE FROM conexiones WHERE version=$1 AND proveedor=$2 AND servicio=$3", [
          actual.version,
          s.proveedor,
          s.servicio,
        ]),
      );
    }
    return null;
  }
  return interpretar(s, datos, alcance);
}

export async function accesoVigente(
  cuenta: string,
  proveedor: Proveedor,
  servicio: string,
  graph = false,
) {
  const s = servicioDe(proveedor, servicio);
  if (!s || !disponible(s)) return null;
  const clave = claveDeTokens();
  const actual = await transaccion((c) => leerConexion(c, clave, cuenta, proveedor, servicio));
  if (!actual?.sujeto || !actual.alcances.includes(s.alcance)) return null;
  const otroRecurso = servicio === "onedrive" && graph;
  if (!otroRecurso && actual.vence.getTime() - Date.now() > 60_000)
    return {
      acceso: actual.acceso,
      vence: actual.vence,
      vinculo: actual.sujeto,
      version: actual.version,
    };
  return actualizar(s, cuenta, actual, clave, otroRecurso, actual.sujeto);
}
async function actualizar(
  s: Servicio,
  cuenta: string,
  actual: Conexion,
  clave: Buffer,
  otroRecurso: boolean,
  vinculo: string,
) {
  const nuevo = await refrescar(s, actual, otroRecurso ? archivosGraph : s.alcance);
  if (!nuevo) return null;
  // Graph consume un acceso distinto al del selector. Solo rota el permiso de renovación.
  const datos = otroRecurso ? { ...actual, renovacion: nuevo.renovacion } : nuevo;
  const version = await transaccion((c) => renovarConexion(c, clave, cuenta, actual, datos));
  return version ? { acceso: nuevo.acceso, vence: nuevo.vence, vinculo, version } : null;
}
