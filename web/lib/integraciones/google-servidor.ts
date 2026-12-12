import { cookies } from "next/headers";
import { transaccion } from "../bd/conexion";
import { guardarConexion, leerConexion } from "./boveda";
import { claveDeTokens } from "./cifrado";
import { leerRespuestaToken, peticionRenovacion } from "./google";

export const SERVICIO = "drive";
export const cookieConexion = "__Host-cotejo-conexion";
export const atributosConexion = { path: "/", httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 } as const;

export function credencialesGoogle() {
  const clientId = process.env.AUTH_GOOGLE_ID;
  const secreto = process.env.AUTH_GOOGLE_SECRET;
  return clientId && secreto ? { clientId, secreto } : null;
}
export const retornoDrive = (origen: string) => origen + "/api/integraciones/google/drive/retorno";
export async function limpiarCookieConexion() {
  (await cookies()).delete(cookieConexion);
}

async function pedirToken(cuerpo: { url: string; cuerpo: string }) {
  const r = await fetch(cuerpo.url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: cuerpo.cuerpo,
    signal: AbortSignal.timeout(10000),
  });
  return r.ok ? leerRespuestaToken(await r.json().catch(() => null)) : null;
}
export { pedirToken };

// Devuelve un acceso válido, renovándolo si le quedan menos de 60 s. Sin conexión o sin renovación posible: null.
export async function accesoVigente(cuenta: string) {
  const clave = claveDeTokens();
  const actual = await transaccion((c) => leerConexion(c, clave, cuenta, "google", SERVICIO));
  if (!actual) return null;
  if (actual.vence.getTime() - Date.now() > 60_000) return { acceso: actual.acceso, vence: actual.vence };
  const credenciales = credencialesGoogle();
  if (!actual.renovacion || !credenciales) return null;
  const nuevo = await pedirToken(
    peticionRenovacion({ renovacion: actual.renovacion, ...credenciales }),
  );
  if (!nuevo) return null;
  await transaccion((c) =>
    guardarConexion(c, clave, cuenta, {
      proveedor: "google",
      servicio: SERVICIO,
      alcances: nuevo.alcances,
      acceso: nuevo.acceso,
      vence: nuevo.vence,
    }),
  );
  return { acceso: nuevo.acceso, vence: nuevo.vence };
}
