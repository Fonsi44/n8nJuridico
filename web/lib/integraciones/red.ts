import { leerAcotado } from "../http.ts";
// La batería local no accede a proveedores aunque se hereden credenciales de desarrollo.
export function permitirProveedor() {
  if (process.env.NODE_ENV === "test" || process.env.WEB_ESQUEMA_PRUEBA)
    throw Error("La prueba local no admite llamadas a proveedores.");
}
export async function jsonAcotado(r: Response, max = 128 * 1024): Promise<unknown> {
  const datos = await leerAcotado(r, max);
  if (!datos) throw Error();
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(datos));
}
export async function enviarFormulario(p: { url: string; cuerpo: string }) {
  permitirProveedor();
  const r = await fetch(p.url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: p.cuerpo,
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
    redirect: "error",
    credentials: "omit",
  });
  return r;
}
