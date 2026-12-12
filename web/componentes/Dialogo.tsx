"use client";
import { useId, useRef, type ReactNode, type RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "./ui/button";

type Propiedades = {
  titulo: string;
  referencia: RefObject<HTMLDialogElement | null>;
  children: ReactNode;
  clase?: string;
  alCerrar?: () => void;
};

export function Dialogo({ titulo, referencia, children, clase = "", alCerrar }: Propiedades) {
  const id = useId();
  return (
    <dialog
      aria-labelledby={id}
      ref={referencia}
      className={clase}
      onClose={alCerrar}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) referencia.current?.close();
      }}
    >
      <div className="cuerpo-dialogo">
        <header className="entre">
          <h2 id={id}>{titulo}</h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Cerrar"
            onClick={() => referencia.current?.close()}
          >
            <X size={20} />
          </Button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function useDialogo() {
  const referencia = useRef<HTMLDialogElement>(null);
  return {
    referencia,
    abrir: () => referencia.current?.showModal(),
    cerrar: () => referencia.current?.close(),
  };
}
