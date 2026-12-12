import { NextResponse, type NextRequest } from "next/server";

export function proxy(peticion: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const desarrollo = process.env.NODE_ENV === "development";
  const politica = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'" + (desarrollo ? " 'unsafe-eval'" : ""),
    "style-src 'self' " + (desarrollo ? "'unsafe-inline'" : "'nonce-" + nonce + "'"),
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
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
