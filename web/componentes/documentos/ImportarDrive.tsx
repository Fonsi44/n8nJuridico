"use client";
import { z } from "zod";

type Picker = {
  PickerBuilder: new () => Constructor;
  DocsView: new () => { setMimeTypes(m: string): unknown };
  Action: { PICKED: string; CANCEL: string };
};
type Constructor = {
  addView(v: unknown): Constructor;
  setOAuthToken(t: string): Constructor;
  setDeveloperKey(k: string): Constructor;
  setAppId(a: string): Constructor;
  setCallback(f: (d: { action: string; docs?: { id: string }[] }) => void): Constructor;
  build(): { setVisible(v: boolean): void; dispose(): void };
};
type Gapi = {
  load(
    n: string,
    o: { callback: () => void; onerror: () => void; timeout: number; ontimeout: () => void },
  ): void;
};
declare global {
  interface Window {
    gapi?: Gapi;
    google?: { picker?: Picker };
  }
}

const token = z.object({
  accessToken: z.string(),
  clavePicker: z.string().nullable(),
  appId: z.string().nullable(),
});
const TIPOS = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
].join(",");

async function cargarGapi(signal: AbortSignal) {
  signal.throwIfAborted();
  if (window.google?.picker) return;
  const oyentes = new AbortController();
  const duranteCarga = { once: true, signal: oyentes.signal };
  try {
    await new Promise<void>((resolver, rechazar) => {
      signal.addEventListener("abort", () => rechazar(signal.reason), duranteCarga);
      const fallo = () => rechazar(new Error("No se pudo cargar el selector de Google."));
      function cargarPicker() {
        if (!window.gapi) return fallo();
        window.gapi.load("picker", {
          callback: () => resolver(),
          onerror: fallo,
          timeout: 15000,
          ontimeout: fallo,
        });
      }
      if (window.gapi) return cargarPicker();
      const s = document.createElement("script");
      s.src = "https://apis.google.com/js/api.js";
      s.addEventListener("load", cargarPicker, duranteCarga);
      s.addEventListener("error", fallo, duranteCarga);
      signal.addEventListener("abort", () => s.remove(), duranteCarga);
      document.head.appendChild(s);
    });
  } finally {
    oyentes.abort();
  }
}

export async function elegirDrive(signal: AbortSignal, presentar: () => boolean) {
  const respuesta = await fetch("/api/integraciones/google/drive/token", { method: "POST", signal });
  if (respuesta.status === 409) return "conectar" as const;
  if (!respuesta.ok) throw Error();
  const t = token.parse(await respuesta.json());
  if (!t.clavePicker || !t.appId) throw Error();
  await cargarGapi(signal);
  signal.throwIfAborted();
  const g = window.google?.picker;
  if (!g) throw Error();
  if (!presentar()) return null;
  const vista = new g.DocsView();
  vista.setMimeTypes(TIPOS);
  const selector = new g.PickerBuilder()
    .addView(vista)
    .setOAuthToken(t.accessToken)
    .setDeveloperKey(t.clavePicker)
    .setAppId(t.appId);
  return new Promise<{ archivo: string } | null>((resolver, rechazar) => {
    const cerrar = () => {
      clearTimeout(limite);
      picker.dispose();
    };
    const limite = window.setTimeout(() => {
      cerrar();
      rechazar(Error());
    }, 300_000);
    const picker = selector
      .setCallback((d) => {
        if (d.action !== g.Action.PICKED && d.action !== g.Action.CANCEL) return;
        cerrar();
        if (d.action === g.Action.CANCEL) return resolver(null);
        const id = d.docs?.length === 1 ? d.docs[0].id : null;
        if (id) resolver({ archivo: id });
        else rechazar(Error());
      })
      .build();
    picker.setVisible(true);
  });
}
