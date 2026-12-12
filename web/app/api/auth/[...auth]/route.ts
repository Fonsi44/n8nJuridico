import { Auth } from "@auth/core";
import { configuracionAuth } from "../../../../lib/cuenta/auth";
import { sinCookieDeSesion } from "../../../../lib/cuenta/perfil";

async function manejar(peticion: Request) {
  const configuracion = configuracionAuth();
  if (configuracion.providers.length === 0) return new Response("No disponible.", { status: 404 });
  return sinCookieDeSesion(await Auth(peticion, configuracion));
}

export { manejar as GET, manejar as POST };
