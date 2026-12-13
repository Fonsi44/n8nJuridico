import { Auth } from "@auth/core";
import { json, fallo } from "@/lib/http";
import { configuracionAuth } from "@/lib/cuenta/auth";
import { regresoPropio, sinCookieDeSesion } from "@/lib/cuenta/perfil";
import { peticionRegistrada, rutaMicrosoft } from "@/lib/cuenta/retorno";
import { catalogoRegistrado } from "@/lib/cuenta/catalogo";
import { volver } from "@/lib/integraciones/oauth";
import { esEstadoConexion } from "@/lib/integraciones/solicitud";

async function manejar(peticion: Request) {
  // El mismo retorno registrado sirve a la entrada y a los permisos posteriores.
  // Los estados de conexión solo tienen efecto con su solicitud y cookie propias.
  const url = new URL(peticion.url);
  const lectura = peticion.method === "GET";
  if (lectura && url.pathname === rutaMicrosoft && esEstadoConexion(url.searchParams.get("state")))
    return volver(peticion, "microsoft");
  const configuracion = configuracionAuth();
  const verProveedores = lectura && url.pathname === "/api/auth/providers";
  if (configuracion.providers.length === 0)
    return verProveedores ? json({}) : fallo("No disponible.", 404);
  const registrada = peticionRegistrada(peticion);
  if (!registrada)
    return fallo("Abra Cotejo en localhost:3100 para iniciar sesión con este servicio.", 409);

  const respuesta = sinCookieDeSesion(await Auth(registrada, configuracion));
  return presentar(respuesta, new URL(registrada.url), verProveedores);
}

async function presentar(respuesta: Response, url: URL, verProveedores: boolean) {
  if (verProveedores && respuesta.ok) {
    const lista = catalogoRegistrado(await respuesta.json().catch(() => null));
    return lista ? json(lista) : fallo("No se pudieron leer los servicios de acceso.", 503);
  }
  return url.pathname.includes("/callback/") ? regresoPropio(respuesta, url.origin) : respuesta;
}

export { manejar as GET, manejar as POST };
