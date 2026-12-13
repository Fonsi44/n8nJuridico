import { Fragment, useState, useRef, useEffect, type RefObject } from "react";
import { Pencil, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import type { Entorno } from "./Panel";
import { nombreDocumento } from "../../lib/motor/revision";
import type { DatosRevision } from "./Revision";
import type { Mencion, PaginaRevision, TipoMencion } from "../../contratos/motor";
import { tipoMencion } from "../../contratos/motor";

const tipos: Record<TipoMencion, string> = {
  persona: "Persona",
  entidad: "Entidad",
  dni_nie: "DNI o NIE",
  cif: "CIF",
  iban: "Cuenta bancaria",
  nss: "Seguridad Social",
  telefono: "Teléfono",
  correo: "Correo",
  domicilio: "Dirección",
  matricula: "Matrícula",
  catastro: "Catastro",
  otro: "Otro dato",
};
type Tramo = { inicio: number; fin: number };
type Hoja = { p: PaginaRevision; decidir: Entorno["decidir"] };
const fragmento = (p: PaginaRevision, t: Tramo) => p.texto.slice(t.inicio, t.fin);
function seleccionValida(caja: HTMLElement) {
  const s = document.getSelection();
  if (!s?.rangeCount || s.isCollapsed) return;
  const r = s.getRangeAt(0);
  if (!caja.contains(r.commonAncestorContainer)) return;
  const anterior = r.cloneRange();
  anterior.selectNodeContents(caja);
  anterior.setEnd(r.startContainer, r.startOffset);
  const inicio = anterior.toString().length;
  return { inicio, fin: inicio + r.toString().length };
}
function Resaltado({ p, caja }: { p: PaginaRevision; caja: RefObject<HTMLDivElement | null> }) {
  const menciones = [...p.menciones].sort((a, b) => a.inicio - b.inicio);
  return (
    <div
      ref={caja}
      className="texto-legal hoja-revision"
      role="region"
      aria-label="Texto de la página"
      tabIndex={0}
    >
      {menciones.map((m, i) => (
        <Fragment key={m.mencion_id}>
          {p.texto.slice(menciones[i - 1]?.fin ?? 0, m.inicio)}
          <mark data-tipo={m.tipo} title={tipos[m.tipo]}>
            {fragmento(p, m)}
          </mark>
        </Fragment>
      ))}
      {p.texto.slice(menciones.at(-1)?.fin ?? 0)}
    </div>
  );
}

function comprobarIntervalo(p: PaginaRevision, rango: Tramo, m?: Mencion) {
  const { inicio, fin } = rango;
  const texto = fragmento(p, rango);
  const solapa = p.menciones.some(
    (t) => t.mencion_id !== m?.mencion_id && t.inicio < fin && t.fin > inicio,
  );
  const valido =
    Number.isInteger(inicio) &&
    Number.isInteger(fin) &&
    inicio >= 0 &&
    fin > inicio &&
    fin <= p.texto.length &&
    !solapa &&
    !!texto.trim();
  return { texto, solapa, valido };
}
function Editor({
  p,
  m,
  seleccion,
  decidir,
  cerrar,
}: Hoja & { m?: Mencion; seleccion?: Tramo; cerrar: () => void }) {
  const previo = m ?? seleccion ?? { inicio: 0, fin: 1 };
  const [inicio, desde] = useState(previo.inicio + 1);
  const [fin, hasta] = useState(previo.fin);
  const [tipo, cambiar] = useState<TipoMencion>(m?.tipo ?? "persona");
  const rango = { inicio: inicio - 1, fin };
  const { texto, valido, solapa } = comprobarIntervalo(p, rango, m);
  function guardar() {
    if (!valido) return;
    decidir(
      m
        ? { accion: "corregir_mencion", mencion_id: m.mencion_id, tipo, ...rango }
        : { accion: "anadir_mencion", documento_id: p.documento_id, pagina: p.pagina, tipo, ...rango },
    );
    cerrar();
  }
  return (
    <>
      <label>
        Tipo de mención
        <select value={tipo} onChange={(e) => cambiar(tipoMencion.parse(e.target.value))}>
          {tipoMencion.options.map((t) => (
            <option key={t} value={t}>
              {tipos[t]}
            </option>
          ))}
        </select>
      </label>
      <div className="limites-mencion">
        <label>
          Primer carácter
          <input
            type="number"
            value={inicio || ""}
            min={1}
            max={p.texto.length}
            onChange={(e) => desde(Number(e.target.value))}
          />
        </label>
        <label>
          Último carácter
          <input
            type="number"
            value={fin || ""}
            min={1}
            max={p.texto.length}
            onChange={(e) => hasta(Number(e.target.value))}
          />
        </label>
      </div>
      <blockquote aria-live="polite" className="texto-legal">
        {texto}
      </blockquote>
      {!valido && (
        <p className="error">
          {solapa
            ? "El intervalo coincide con otra mención. Corrija sus límites."
            : "Seleccione un fragmento válido de la página."}
        </p>
      )}
      <button className="boton primario" disabled={!valido} onClick={guardar}>
        Guardar mención
      </button>
    </>
  );
}

type Edicion = { m?: Mencion; quitar?: boolean; seleccion?: Tramo; turno: number };
function Acciones({
  m,
  p,
  editar,
}: {
  m: Mencion;
  p: PaginaRevision;
  editar: (m: Mencion, quitar: boolean) => void;
}) {
  const valor = fragmento(p, m);
  return (
    <li>
      <div>
        <strong>{valor}</strong>
        <p className="ayuda">
          <span data-tipo={m.tipo}>{tipos[m.tipo]}</span>
          {m.ambigua && " · Identidad ambigua"}
        </p>
      </div>
      <button className="icono" aria-label={"Corregir " + valor} onClick={() => editar(m, false)}>
        <Pencil size={16} />
      </button>
      <button className="icono" aria-label={"Quitar " + valor} onClick={() => editar(m, true)}>
        <Trash2 size={16} />
      </button>
    </li>
  );
}
function Pagina({ p, decidir }: Hoja) {
  const ventana = useDialogo();
  const caja = useRef<HTMLDivElement>(null);
  const [seleccion, seleccionar] = useState<Tramo>();
  const [edicion, estado] = useState<Edicion>({ turno: 0 });
  useEffect(() => {
    function detectar() {
      const nueva = caja.current && seleccionValida(caja.current);
      if (nueva) seleccionar(nueva);
    }
    document.addEventListener("selectionchange", detectar);
    return () => document.removeEventListener("selectionchange", detectar);
  }, []);
  function editar(m?: Mencion, quitar = false) {
    estado((prev) => ({ m, quitar, seleccion, turno: prev.turno + 1 }));
    ventana.abrir();
  }
  const titulo = edicion.quitar ? "Quitar mención" : edicion.m ? "Corregir mención" : "Añadir mención";
  return (
    <div className="revision-pagina">
      <div className="papel-revision">
        <Resaltado {...{ p, caja }} />
        <div className="entre">
          <span className="ayuda" role="status">
            {seleccion
              ? "Selección del carácter " + (seleccion.inicio + 1) + " al " + seleccion.fin
              : "Seleccione texto o indique sus posiciones."}
          </span>
          <button className="accion" onClick={() => editar()} disabled={!p.texto}>
            <Plus size={16} />
            Añadir mención
          </button>
        </div>
      </div>
      <section className="lista-menciones">
        <h3>Menciones · {p.menciones.length}</h3>
        {p.menciones.length ? (
          <ul>
            {p.menciones.map((m) => (
              <Acciones key={m.mencion_id} {...{ m, p, editar }} />
            ))}
          </ul>
        ) : (
          <p className="ayuda">No se han indicado menciones en esta página.</p>
        )}
        {p.revisada ? (
          <p>Página revisada</p>
        ) : (
          <button
            className="boton"
            onClick={() =>
              decidir({
                accion: "revisar_pagina",
                documento_id: p.documento_id,
                pagina: p.pagina,
                huella_entrada: p.huella_entrada,
              })
            }
          >
            Marcar página revisada
          </button>
        )}
      </section>
      <Dialogo titulo={titulo} referencia={ventana.referencia} clase="decision-motor">
        {edicion.quitar && edicion.m ? (
          <>
            <p>
              Dejará de proteger «{fragmento(p, edicion.m)}» como mención. Revise las consecuencias antes
              de continuar.
            </p>
            <button
              className="boton primario"
              onClick={() => {
                if (edicion.m) decidir({ accion: "quitar_mencion", mencion_id: edicion.m.mencion_id });
                ventana.cerrar();
              }}
            >
              Quitar mención
            </button>
          </>
        ) : (
          <Editor
            key={edicion.turno}
            {...{ p, m: edicion.m, seleccion: edicion.seleccion, decidir, cerrar: ventana.cerrar }}
          />
        )}
      </Dialogo>
    </div>
  );
}
export function Menciones({ vista, r, decidir }: DatosRevision) {
  const [actual, elegir] = useState(0);
  const indice = Math.min(actual, r.paginas.length - 1);
  const p = r.paginas[indice];
  return (
    <>
      <div className="entre cambiar-pagina">
        <select
          aria-label="Documento y página"
          value={indice}
          onChange={(e) => elegir(Number(e.target.value))}
        >
          {r.paginas.map((p, i) => (
            <option key={i} value={i}>
              Página {p.pagina} · {nombreDocumento(vista, p.documento_id)}
            </option>
          ))}
        </select>
        <div className="linea">
          <button
            className="icono"
            aria-label="Página anterior"
            onClick={() => elegir(indice - 1)}
            disabled={indice <= 0}
          >
            <ChevronLeft size={17} />
          </button>
          <span>
            {indice + 1} de {r.paginas.length}
          </span>
          <button
            className="icono"
            aria-label="Página siguiente"
            onClick={() => elegir(indice + 1)}
            disabled={indice === r.paginas.length - 1}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <Pagina key={p.documento_id + "/" + p.pagina + "/" + p.huella_entrada} {...{ p, decidir }} />
    </>
  );
}
