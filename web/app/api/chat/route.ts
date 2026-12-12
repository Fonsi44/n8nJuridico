import { z } from "zod";
import { solicitud } from "../../../lib/chat/contrato";
import { cuerpo, fallo, privado } from "../../../lib/http";

export async function POST(peticion: Request) {
  // Hasta disponer de sesión y cuota el único destino admisible es el servidor de grabaciones.
  const destino = z.literal("http://127.0.0.1:3199/api/chat").safeParse(process.env.CHAT_API_URL);
  if (!destino.success)
    return fallo("El chat está desconectado. Revise CHAT_API_URL con el administrador.", 503);
  const entrada = await cuerpo(peticion, solicitud);
  if (!entrada) return fallo("Escriba una pregunta de hasta 4.000 caracteres.");
  try {
    const flujo = await fetch(destino.data, {
      method: "POST",
      body: JSON.stringify(entrada),
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      redirect: "error",
      signal: peticion.signal,
    });
    if (!flujo.ok || !flujo.body) return fallo("No se pudo consultar. Inténtelo más tarde.", 502);
    return new Response(flujo.body, {
      headers: { ...privado, "Content-Type": "text/event-stream; charset=utf-8" },
    });
  } catch {
    return fallo("El servicio de consulta no responde. Vuelva a intentarlo.", 502);
  }
}
