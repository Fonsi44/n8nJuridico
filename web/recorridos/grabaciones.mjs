import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { setTimeout as pausa } from "node:timers/promises";
import { z } from "zod";
import { puertosPrueba } from "../lib/puertos.ts";

const entrada = z.strictObject({
  question: z.string().min(1).max(4000),
  conversationId: z.uuid().optional(),
});
function escoger(pregunta) {
  if (/Honduras/i.test(pregunta)) return "chat-abstencion.sse";
  if (/desistimiento/i.test(pregunta)) return "chat-abstencion-auditoria.sse";
  return "chat-respuesta.sse";
}

const servidor = createServer(async (req, res) => {
  if (req.url === "/estado") {
    res.end("grabaciones");
    return;
  }
  if (req.method !== "POST" || req.url !== "/api/chat") {
    res.writeHead(404).end();
    return;
  }
  try {
    let cuerpo = "";
    req.setEncoding("utf8");
    for await (const trozo of req) cuerpo += trozo;
    const { question } = entrada.parse(JSON.parse(cuerpo));
    const sse = readFileSync(new URL("../fixtures/" + escoger(question), import.meta.url));
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store",
    });
    const corte = sse.indexOf("event: final");
    res.write(sse.subarray(0, corte));
    await pausa(450);
    res.end(sse.subarray(corte));
  } catch {
    res.writeHead(400).end();
  }
});
servidor.listen(puertosPrueba(process.env.WEB_CARRIL).grabaciones, "127.0.0.1");
