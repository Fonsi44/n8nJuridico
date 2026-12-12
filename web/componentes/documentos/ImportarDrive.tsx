"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";

type Picker = {
  PickerBuilder: new () => Constructor;
  DocsView: new () => { setMimeTypes(m: string): unknown };
  Action: { PICKED: string };
};
type Constructor = {
  addView(v: unknown): Constructor;
  setOAuthToken(t: string): Constructor;
  setDeveloperKey(k: string): Constructor;
  setAppId(a: string): Constructor;
  setCallback(f: (d: { action: string; docs?: { id: string }[] }) => void): Constructor;
  build(): { setVisible(v: boolean): void };
};
type Gapi = { load(n: string, o: { callback: () => void }): void };
declare global {
  interface Window {
    gapi?: Gapi;
    google?: { picker?: Picker };
  }
}

const token = z.object({ accessToken: z.string(), clavePicker: z.string().nullable(), appId: z.string().nullable() });
const TIPOS = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
].join(",");

function cargarGapi() {
  return new Promise<void>((resolver, rechazar) => {
    if (window.google?.picker) return resolver();
    const cargarPicker = () => window.gapi?.load("picker", { callback: () => resolver() });
    if (window.gapi) return cargarPicker();
    const s = document.createElement("script");
    s.src = "https://apis.google.com/js/api.js";
    s.onload = cargarPicker;
    s.onerror = () => rechazar(new Error("No se pudo cargar el selector de Google."));
    document.head.appendChild(s);
  });
}

async function mensajeDe(r: Response) {
  const d = z.object({ message: z.string() }).safeParse(await r.json().catch(() => null));
  return d.success ? d.data.message : "No se pudo completar la acción.";
}

export function ImportarDrive({ expediente }: { expediente: Carpeta }) {
  const router = useRouter();
  const [autorizado, autorizar] = useState(false);
  const [aviso, avisar] = useState("");
  const [pendiente, esperar] = useState(false);

  async function importar(archivo: string) {
    const r = await fetch("/api/expedientes/" + expediente.id + "/importar/google-drive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        archivo,
        titulo: null,
        compartidoEsperado: expediente.compartido,
        accesoEsperado: expediente.acceso,
        usoAutorizado: true,
      }),
    });
    avisar(r.ok ? "Documento importado de Google Drive." : await mensajeDe(r));
    if (r.ok) router.refresh();
  }

  async function elegir() {
    esperar(true);
    avisar("");
    try {
      const respuesta = await fetch("/api/integraciones/google/drive/token", { method: "POST" });
      if (respuesta.status === 409) return await conectar();
      if (!respuesta.ok) return avisar(await mensajeDe(respuesta));
      const t = token.parse(await respuesta.json());
      await cargarGapi();
      const g = window.google?.picker;
      if (!g || !t.clavePicker || !t.appId) return avisar("El selector de Google no está configurado.");
      const vista = new g.DocsView();
      vista.setMimeTypes(TIPOS);
      new g.PickerBuilder()
        .addView(vista)
        .setOAuthToken(t.accessToken)
        .setDeveloperKey(t.clavePicker)
        .setAppId(t.appId)
        .setCallback((d) => {
          const id = d.action === g.Action.PICKED ? d.docs?.[0]?.id : undefined;
          if (id) void importar(id);
        })
        .build()
        .setVisible(true);
    } catch {
      avisar("No se pudo abrir Google Drive. Inténtelo de nuevo.");
    } finally {
      esperar(false);
    }
  }

  async function conectar() {
    const r = await fetch("/api/integraciones/google/drive", { method: "POST" });
    const d = z.object({ url: z.string().url() }).safeParse(await r.json().catch(() => null));
    if (d.success) window.location.assign(d.data.url);
    else avisar("No se pudo iniciar la conexión con Google Drive.");
  }

  return (
    <div className="importar-drive">
      <label className="ayuda">
        <input type="checkbox" checked={autorizado} onChange={(e) => autorizar(e.currentTarget.checked)} /> Tengo
        autorización para usar el documento que elija.
      </label>
      <button type="button" className="accion" disabled={pendiente || !autorizado} onClick={() => void elegir()}>
        {pendiente ? "Abriendo Google Drive…" : "Importar de Google Drive"}
      </button>
      {aviso && (
        <p className="ayuda" role="status">
          {aviso}
        </p>
      )}
    </div>
  );
}
