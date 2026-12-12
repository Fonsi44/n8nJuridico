import { cookies } from "next/headers";
import { transaccion } from "../../../../../../lib/bd/conexion";
import { regresoPropio } from "../../../../../../lib/cuenta/perfil";
import { guardarConexion } from "../../../../../../lib/integraciones/boveda";
import { integracionActiva } from "../../../../../../lib/integraciones/activas";
import { claveDeTokens } from "../../../../../../lib/integraciones/cifrado";
import { abrirConexion } from "../../../../../../lib/integraciones/google";
import { peticionIntercambioMicrosoft } from "../../../../../../lib/integraciones/microsoft";
import {
  ALCANCE_SELECTOR,
  cookieConexionMs,
  credencialesMicrosoft,
  limpiarCookieConexionMs,
  pedirTokenMicrosoft,
  retornoOneDrive,
  SERVICIO_ONEDRIVE,
} from "../../../../../../lib/integraciones/microsoft-servidor";

async function completar(url: URL) {
  const credenciales = credencialesMicrosoft();
  const codigo = url.searchParams.get("code");
  const valor = (await cookies()).get(cookieConexionMs)?.value ?? "";
  const pendiente = abrirConexion(valor, process.env.AUTH_SECRET ?? "");
  if (!credenciales) return "fallida";
  if (!codigo) return "fallida";
  if (!pendiente) return "fallida";
  if (pendiente.estado !== url.searchParams.get("state")) return "fallida";
  const resultado = await pedirTokenMicrosoft(
    peticionIntercambioMicrosoft({
      codigo,
      verificador: pendiente.verificador,
      redirectUri: retornoOneDrive(url.origin),
      // Microsoft no admite mezclar recursos en una misma petición de token: el de Graph se pide al renovar.
      alcances: [ALCANCE_SELECTOR],
      autoridad: "consumers",
      ...credenciales,
    }),
    [ALCANCE_SELECTOR],
  );
  if (!resultado.ok) return "fallida";
  const token = resultado.token;
  if (!token.renovacion) return "fallida";
  await transaccion((c) =>
    guardarConexion(c, claveDeTokens(), pendiente.cuenta, {
      proveedor: "microsoft",
      servicio: SERVICIO_ONEDRIVE,
      alcances: token.alcances,
      acceso: token.acceso,
      renovacion: token.renovacion,
      vence: token.vence,
    }),
  );
  return "onedrive";
}

export async function GET(peticion: Request) {
  if (!integracionActiva("onedrive")) return new Response("No disponible.", { status: 404 });
  const url = new URL(peticion.url);
  const resultado = url.searchParams.get("error")
    ? "cancelada"
    : await completar(url).catch(() => "fallida");
  await limpiarCookieConexionMs();
  return regresoPropio(
    new Response(null, { status: 302, headers: { Location: "/mesa?conexion=" + resultado } }),
    url.origin,
  );
}
