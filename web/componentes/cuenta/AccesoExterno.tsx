"use client";

import { MarcaProveedor } from "../integraciones/MarcaProveedor";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { z } from "zod";
import { catalogo, identificadores, type Identificador } from "@/lib/cuenta/catalogo";
import { fragmentoAcceso, idMicrosoft, localMicrosoft } from "@/lib/cuenta/retorno";

const salida = z.object({ url: z.url() });
const marcas = {
  google: { icono: "google", accion: "Continuar con Google", nombre: "Google" },
  [idMicrosoft]: {
    icono: "microsoft",
    accion: "Iniciar sesión con Microsoft",
    nombre: "Microsoft",
  },
} as const;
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

function EtiquetaAcceso({ id, abriendo = false }: { id: Identificador; abriendo?: boolean }) {
  const marca = marcas[id];
  return (
    <>
      <MarcaProveedor marca={marca.icono} />
      <span>{abriendo ? "Abriendo " + marca.nombre : marca.accion}</span>
    </>
  );
}

function MicrosoftLocal() {
  const ayuda = useId();
  return (
    <div className="entrar-localhost">
      <a
        className="acceso-proveedor acceso-microsoft"
        aria-describedby={ayuda}
        href={localMicrosoft + "/mesa" + fragmentoAcceso}
        rel="noopener noreferrer"
        target="_blank"
      >
        <EtiquetaAcceso id={idMicrosoft} />
      </a>
      <p className="ayuda" id={ayuda}>
        <ArrowUpRight size={15} aria-hidden="true" />
        <span>Se abrirá otra pestaña en localhost. Allí, vuelva a elegir Microsoft.</span>
      </p>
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
            className={"acceso-proveedor acceso-" + marcas[id].icono}
            aria-busy={pendiente === id}
            disabled={!!pendiente}
            onClick={(event) => void entrar(id, event.currentTarget)}
          >
            <EtiquetaAcceso id={id} abriendo={pendiente === id} />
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
