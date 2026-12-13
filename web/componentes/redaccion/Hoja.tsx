import { Fragment } from "react";
import { Quote, X } from "lucide-react";
import { useVerFolios } from "../Marco";
import {
  limiteTexto,
  type DocumentoEscrito,
  type Cursor,
  type Escrito,
  type CitaNumerada,
} from "../../lib/redaccion/escrito";

type Props = {
  documento: DocumentoEscrito;
  escrito: Escrito;
  seleccionar: (cursor: Cursor) => void;
  cambiar: (nuevo: Escrito) => void;
  cursor: Cursor;
  quitar: (apartado: number, tramo: number) => void;
  lleno: boolean;
};
function Cita({ cita, quitar }: { cita: CitaNumerada; quitar: () => void }) {
  return (
    <div className="cita-escrito">
      <blockquote className="texto-legal" id={"literal-" + cita.numero}>
        «{cita.literal}»
        <sup>
          <a href={"#nota-" + cita.numero} aria-label={"Ir a la nota " + cita.numero}>
            {cita.numero}
          </a>
        </sup>
      </blockquote>
      <button className="icono" aria-label={"Quitar cita " + cita.numero} onClick={quitar}>
        <X size={17} />
      </button>
    </div>
  );
}
function Notas({ notas }: { notas: CitaNumerada[] }) {
  if (!notas.length) return null;
  return (
    <section className="notas-escrito">
      <h2>Notas al pie</h2>
      <ol aria-label="Notas al pie">
        {notas.map((n) => (
          <li tabIndex={-1} id={"nota-" + n.numero} key={n.numero}>
            {n.referencia}{" "}
            <a href={"#literal-" + n.numero} aria-label={"Volver a la cita " + n.numero}>
              Volver
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const nombreTramo = (i: number, j: number) => "texto-" + i + "-" + j;
function Apartado({
  documento,
  escrito,
  cambiar,
  cursor,
  seleccionar,
  quitar,
  lleno,
  i,
}: Props & { i: number }) {
  const abrir = useVerFolios();
  const a = documento.apartados[i];
  function elegir(j: number, el: HTMLTextAreaElement) {
    seleccionar({ apartado: i, tramo: j, posicion: el.selectionEnd });
  }
  function escribir(j: number, el: HTMLTextAreaElement) {
    const nuevo = structuredClone(escrito);
    nuevo.apartados[i][j].texto = el.value;
    cambiar(nuevo);
    elegir(j, el);
  }
  function preparar() {
    const ultimo = a.tramos.length - 1;
    if (cursor.apartado !== i)
      seleccionar({ apartado: i, tramo: ultimo, posicion: a.tramos[ultimo].texto.length });
    else {
      const campo = document.getElementById(nombreTramo(i, cursor.tramo));
      if (campo instanceof HTMLTextAreaElement) elegir(cursor.tramo, campo);
    }
    abrir();
  }
  return (
    <section className="apartado-escrito">
      <div className="entre">
        <h2>{a.titulo}</h2>
        <button
          className="accion"
          aria-label={"Añadir cita en " + a.titulo}
          disabled={lleno}
          onClick={preparar}
        >
          <Quote size={16} />
          Añadir cita
        </button>
      </div>
      {a.tramos.map((t, j) => (
        <Fragment key={j}>
          <textarea
            id={nombreTramo(i, j)}
            aria-label={j ? a.titulo + ", continuación " + j : a.titulo}
            rows={j ? 2 : 3}
            className="texto-legal"
            value={t.texto}
            maxLength={limiteTexto}
            placeholder={j ? "Continúe el escrito…" : a.ayuda}
            onFocus={(e) => elegir(j, e.currentTarget)}
            onSelect={(e) => elegir(j, e.currentTarget)}
            onBlur={(e) => elegir(j, e.currentTarget)}
            onChange={(e) => escribir(j, e.currentTarget)}
          />
          {t.cita && <Cita cita={t.cita} quitar={() => quitar(i, j)} />}
        </Fragment>
      ))}
    </section>
  );
}

export function Hoja(props: Props) {
  const { documento, escrito, cambiar } = props;
  return (
    <article className="papel-escrito" aria-label="Escrito">
      <label className="titulo-escrito">
        Título del escrito
        <textarea
          rows={1}
          value={escrito.titulo}
          placeholder={documento.plantilla}
          maxLength={170}
          autoComplete="off"
          onChange={(e) => cambiar({ ...escrito, titulo: e.target.value.replace(/[\r\n\t]+/g, " ") })}
        />
      </label>
      {documento.apartados.map((a, i) => (
        <Apartado {...props} key={a.titulo} i={i} />
      ))}
      <Notas notas={documento.notas} />
    </article>
  );
}
