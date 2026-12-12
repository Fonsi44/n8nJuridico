"use client";

import { useEffect, useState } from "react";
import { z } from "zod";

const disponibles = z.record(z.string(), z.object({ id: z.string(), name: z.string() }));
const salida = z.object({ url: z.string().url() });
const etiquetas: Record<string, string> = { google: "Google", "microsoft-entra-id": "Microsoft" };

async function empezar(id: string) {
  const csrf = z.object({ csrfToken: z.string() }).parse(await (await fetch("/api/auth/csrf")).json());
  const respuesta = await fetch("/api/auth/signin/" + id, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Auth-Return-Redirect": "1" },
    body: new URLSearchParams({ csrfToken: csrf.csrfToken, callbackUrl: "/mesa" }),
  });
  return salida.parse(await respuesta.json()).url;
}

export function AccesoExterno() {
  const [lista, cargar] = useState<string[]>([]);
  const [error, avisar] = useState("");
  useEffect(() => {
    void fetch("/api/auth/providers")
      .then((r) => (r.ok ? r.json() : {}))
      .then((datos) => cargar(Object.keys(disponibles.parse(datos))))
      .catch(() => cargar([]));
  }, []);
  if (lista.length === 0) return null;
  async function entrar(id: string) {
    avisar("");
    try {
      window.location.assign(await empezar(id));
    } catch {
      avisar("No se pudo abrir el acceso externo. Inténtelo de nuevo.");
    }
  }
  return (
    <div className="cuenta-externo">
      <p className="ayuda">O continúe con su cuenta de otro servicio. Solo se piden su nombre y su correo.</p>
      {lista.map((id) => (
        <button key={id} type="button" className="accion" onClick={() => void entrar(id)}>
          Continuar con {etiquetas[id] ?? id}
        </button>
      ))}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
