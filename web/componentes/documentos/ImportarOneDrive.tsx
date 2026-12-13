"use client";
import { z } from "zod";
import { leerElegidoOneDrive, respuestaAComando } from "@/lib/integraciones/onedrive";

const BASE = "https://onedrive.live.com";
const inicial = z.object({ type: z.literal("initialize"), channelId: z.string() });
const orden = z.object({
  type: z.literal("command"),
  id: z.union([z.string(), z.number()]),
  data: z.looseObject({ command: z.string() }),
});
const acceso = z.object({ accessToken: z.string().min(1) });
type Eleccion = { disco: string; elemento: string };

async function pedirToken(signal: AbortSignal = AbortSignal.timeout(20000)) {
  const r = await fetch("/api/integraciones/microsoft/onedrive/token", { method: "POST", signal });
  if (r.status === 409) return null;
  if (!r.ok) throw Error();
  return acceso.parse(await r.json()).accessToken;
}

function presentar(ventana: Window, canal: string, token: string) {
  const opciones = {
    sdk: "8.0",
    entry: { oneDrive: { files: {} } },
    authentication: {},
    messaging: { origin: location.origin, channelId: canal },
    selection: { mode: "single" },
    typesAndSources: {
      mode: "files",
      filters: [".pdf", ".docx", ".png", ".jpg", ".jpeg"],
      locations: { oneDrive: {} },
      pivots: { oneDrive: true, recent: false, shared: false },
    },
    commands: { upload: { enabled: false }, createFolder: { enabled: false } },
  };
  const formulario = ventana.document.createElement("form");
  formulario.method = "POST";
  formulario.action =
    BASE +
    "/picker?" +
    new URLSearchParams({ filePicker: JSON.stringify(opciones), locale: "es-es" }).toString();
  const campo = ventana.document.createElement("input");
  campo.type = "hidden";
  campo.name = "access_token";
  campo.value = token;
  formulario.appendChild(campo);
  ventana.document.body.appendChild(formulario);
  formulario.submit();
}

function seleccionar(ventana: Window, token: string) {
  const canal = crypto.randomUUID();
  return new Promise<Eleccion | null>((resolver, rechazar) => {
    let puerto: MessagePort | undefined;
    let terminado = false;
    const cerrar = () => fin(null);
    const reloj = window.setInterval(() => {
      if (ventana.closed) cerrar();
    }, 500);
    const limite = window.setTimeout(() => fin(null, true), 300_000);
    function fin(datos: Eleccion | null, error = false) {
      if (terminado) return;
      terminado = true;
      clearInterval(reloj);
      clearTimeout(limite);
      window.removeEventListener("message", alMensaje);
      window.removeEventListener("pagehide", cerrar);
      puerto?.close();
      ventana.close();
      if (error) rechazar(Error());
      else resolver(datos);
    }
    async function atender(datos: unknown, canalActivo: MessagePort) {
      const o = orden.safeParse(datos);
      if (!o.success || puerto !== canalActivo || terminado) return;
      const { id, data } = o.data;
      puerto.postMessage({ type: "acknowledge", id });
      if (data.command === "close") return cerrar();
      const t = data.command === "authenticate" ? await pedirToken().catch(() => null) : null;
      if (terminado || puerto !== canalActivo) return;
      if (data.command === "pick") {
        return admitir(data, id, puerto);
      }
      const respuesta = respuestaAComando(data.command, t);
      if (respuesta) puerto.postMessage({ type: "result", id, data: respuesta });
    }
    function admitir(data: unknown, id: string | number, p: MessagePort) {
      const elegido = leerElegidoOneDrive(data);
      p.postMessage({ type: "result", id, data: respuestaAComando("pick", null, !!elegido) });
      if (!elegido) return;
      fin({ disco: elegido.driveId, elemento: elegido.itemId });
    }
    function alMensaje(e: MessageEvent) {
      if (e.source !== ventana || e.origin !== BASE || !e.ports[0] || terminado) return;
      const m = inicial.safeParse(e.data);
      if (!m.success || m.data.channelId !== canal) return;
      puerto?.close();
      puerto = e.ports[0];
      const activo = puerto;
      puerto.onmessage = (p) => void atender(p.data, activo).catch(() => fin(null, true));
      puerto.postMessage({ type: "activate" });
    }
    window.addEventListener("message", alMensaje);
    window.addEventListener("pagehide", cerrar);
    try {
      presentar(ventana, canal, token);
    } catch {
      fin(null, true);
    }
  });
}

export async function elegirOneDrive(signal: AbortSignal, mostrar: () => boolean) {
  // La ventana nace durante la pulsación para no depender de cuánto tarde la renovación.
  const ventana = window.open("", "_blank", "popup,width=840,height=660");
  if (!ventana) throw Error("ventana");
  try {
    const token = await pedirToken(signal);
    signal.throwIfAborted();
    if (!token) return "conectar" as const;
    if (ventana.closed || !mostrar()) return null;
    return await seleccionar(ventana, token);
  } finally {
    ventana.close();
  }
}
