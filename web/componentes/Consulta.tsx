"use client";
import { useState, useRef } from "react";
import { Marco } from "./Marco";
import { Inicio } from "./Inicio";

export function Consulta() {
  const [pregunta, cambiar] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  function escribir(texto: string) {
    cambiar(texto);
    editor.current?.focus();
  }
  return (
    <Marco nueva={() => escribir("")}>
      <div className="lectura">
        <Inicio elegir={escribir} />
      </div>
      <div className="compositor">
        <div className="campo-pregunta">
          <textarea
            aria-label="Consulta jurídica"
            placeholder="Escriba una pregunta sobre legislación estatal…"
            rows={3}
            value={pregunta}
            maxLength={4000}
            ref={editor}
            onChange={(e) => cambiar(e.target.value)}
          />
          <p className="ayuda">Borrador de consulta</p>
        </div>
      </div>
    </Marco>
  );
}
