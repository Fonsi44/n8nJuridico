"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { z } from "zod";
import { catalogo, identificadores, type Identificador } from "@/lib/cuenta/catalogo";
import { fragmentoAcceso, idMicrosoft, localMicrosoft } from "@/lib/cuenta/retorno";

const salida = z.object({ url: z.url() });
const etiquetas = { google: "Google", [idMicrosoft]: "Microsoft" };
const portales = {
  google: "https://accounts.google.com",
  [idMicrosoft]: "https://login.microsoftonline.com",
};
type Opcion = { id: Identificador; cambiar: boolean };

async function empezar(id: Identificador, cierre: AbortSignal) {
  const signal = AbortSignal.any([cierre, AbortSignal.timeout(15000)]);
  const csrf = z
    .object({ csrfToken: z.string() })
    .parse(await (await fetch("/api/auth/csrf", { signal })).json());
  const respuesta = await fetch("/api/auth/signin/" + id, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Auth-Return-Redirect": "1" },
    body: new URLSearchParams({ csrfToken: csrf.csrfToken, callbackUrl: "/mesa" }),
    signal,
  });
  if (!respuesta.ok) throw Error();
  const { url } = salida.parse(await respuesta.json());
  if (new URL(url).origin !== portales[id]) throw Error();
  return url;
}

function MicrosoftLocal() {
  return (
    <div className="entrar-localhost">
      <a
        className="boton"
        href={localMicrosoft + "/mesa" + fragmentoAcceso}
        rel="noopener noreferrer"
        target="_blank"
      >
        Usar Microsoft en localhost <ArrowUpRight size={17} />
      </a>
      <p className="ayuda">En la nueva pestaña, elija «Continuar con Microsoft».</p>
    </div>
  );
}

export function AccesoExterno({ version }: { version: number }) {
  const [lista, cargar] = useState<Opcion[]>([]);
  useEffect(() => {
    const controlador = new AbortController();
    void fetch("/api/auth/providers", { signal: controlador.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((datos) => {
        const servicios = catalogo.parse(datos);
        const opciones = identificadores.options.filter((id) => servicios[id]?.id === id);
        cargar(
          opciones.map((id) => ({
            id,
            cambiar: id === idMicrosoft && window.location.origin !== localMicrosoft,
          })),
        );
      })
      .catch(() => {
        if (!controlador.signal.aborted) cargar([]);
      });
    return () => controlador.abort();
  }, []);
  return lista.length ? <Opciones key={version} lista={lista} /> : null;
}

// La lista se comparte entre aperturas, pero cada diálogo tiene su propio
// intento. Cerrar cancela la espera y descarta los errores de esa apertura.
function Opciones({ lista }: { lista: Opcion[] }) {
  const [error, avisar] = useState("");
  const [pendiente, esperar] = useState<Identificador>();
  const curso = useRef<AbortController | null>(null);
  useEffect(() => () => curso.current?.abort(), []);
  async function entrar(id: Identificador, boton: HTMLButtonElement) {
    if (curso.current) return;
    const c = new AbortController();
    curso.current = c;
    const abierto = () => !c.signal.aborted && boton.isConnected && boton.closest("dialog")?.open;
    avisar("");
    esperar(id);
    try {
      const url = await empezar(id, c.signal);
      if (abierto()) window.location.assign(url);
    } catch {
      if (abierto()) avisar("No se pudo abrir el acceso externo. Inténtelo de nuevo.");
    } finally {
      curso.current = null;
      esperar(undefined);
    }
  }
  return (
    <div className="cuenta-externo">
      <p className="ayuda">
        Al entrar solo se pide su identidad básica. Los servicios se autorizan por separado.
      </p>
      {lista.map(({ id, cambiar }) =>
        cambiar ? (
          <MicrosoftLocal key={id} />
        ) : (
          <button
            key={id}
            type="button"
            className="boton"
            disabled={!!pendiente}
            onClick={(event) => void entrar(id, event.currentTarget)}
          >
            {pendiente === id ? "Abriendo " : "Continuar con "}
            {etiquetas[id]}
          </button>
        ),
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
    </div>
  );
}
