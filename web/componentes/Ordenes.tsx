"use client";
import { Command, Search, ArrowRight } from "lucide-react";
import { useState, useEffect, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Dialogo } from "./Dialogo";

export type Orden = { nombre: string; ejecutar: () => void };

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
  const opciones = todas.filter((o) => o.nombre.toLowerCase().includes(buscar.trim().toLowerCase()));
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
        <label className="filtro">
          <Search size={18} />
          <input
            aria-label="Buscar una orden"
            placeholder="Buscar una orden"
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
      </Dialogo>
    </>
  );
}
