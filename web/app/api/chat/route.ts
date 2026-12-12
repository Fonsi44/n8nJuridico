import { z } from "zod";
import { solicitud } from "../../../lib/chat/contrato";
import { decodificar, ErrorConsulta } from "../../../lib/chat/flujo";
import { guardarTurno, reservar, type Reserva } from "../../../lib/chat/historial";
import { cuentaActual } from "../../../lib/cuenta/sesion";
import { cuerpo, fallo, privado, mismoOrigen } from "../../../lib/http";

function destinoConfigurado() {
  const destino = z.url({ protocol: /^https?$/ }).safeParse(process.env.CHAT_API_URL);
  if (!destino.success) return;
  if (process.env.WEB_ESQUEMA_PRUEBA && destino.data !== "http://127.0.0.1:3199/api/chat") return;
  return destino.data;
}

function registrar(reserva: Reserva, pregunta: string) {
  const leer = decodificar();
  let acabado = false;
  return new TransformStream<Uint8Array, Uint8Array>({
    async transform(bytes, controlador) {
      if (!acabado) {
        try {
          const resultado = leer(bytes);
          if (resultado) {
            await guardarTurno(reserva, pregunta, resultado);
            acabado = true;
          }
        } catch (error) {
          // El evento error válido del núcleo llega intacto al cliente y no crea un turno.
          if (!(error instanceof ErrorConsulta)) throw error;
          acabado = true;
        }
      }
      controlador.enqueue(bytes);
    },
  });
}
async function reenviar(destino: string, reserva: Reserva, question: string, signal: AbortSignal) {
  try {
    const flujo = await fetch(destino, {
      method: "POST",
      body: JSON.stringify({ question, conversationId: reserva.remota }),
      cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      redirect: "error",
      signal,
    });
    const tipo = flujo.headers.get("content-type")?.split(";")[0].trim();
    if (!flujo.ok || !flujo.body || tipo !== "text/event-stream")
      return fallo("No se pudo consultar. Inténtelo más tarde.", 502);
    return new Response(flujo.body.pipeThrough(registrar(reserva, question)), {
      headers: {
        ...privado,
        "Content-Type": "text/event-stream; charset=utf-8",
        "X-Conversacion": reserva.id,
        "X-Turno": reserva.turno,
        "X-Consultas-Disponibles": String(reserva.disponibles),
      },
    });
  } catch {
    return fallo("El servicio de consulta no responde. Vuelva a intentarlo.", 502);
  }
}

export async function POST(peticion: Request) {
  const destino = destinoConfigurado();
  if (!destino)
    return fallo("El chat está desconectado. Revise CHAT_API_URL con el administrador.", 503);
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa para enviar su consulta.", 403);
  try {
    const cuenta = await cuentaActual();
    if (!cuenta) return fallo("Inicie sesión para enviar su consulta.", 401);
    const entrada = await cuerpo(peticion, solicitud);
    if (!entrada) return fallo("Escriba una pregunta de hasta 4.000 caracteres.");
    const reserva = await reservar(cuenta.id, entrada.conversationId);
    if (reserva === "ajena")
      return fallo("No se ha encontrado esa conversación. Abra una consulta nueva.", 404);
    if (reserva === "cuota")
      return fallo("Ha alcanzado la cuota de hoy. Puede consultar de nuevo mañana.", 429);
    return reenviar(destino, reserva, entrada.question, peticion.signal);
  } catch {
    return fallo("No se ha podido validar su cuenta. Vuelva a intentarlo.", 503);
  }
}
