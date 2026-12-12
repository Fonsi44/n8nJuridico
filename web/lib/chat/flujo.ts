import { evento, type Final, type Progreso } from "./contrato";

export class ErrorConsulta extends Error {}
type Informar = (paso: Progreso) => void;

// Encuadre de app/lib/sse-client.ts, validado también al leer el flujo en el servidor.
function interpretar(marco: string, informar?: Informar) {
  const lineas = marco.split(/\r?\n/);
  const nombre = lineas
    .find((l) => l.startsWith("event:"))
    ?.slice(6)
    .trim();
  const datos = lineas.filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart());
  if (!datos.length) return;
  const e = evento.parse({ event: nombre, data: JSON.parse(datos.join("\n")) });
  if (e.event === "error") throw new ErrorConsulta(e.data.message);
  if (e.event === "final") return e.data;
  informar?.(e.data);
}
export function decodificar(informar?: Informar) {
  let pendiente = "";
  const utf8 = new TextDecoder("utf-8", { fatal: true });
  return (trozo: Uint8Array) => {
    const marcos = (pendiente + utf8.decode(trozo, { stream: true })).split(/\r?\n\r?\n/);
    pendiente = marcos.pop() ?? "";
    if (pendiente.length > 16 * 1024 * 1024) throw Error("Evento demasiado grande");
    for (const marco of marcos) {
      const resultado = interpretar(marco, informar);
      if (resultado) return resultado;
    }
  };
}
export async function recibir(flujo: ReadableStream<Uint8Array>, informar?: Informar): Promise<Final> {
  const lector = flujo.getReader();
  const leer = decodificar(informar);
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done)
        throw new ErrorConsulta("La conexión se interrumpió. Puede volver a enviar la pregunta.");
      const datos = leer(value);
      if (datos) return datos;
    }
  } finally {
    void lector.cancel().catch(() => undefined);
    lector.releaseLock();
  }
}
