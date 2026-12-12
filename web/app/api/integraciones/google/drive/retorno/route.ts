import { cookies } from "next/headers";
import { transaccion } from "../../../../../../lib/bd/conexion";
import { regresoPropio } from "../../../../../../lib/cuenta/perfil";
import { guardarConexion } from "../../../../../../lib/integraciones/boveda";
import { integracionActiva } from "../../../../../../lib/integraciones/activas";
import { claveDeTokens } from "../../../../../../lib/integraciones/cifrado";
import { abrirConexion, peticionIntercambio } from "../../../../../../lib/integraciones/google";
import {
  cookieConexion,
  credencialesGoogle,
  limpiarCookieConexion,
  pedirToken,
  retornoDrive,
  SERVICIO,
} from "../../../../../../lib/integraciones/google-servidor";

async function completar(url: URL) {
  const credenciales = credencialesGoogle();
  const codigo = url.searchParams.get("code");
  const pendiente = abrirConexion((await cookies()).get(cookieConexion)?.value ?? "", process.env.AUTH_SECRET ?? "");
  if (!credenciales || !codigo || !pendiente || pendiente.estado !== url.searchParams.get("state")) return "fallida";
  const token = await pedirToken(
    peticionIntercambio({ codigo, verificador: pendiente.verificador, redirectUri: retornoDrive(url.origin), ...credenciales }),
  );
  if (!token) return "fallida";
  await transaccion((c) =>
    guardarConexion(c, claveDeTokens(), pendiente.cuenta, {
      proveedor: "google",
      servicio: SERVICIO,
      alcances: token.alcances,
      acceso: token.acceso,
      renovacion: token.renovacion,
      vence: token.vence,
    }),
  );
  return "drive";
}

export async function GET(peticion: Request) {
  if (!integracionActiva("google_drive")) return new Response("No disponible.", { status: 404 });
  const url = new URL(peticion.url);
  const resultado = url.searchParams.get("error") ? "cancelada" : await completar(url).catch(() => "fallida");
  await limpiarCookieConexion();
  // La conexión no necesita la cookie de sesión (Strict); la vuelta a la mesa sí sale como página propia.
  return regresoPropio(
    new Response(null, { status: 302, headers: { Location: "/mesa?conexion=" + resultado } }),
    url.origin,
  );
}
