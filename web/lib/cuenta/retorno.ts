import type { Proveedor } from "../integraciones/boveda";

export const localMicrosoft = "http://localhost:3100";
export const fragmentoAcceso = "#iniciar-sesion";
export const idMicrosoft = "microsoft-entra-id";
export const rutaMicrosoft = "/api/auth/callback/" + idMicrosoft;

export function origenPermitido(peticion: Request, proveedor: Proveedor) {
  const url = new URL(peticion.url);
  const host = peticion.headers.get("host") ?? url.host;
  if (url.protocol !== "http:") return null;
  if (host === "localhost:3100") return localMicrosoft;
  return host === "127.0.0.1:3100" && proveedor === "google" ? "http://127.0.0.1:3100" : null;
}

// Next normaliza la dirección de bucle local a localhost. Auth.js utiliza
// la URL de la petición para el retorno. Preservar el origen que vio el
// navegador en todos los pasos, incluidas las peticiones de formulario.
export function peticionRegistrada(peticion: Request) {
  const url = new URL(peticion.url);
  const ms = url.pathname.split("/").includes(idMicrosoft);
  const origen = origenPermitido(peticion, ms ? "microsoft" : "google");
  if (!origen) return null;
  if (url.origin === origen) return peticion;
  url.host = new URL(origen).host;
  return new Request(url, peticion);
}
