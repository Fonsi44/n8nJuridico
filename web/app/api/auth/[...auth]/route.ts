import { json, fallo } from "@/lib/http";
import { Auth } from "@auth/core";
import { configuracionAuth } from "../../../../lib/cuenta/auth";
import { regresoPropio, sinCookieDeSesion } from "../../../../lib/cuenta/perfil";

import { volver } from "@/lib/integraciones/oauth";
import { esEstadoConexion } from "@/lib/integraciones/solicitud";
import { rutaMicrosoft } from "@/lib/integraciones/servicios";
async function manejar(peticion: Request) {
  // El mismo retorno registrado sirve a la entrada y a los permisos posteriores.
  // Los estados de conexión solo tienen efecto con su solicitud y cookie propias.
  const url = new URL(peticion.url);
  if (
    peticion.method === "GET" &&
    url.pathname === rutaMicrosoft &&
    esEstadoConexion(url.searchParams.get("state"))
  )
    return volver(peticion, "microsoft");
  const configuracion = configuracionAuth();
  if (configuracion.providers.length === 0) {
    // La mesa siempre puede consultar qué botones de acceso mostrar.
    if (peticion.method === "GET" && url.pathname === "/api/auth/providers") return json({});
    return fallo("No disponible.", 404);
  }
  const respuesta = sinCookieDeSesion(await Auth(peticion, configuracion));
  return new URL(peticion.url).pathname.includes("/callback/")
    ? regresoPropio(respuesta, new URL(peticion.url).origin)
    : respuesta;
}

export { manejar as GET, manejar as POST };
