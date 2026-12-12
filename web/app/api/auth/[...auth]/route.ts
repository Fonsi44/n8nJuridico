import { Auth } from "@auth/core";
import { configuracionAuth } from "../../../../lib/cuenta/auth";
import { regresoPropio, sinCookieDeSesion } from "../../../../lib/cuenta/perfil";

async function manejar(peticion: Request) {
  const configuracion = configuracionAuth();
  if (configuracion.providers.length === 0) return new Response("No disponible.", { status: 404 });
  const respuesta = sinCookieDeSesion(await Auth(peticion, configuracion));
  return new URL(peticion.url).pathname.includes("/callback/")
    ? regresoPropio(respuesta, new URL(peticion.url).origin)
    : respuesta;
}

export { manejar as GET, manejar as POST };
