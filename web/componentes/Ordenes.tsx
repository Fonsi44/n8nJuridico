"use client";
import { Command, Search, ArrowRight } from "lucide-react";
import { useState, useEffect, type KeyboardEvent as Tecla, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { simplificar } from "../lib/boe/articulo";
import { Dialogo } from "./Dialogo";

export type Orden = { nombre: string; ejecutar: () => void };

function recorrer(e: Tecla<HTMLDivElement>) {
  if (e.nativeEvent.isComposing) return;
  const sentido = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
  if (!sentido) return;
  const destinos = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("input, .lista button"));
  const indice = destinos.indexOf(e.target as HTMLElement);
  if (indice < 0) return;
  e.preventDefault();
  destinos[(indice + sentido + destinos.length) % destinos.length]?.focus();
}
export function Ordenes({
  lista,
  referencia,
}: {
  lista: Orden[];
  referencia: RefObject<HTMLDialogElement | null>;
}) {
  const [buscar, cambiar] = useState("");
  const router = useRouter();
  const todas = [...lista, { nombre: "Cómo verificamos", ejecutar: () => router.push("/metodo") }];
  const clave = simplificar(buscar);
  const opciones = todas.filter((o) => simplificar(o.nombre).includes(clave));
  function abrir() {
    referencia.current?.showModal();
    referencia.current?.querySelector("input")?.focus();
  }
  useEffect(() => {
    function atajo(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.querySelector("dialog[open]")) return;
        referencia.current?.showModal();
        referencia.current?.querySelector("input")?.focus();
      }
    }
    window.addEventListener("keydown", atajo);
    return () => window.removeEventListener("keydown", atajo);
  }, [referencia]);
  function elegir(orden: Orden) {
    referencia.current?.close();
    orden.ejecutar();
  }
  return (
    <>
      <button
        className="accion boton-ordenes"
        onClick={abrir}
        aria-label="Órdenes Ctrl K"
        aria-keyshortcuts="Control+k Meta+k"
      >
        <Command size={17} aria-hidden="true" />
        <span>Órdenes </span>
        <kbd>Ctrl K</kbd>
      </button>
      <Dialogo titulo="Órdenes" referencia={referencia} alCerrar={() => cambiar("")}>
        <div className="paleta" onKeyDown={recorrer}>
          <label className="filtro">
            <Search size={18} />
            <input
              aria-label="Buscar una orden"
              placeholder="Buscar una orden…"
              autoComplete="off"
              value={buscar}
              onChange={(e) => cambiar(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing && buscar.trim() && opciones[0])
                  elegir(opciones[0]);
              }}
            />
          </label>
          <div className="lista">
            {opciones.map((o) => (
              <button key={o.nombre} className="entre" onClick={() => elegir(o)}>
                {o.nombre}
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
          {!opciones.length && <p role="status">No hay órdenes con ese nombre. Pruebe otra palabra.</p>}
          <div className="linea teclas-paleta ayuda" aria-hidden="true">
            <kbd>↑</kbd>
            <kbd>↓</kbd> Recorrer <kbd>Intro</kbd> Elegir <kbd>Esc</kbd> Cerrar
          </div>
        </div>
      </Dialogo>
    </>
  );
}
