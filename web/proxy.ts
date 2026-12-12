import { NextResponse, type NextRequest } from "next/server";
import { politicaSeguridad } from "./lib/csp";
import { integracionActiva } from "./lib/integraciones/activas";

export function proxy(peticion: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const politica = politicaSeguridad({
    nonce,
    desarrollo: process.env.NODE_ENV === "development",
    googleDrive: integracionActiva("google_drive"),
  });
  const cabeceras = new Headers(peticion.headers);
  cabeceras.set("x-nonce", nonce);
  cabeceras.set("Content-Security-Policy", politica);
  const respuesta = NextResponse.next({ request: { headers: cabeceras } });
  respuesta.headers.set("Content-Security-Policy", politica);
  respuesta.headers.set("X-Content-Type-Options", "nosniff");
  respuesta.headers.set("Referrer-Policy", "no-referrer");
  respuesta.headers.set("Cache-Control", "private, no-store");
  return respuesta;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
