import { z } from "zod";
import { registrarFalloHttp } from "./registro-servidor";

export const privado = { "Cache-Control": "private, no-store" };
export function json(valor: unknown, status = 200) {
  return Response.json(valor, { status, headers: privado });
}
export function fallo(message: string, status = 400) {
  const respuesta = json({ message }, status);
  if (respuesta.status >= 500) registrarFalloHttp(respuesta.status);
  return respuesta;
}

export async function leerAcotado(peticion: Request | Response, limite: number) {
  if (Number(peticion.headers.get("content-length")) > limite) return;
  const lector = peticion.body?.getReader();
  if (!lector) return;
  const partes: Uint8Array[] = [];
  let recibido = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) return Buffer.concat(partes, recibido);
      recibido += value.length;
      if (recibido > limite) {
        await lector.cancel();
        return;
      }
      partes.push(value);
    }
  } finally {
    lector.releaseLock();
  }
}

export async function cuerpo<T>(peticion: Request, esquema: z.ZodType<T>, limite = 16384) {
  if (peticion.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return;
  try {
    const datos = await leerAcotado(peticion, limite);
    if (!datos) return;
    const texto = new TextDecoder("utf8", { fatal: true }).decode(datos);
    return esquema.safeParse(JSON.parse(texto)).data;
  } catch {
    return;
  }
}

// Las peticiones del navegador llevan origen. Sin él solo se admiten clientes sin contexto de sitio.
export function mismoOrigen(peticion: Request) {
  const sitio = peticion.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return false;
  const origen = peticion.headers.get("origin");
  if (!origen) return sitio === null;
  const url = z.url({ protocol: /^https?$/ }).safeParse(origen);
  if (!url.success) return false;
  const remitente = new URL(url.data);
  const servicio = new URL(peticion.url);
  return (
    remitente.protocol === servicio.protocol &&
    remitente.host === (peticion.headers.get("host") ?? servicio.host)
  );
}
