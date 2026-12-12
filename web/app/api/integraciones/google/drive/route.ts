import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { transaccion } from "../../../../../lib/bd/conexion";
import { cuentaActual } from "../../../../../lib/cuenta/sesion";
import { fallo, json, mismoOrigen } from "../../../../../lib/http";
import { desconectar } from "../../../../../lib/integraciones/boveda";
import { integracionActiva } from "../../../../../lib/integraciones/activas";
import { claveDeTokens } from "../../../../../lib/integraciones/cifrado";
import { desafioPkce, firmarConexion, peticionRevocacion, urlAutorizacion } from "../../../../../lib/integraciones/google";
import {
  atributosConexion,
  cookieConexion,
  credencialesGoogle,
  retornoDrive,
  SERVICIO,
} from "../../../../../lib/integraciones/google-servidor";

async function permitida(peticion: Request) {
  if (!integracionActiva("google_drive")) return { error: fallo("No disponible.", 404) };
  if (!mismoOrigen(peticion)) return { error: fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403) };
  const cuenta = await cuentaActual();
  if (!cuenta) return { error: fallo("Inicie sesión para conectar Google Drive.", 401) };
  return { cuenta };
}

export async function POST(peticion: Request) {
  const { cuenta, error } = await permitida(peticion);
  if (error) return error;
  const credenciales = credencialesGoogle();
  if (!credenciales) return fallo("Google no está configurado.", 503);
  const estado = randomBytes(24).toString("base64url");
  const verificador = randomBytes(48).toString("base64url");
  (await cookies()).set(
    cookieConexion,
    firmarConexion({ cuenta: cuenta.id, estado, verificador }, process.env.AUTH_SECRET ?? ""),
    atributosConexion,
  );
  const url = urlAutorizacion({
    clientId: credenciales.clientId,
    redirectUri: retornoDrive(new URL(peticion.url).origin),
    estado,
    desafio: desafioPkce(verificador),
    correo: cuenta.correo,
  });
  return json({ url });
}

export async function DELETE(peticion: Request) {
  const { cuenta, error } = await permitida(peticion);
  if (error) return error;
  const quitada = await transaccion((c) => desconectar(c, claveDeTokens(), cuenta.id, "google", SERVICIO));
  // La conexión ya no existe aquí; la revocación en Google se intenta y, si falla, se avisa sin recuperarla.
  let revocada = true;
  if (quitada) {
    const r = peticionRevocacion(quitada.renovacion ?? quitada.acceso);
    revocada = await fetch(r.url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: r.cuerpo,
      signal: AbortSignal.timeout(10000),
    })
      .then((respuesta) => respuesta.ok)
      .catch(() => false);
  }
  return json({ conectada: false, revocada });
}
