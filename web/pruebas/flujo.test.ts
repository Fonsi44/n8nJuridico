import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { recibir } from "../lib/chat/flujo";
import { solicitud } from "../lib/chat/contrato";

function grabacion(nombre: string, truncar = false) {
  const contenido = readFileSync("fixtures/" + nombre + ".sse");
  const final = truncar ? contenido.indexOf("event: final") : contenido.byteLength;
  let i = 0;
  return new ReadableStream<Uint8Array>({
    pull(c) {
      if (i >= final) {
        c.close();
        return;
      }
      c.enqueue(contenido.subarray(i, Math.min(i + 23, final)));
      i += 23;
    },
  });
}

test("los cortes de red y caracteres multibyte conservan frases, fechas y avisos", async () => {
  const estados: string[] = [];
  const datos = await recibir(grabacion("chat-respuesta"), (p) => estados.push(p.type));
  expect(estados[0]).toBe("planning");
  expect(estados.at(-1)).toBe("auditing");
  expect(datos.notices.at(-1)).toContain("20261113T084105Z");
  if (datos.kind !== "answer") throw Error("Falta la respuesta");
  expect(datos.audit.sentences).toHaveLength(4);
  expect(datos.evidence[0].version.text).toContain("Artículo 9. Plazo mínimo.");
  expect(datos.evidence[0].refDate).toBe("2026-12-12");
});

test.each([
  ["chat-abstencion", "sin_evidencia"],
  ["chat-abstencion-auditoria", "auditoria"],
])("conserva el motivo, las búsquedas y las candidatas de %s", async (fichero, motivo) => {
  const datos = await recibir(grabacion(fichero));
  if (datos.kind !== "abstention") throw Error("Falta la abstención");
  expect(datos.reason).toBe(motivo);
  expect(datos.candidates).toHaveLength(1);
  expect(datos.tried.length).toBeGreaterThan(1);
});

test("si se corta antes del final no se acredita la respuesta", async () => {
  await expect(recibir(grabacion("chat-respuesta", true))).rejects.toThrow(/interrump/);
});

test("el compositor solo admite una pregunta y el identificador de conversación", () => {
  for (const p of [
    { question: "  " },
    { question: "a".repeat(4001) },
    { question: "hola", conversationId: "no" },
    { question: "hola", rol: "dueno" },
  ]) {
    expect(solicitud.safeParse(p).success).toBe(false);
  }
  expect(solicitud.parse({ question: " a " })).toEqual({ question: "a" });
});

test("si no hay URL el proxy comunica la desconexión y evita la consulta", async () => {
  const { POST } = await import("../app/api/chat/route");
  const r = await POST(new Request("http://localhost:3100/api/chat", { method: "POST" }));
  expect(r.status).toBe(503);
  expect(await r.text()).toContain("CHAT_API_URL");
  expect(r.headers.get("cache-control")).toBe("private, no-store");
});
