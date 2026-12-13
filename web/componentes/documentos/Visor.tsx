"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  Minus,
  Plus,
  TextSelect,
  X,
} from "lucide-react";
import { Escritorio } from "../Escritorio";
import { nombreVisible, peso, rutaDescarga, type Documento } from "@/lib/documentos/contrato";
import { rutaExpediente } from "@/lib/expedientes/contrato";
import type { Perfil } from "@/lib/mesa";
import { PaginaPdf } from "./PaginaPdf";
import { detectarCitas, nombreReferencia } from "@/lib/documentos/citas";
import { BuscarCita } from "./BuscarCita";

type Datos = { perfil: Perfil; expediente: string; ficha: Documento };
type Gestion = {
  numero: number;
  total: number;
  ir: (pagina: number) => void;
  escala: number;
  ampliar: (n: number) => void;
};
function Controles({ numero, total, ir, escala, ampliar }: Gestion) {
  return (
    <div className="entre control-pagina">
      <div className="linea">
        <button
          className="icono"
          aria-label="Página anterior"
          onClick={() => ir(numero - 1)}
          disabled={numero === 1}
        >
          <ChevronLeft size={17} />
        </button>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(new FormData(e.currentTarget).get("pagina"));
            if (Number.isInteger(n) && n > 0 && n <= total) ir(n);
          }}
        >
          <label>
            <span className="solo-lector">Ir a la página</span>
            <input
              key={numero}
              name="pagina"
              type="number"
              defaultValue={numero}
              min={1}
              max={total}
              required
              inputMode="numeric"
            />
          </label>{" "}
          de {total}
        </form>
        <button
          className="icono"
          aria-label="Página siguiente"
          onClick={() => ir(numero + 1)}
          disabled={numero === total}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="linea">
        <button
          className="icono"
          aria-label="Reducir página"
          onClick={() => ampliar(escala - 25)}
          disabled={escala <= 50}
        >
          <Minus size={16} />
        </button>
        <button
          className="accion"
          aria-label={escala + " % · Ajustar al ancho"}
          onClick={() => ampliar(100)}
        >
          {escala} %
        </button>
        <button
          className="icono"
          aria-label="Ampliar página"
          onClick={() => ampliar(escala + 25)}
          disabled={escala >= 250}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

function Extracto({
  ficha,
  seleccion,
  pagina,
  url,
}: {
  ficha: Documento;
  seleccion: string;
  pagina: number;
  url: string;
}) {
  return (
    <div className="extracto-pdf">
      <FileSearch size={26} aria-hidden="true" />
      <h3>{seleccion ? "Texto seleccionado" : "Localizar una norma"}</h3>
      <p className="ayuda">
        Página {pagina} de {ficha.paginas} · PDF · {peso(ficha.tamano)}
      </p>
      {seleccion ? (
        <blockquote className="texto-legal">
          {seleccion.slice(0, 600)}
          {seleccion.length > 600 ? "…" : ""}
        </blockquote>
      ) : (
        <p>
          Seleccione el artículo y el número de la ley en el documento. También puede usar el texto de la
          página completa.
        </p>
      )}
      <p className="ayuda">
        La búsqueda consulta la copia local del BOE. Solo utiliza la referencia normativa.
      </p>
      <a className="accion" download href={url}>
        <Download size={17} /> Descargar original
      </a>
    </div>
  );
}

function useSeleccion() {
  const pagina = useRef<HTMLDivElement>(null);
  const [seleccion, cambiar] = useState({ texto: "", version: 0 });
  function elegir(texto: string) {
    cambiar((actual) => (actual.texto === texto ? actual : { texto, version: actual.version + 1 }));
  }
  useEffect(() => {
    function actualizar() {
      const s = document.getSelection();
      if (
        !s ||
        s.isCollapsed ||
        !pagina.current?.contains(s.anchorNode) ||
        !pagina.current.contains(s.focusNode)
      )
        return;
      elegir(s.toString().trim());
    }
    document.addEventListener("selectionchange", actualizar);
    return () => document.removeEventListener("selectionchange", actualizar);
  }, []);
  return { pagina, seleccion, elegir };
}
export function Visor({ perfil, expediente, ficha }: Datos) {
  const url = rutaDescarga(expediente, ficha.id);
  const [numero, mostrar] = useState(1);
  const [escala, ampliar] = useState(100);
  const [modoTexto, alternar] = useState(false);
  const [texto, leer] = useState("");
  const { pagina, seleccion, elegir } = useSeleccion();
  function limpiar() {
    document.getSelection()?.removeAllRanges();
    elegir("");
  }
  function ir(n: number) {
    if (n === numero) return;
    alternar(false);
    limpiar();
    leer("");
    mostrar(n);
    pagina.current?.scrollTo(0, 0);
  }
  const citas = detectarCitas(seleccion.texto);
  const folios = <Extracto {...{ ficha, seleccion: seleccion.texto, pagina: numero, url }} />;
  return (
    <Escritorio
      perfil={perfil}
      activa={expediente}
      titulo="Documento"
      tituloPanel="Referencia"
      folios={folios}
    >
      <header className="titulo-documento">
        <Link href={rutaExpediente(expediente)} className="linea" prefetch={false}>
          <ArrowLeft size={15} /> Volver al expediente
        </Link>
        <h1>{nombreVisible(ficha)}</h1>
        <Controles
          {...{
            numero,
            total: ficha.paginas ?? 1,
            escala,
            ampliar: (n: number) => {
              alternar(false);
              ampliar(n);
            },
            ir,
          }}
        />
        <div className="linea modos-pdf">
          <button
            className="accion"
            disabled={!texto}
            onClick={() => {
              limpiar();
              alternar(!modoTexto);
            }}
          >
            <TextSelect size={16} />
            {modoTexto ? "Ver el PDF" : "Leer como texto"}
          </button>
          <button className="accion" disabled={!texto} onClick={() => elegir(texto)}>
            Seleccionar página
          </button>
        </div>
      </header>
      <div
        className="marco-pdf"
        ref={pagina}
        role="region"
        aria-label={"Página " + numero + " del documento"}
        tabIndex={0}
        onPointerDown={limpiar}
      >
        <PaginaPdf {...{ url, numero, escala, modoTexto, alLeer: leer }} />
      </div>
      <div className="buscar-en-pdf">
        {seleccion.texto ? (
          <div className="entre">
            <p className="ayuda">
              {citas.length === 1
                ? nombreReferencia(citas[0])
                : citas.length
                  ? citas.length + " referencias en la selección"
                  : "Fragmento seleccionado · " + seleccion.texto.length + " caracteres"}
            </p>
            <button className="icono" aria-label="Quitar selección" onClick={limpiar}>
              <X size={16} />
            </button>
          </div>
        ) : (
          <p className="ayuda">Seleccione un fragmento con el número y el año de la norma.</p>
        )}
        <BuscarCita key={seleccion.version} texto={seleccion.texto} url={url} />
      </div>
    </Escritorio>
  );
}
