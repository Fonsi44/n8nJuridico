"use client";
import { useState, useRef } from "react";
import { Link2 } from "lucide-react";
import { rutaNorma, rutaRedaccion, type Redaccion } from "../../lib/boe/articulo";

export function Enlace({ id, bloque, edicion }: { id: string; bloque: string; edicion?: Redaccion }) {
  const [aviso, informar] = useState("");
  const campo = useRef<HTMLInputElement>(null);
  async function copiar() {
    const enlace = new URL(
      edicion ? rutaRedaccion(id, bloque, edicion) : rutaNorma(id, bloque),
      location.origin,
    ).href;
    if (campo.current) campo.current.hidden = true;
    try {
      await navigator.clipboard.writeText(enlace);
      informar(
        edicion
          ? "Enlace copiado. Abre el artículo en la redacción enlazada."
          : "Enlace copiado. Abre el artículo en la última redacción de la copia.",
      );
    } catch {
      informar("El navegador no pudo copiar. Copie el enlace seleccionado.");
      const input = campo.current;
      if (!input) return;
      input.value = enlace;
      input.hidden = false;
      input.focus();
      input.select();
    }
  }
  return (
    <div className="enlace-articulo">
      <button className="accion" onClick={copiar}>
        <Link2 size={17} aria-hidden="true" />
        Copiar enlace al artículo
      </button>
      <p role="status" className="ayuda">
        {aviso}
      </p>
      <input ref={campo} aria-label="Enlace al artículo" readOnly hidden />
    </div>
  );
}
