"use client";

import { useRef, useState } from "react";
import { Copy, Quote } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";

export function PrepararCita({ cita, referencia }: { cita: string; referencia: string }) {
  const { referencia: dialogo, abrir } = useDialogo();
  const campo = useRef<HTMLTextAreaElement>(null);
  const [mensaje, anunciar] = useState("");
  const texto = "«" + cita + "»\n\n" + referencia;

  function seleccionar() {
    campo.current?.focus();
    campo.current?.select();
  }
  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      anunciar("Cita y referencia copiadas.");
    } catch {
      seleccionar();
      anunciar("El navegador no pudo copiar. Use la opción de copiar sobre el texto seleccionado.");
    }
  }
  return (
    <>
      <button
        className="accion preparar-cita"
        onClick={() => {
          anunciar("");
          abrir();
          seleccionar();
        }}
      >
        <Quote size={16} />
        Preparar cita
      </button>
      <Dialogo referencia={dialogo} titulo="Cita y referencia" clase="cita-lista">
        <textarea
          className="texto-legal"
          aria-label="Cita y referencia"
          ref={campo}
          value={texto}
          rows={10}
          readOnly
        />
        <p className="ayuda">Revise el contexto y la fecha antes de usar este fragmento.</p>
        <button className="boton primario" onClick={copiar}>
          <Copy size={17} /> Copiar con referencia
        </button>
        <p role="status">{mensaje}</p>
      </Dialogo>
    </>
  );
}
