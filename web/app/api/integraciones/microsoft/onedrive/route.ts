import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { transaccion } from "../../../../../lib/bd/conexion";
import { cuentaActual } from "../../../../../lib/cuenta/sesion";
import { fallo, json, mismoOrigen } from "../../../../../lib/http";
import { desconectar } from "../../../../../lib/integraciones/boveda";
import { integracionActiva } from "../../../../../lib/integraciones/activas";
import { claveDeTokens } from "../../../../../lib/integraciones/cifrado";
import { desafioPkce, firmarConexion } from "../../../../../lib/integraciones/google";
import { urlAutorizacionMicrosoft } from "../../../../../lib/integraciones/microsoft";
import {
  ALCANCE_GRAPH,
  ALCANCE_SELECTOR,
  atributosConexionMs,
  cookieConexionMs,
  credencialesMicrosoft,
  retornoOneDrive,
  SERVICIO_ONEDRIVE,
} from "../../../../../lib/integraciones/microsoft-servidor";

async function permitida(peticion: Request) {
  if (!integracionActiva("onedrive")) return { error: fallo("No disponible.", 404) };
  if (!mismoOrigen(peticion))
    return { error: fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403) };
  const cuenta = await cuentaActual();
  if (!cuenta) return { error: fallo("Inicie sesión para conectar OneDrive.", 401) };
  return { cuenta };
}

export async function POST(peticion: Request) {
  const { cuenta, error } = await permitida(peticion);
  if (error) return error;
  const credenciales = credencialesMicrosoft();
  if (!credenciales) return fallo("Microsoft no está configurado.", 503);
  const estado = randomBytes(24).toString("base64url");
  const verificador = randomBytes(48).toString("base64url");
  (await cookies()).set(
    cookieConexionMs,
    firmarConexion({ cuenta: cuenta.id, estado, verificador }, process.env.AUTH_SECRET ?? ""),
    atributosConexionMs,
  );
  return json({
    url: urlAutorizacionMicrosoft({
      clientId: credenciales.clientId,
      redirectUri: retornoOneDrive(new URL(peticion.url).origin),
      estado,
      desafio: desafioPkce(verificador),
      alcances: [ALCANCE_SELECTOR, ALCANCE_GRAPH],
      autoridad: "consumers",
    }),
  });
}

// Microsoft no ofrece revocación de tokens v2: aquí solo se borra la conexión; el permiso se retira en myapps.microsoft.com.
export async function DELETE(peticion: Request) {
  const { cuenta, error } = await permitida(peticion);
  if (error) return error;
  await transaccion((c) => desconectar(c, claveDeTokens(), cuenta.id, "microsoft", SERVICIO_ONEDRIVE));
  return json({ conectada: false, revocada: false });
}
