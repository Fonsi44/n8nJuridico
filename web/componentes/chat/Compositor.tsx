import { useEffect, useRef, type RefObject } from "react";
import { ArrowUp, OctagonX, BookOpen } from "lucide-react";

type Propiedades = {
  atajo: boolean;
  editor: RefObject<HTMLTextAreaElement | null>;
  pregunta: string;
  cambiar: (texto: string) => void;
  enviar: () => void;
  pendiente: boolean;
  cancelar: () => void;
  error: string;
};
function editable(destino: EventTarget | null) {
  return (
    destino instanceof HTMLElement &&
    (destino.isContentEditable || destino.matches("input,textarea,select"))
  );
}
function useAtajo(editor: Propiedades["editor"], activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    function enfocar(e: KeyboardEvent) {
      if (
        e.key !== "/" ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        editable(e.target) ||
        document.querySelector("dialog[open]")
      )
        return;
      e.preventDefault();
      editor.current?.focus();
    }
    window.addEventListener("keydown", enfocar);
    return () => window.removeEventListener("keydown", enfocar);
  }, [editor, activo]);
}

export function Compositor({
  atajo,
  editor,
  pregunta,
  cambiar,
  enviar,
  pendiente,
  cancelar,
  error,
}: Propiedades) {
  useAtajo(editor, atajo);
  const formulario = useRef<HTMLFormElement>(null);
  return (
    <form
      className="compositor"
      ref={formulario}
      onSubmit={(e) => {
        e.preventDefault();
        enviar();
      }}
    >
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="campo-pregunta">
        <textarea
          aria-label="Consulta jurídica"
          placeholder="Escriba su pregunta sobre legislación estatal…"
          rows={2}
          ref={editor}
          maxLength={4000}
          value={pregunta}
          readOnly={pendiente}
          onChange={(e) => cambiar(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              formulario.current?.requestSubmit();
            }
          }}
        />
        <div className="entre">
          <span className="ayuda linea ambito">
            <BookOpen size={16} aria-hidden="true" />
            {pregunta.length > 3600 ? pregunta.length + " / 4.000" : "Legislación estatal · BOE"}
          </span>
          <span className="ayuda salto">Mayús + Intro para otra línea</span>
          {pendiente ? (
            <button type="button" className="boton" onClick={cancelar}>
              <OctagonX size={16} />
              Detener
            </button>
          ) : (
            <button
              type="submit"
              className="boton primario"
              aria-label="Enviar consulta"
              disabled={!pregunta.trim()}
            >
              Enviar
              <ArrowUp size={18} />
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
