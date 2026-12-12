import { z } from "zod";
import type { Identidad } from "./identidad";

const INQUILINO_PERSONAL = "9188040d-6c67-4c5b-b112-36a304b66dad";
const texto = z.string().min(1).max(200);
const correo = z.string().trim().toLowerCase().max(254).pipe(z.email());
const perfilBase = z.looseObject({ sub: texto.optional(), email: z.unknown().optional() });

export function identidadDePerfil(
  proveedor: Identidad["proveedor"],
  perfil: Record<string, unknown>,
): Identidad | null {
  const base = perfilBase.safeParse(perfil);
  const direccion = correo.safeParse(perfil.email);
  if (!base.success || !direccion.success) return null;
  if (proveedor === "google") {
    if (!base.data.sub) return null;
    return {
      proveedor,
      sujeto: base.data.sub,
      correo: direccion.data,
      correoVerificado: perfil.email_verified === true,
    };
  }
  const inquilino = texto.safeParse(perfil.tid);
  if (!base.data.sub || !inquilino.success) return null;
  // El correo de una organización lo escribe su administrador: solo vale con la prueba de dominio.
  const dominioProbado = perfil.xms_edov === true || perfil.xms_edov === "1";
  return {
    proveedor,
    sujeto: inquilino.data + ":" + base.data.sub,
    correo: direccion.data,
    correoVerificado: inquilino.data === INQUILINO_PERSONAL || dominioProbado,
  };
}

// La sesión de Cotejo es la propia; la que crea Auth.js tras el intercambio se descarta.
export function sinCookieDeSesion(respuesta: Response) {
  const cabeceras = new Headers(respuesta.headers);
  const conservadas = respuesta.headers.getSetCookie().filter((c) => !/session-token/i.test(c));
  cabeceras.delete("Set-Cookie");
  for (const cookie of conservadas) cabeceras.append("Set-Cookie", cookie);
  return new Response(respuesta.body, { status: respuesta.status, headers: cabeceras });
}
