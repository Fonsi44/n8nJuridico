import { cookies } from "next/headers";
import { transaccion } from "../bd/conexion";
import { guardarConexion, leerConexion } from "./boveda";
import { claveDeTokens } from "./cifrado";
import { leerTokenMicrosoft, peticionRenovacionMicrosoft } from "./microsoft";

export const SERVICIO_ONEDRIVE = "onedrive";
export const ALCANCE_SELECTOR = "OneDrive.ReadOnly";
export const ALCANCE_GRAPH = "https://graph.microsoft.com/Files.Read";
export const cookieConexionMs = "__Host-cotejo-conexion-ms";
export const atributosConexionMs = {
  path: "/",
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  maxAge: 600,
} as const;

export function credencialesMicrosoft() {
  const clientId = process.env.AUTH_MICROSOFT_ENTRA_ID_ID;
  const secreto = process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET;
  return clientId && secreto ? { clientId, secreto } : null;
}
export const retornoOneDrive = (origen: string) =>
  origen + "/api/integraciones/microsoft/onedrive/retorno";
export async function limpiarCookieConexionMs() {
  (await cookies()).delete(cookieConexionMs);
}

export type ResultadoToken =
  | { ok: true; token: NonNullable<ReturnType<typeof leerTokenMicrosoft>> }
  | { ok: false; motivo: string };

export async function pedirTokenMicrosoft(
  peticion: { url: string; cuerpo: string },
  pedidos: string[],
): Promise<ResultadoToken> {
  const r = await fetch(peticion.url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: peticion.cuerpo,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  const cruda: unknown = await r.json().catch(() => null);
  const t = r.ok ? leerTokenMicrosoft(cruda, pedidos) : null;
  if (t) return { ok: true, token: t };
  return { ok: false, motivo: "denegado" };
}

// Cada recurso (el selector, Graph) pide su propio token: se renueva con el alcance concreto que se va a usar.
export async function tokenParaAlcance(cuenta: string, alcance: string) {
  if (alcance !== ALCANCE_GRAPH && alcance !== ALCANCE_SELECTOR) return null;
  const clave = claveDeTokens();
  const actual = await transaccion((c) =>
    leerConexion(c, clave, cuenta, "microsoft", SERVICIO_ONEDRIVE),
  );
  const credenciales = credencialesMicrosoft();
  if (!actual?.renovacion || !credenciales) return null;
  const nuevo = await pedirTokenMicrosoft(
    peticionRenovacionMicrosoft({
      renovacion: actual.renovacion,
      alcances: [alcance],
      autoridad: "consumers",
      ...credenciales,
    }),
    [alcance],
  );
  if (!nuevo.ok) return null;
  if (nuevo.token.renovacion) {
    await transaccion((c) =>
      guardarConexion(c, clave, cuenta, {
        proveedor: "microsoft",
        servicio: SERVICIO_ONEDRIVE,
        alcances: actual.alcances,
        acceso: actual.acceso,
        renovacion: nuevo.token.renovacion,
        vence: actual.vence,
      }),
    );
  }
  return { acceso: nuevo.token.acceso, vence: nuevo.token.vence };
}
