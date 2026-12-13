import Link from "next/link";
import { ArrowUpRight, Plus, Quote } from "lucide-react";
import { useState } from "react";
import { simplificar } from "../../lib/boe/articulo";
import type { CitaGuardada } from "../../lib/redaccion/escrito";

type Props = {
  citas: CitaGuardada[];
  destino: string;
  elegir: (id: string) => void;
  lleno: boolean;
  pendiente: boolean;
};
function Avisos({ citas }: { citas: CitaGuardada[] }) {
  const avisos = Array.from(new Set(citas.flatMap((c) => c.avisos)));
  if (!avisos.length) return null;
  return (
    <section className="avisos-redaccion">
      <h3>Avisos de las consultas</h3>
      {avisos.map((t) => (
        <p className="ayuda" key={t}>
          {t}
        </p>
      ))}
    </section>
  );
}
export function Biblioteca({ citas, destino, elegir, lleno, pendiente }: Props) {
  const [consulta, filtrar] = useState("");
  const buscado = simplificar(consulta);
  if (!citas.length)
    return (
      <section className="biblioteca-escrito">
        <Quote size={22} aria-hidden="true" />
        <h3>Añada una fuente</h3>
        <p>Guarde una respuesta con citas en este expediente para incorporarlas a su escrito.</p>
        <Link href="/mesa" className="boton">
          Abrir consulta <ArrowUpRight size={17} />
        </Link>
      </section>
    );
  const resultados = citas.filter((c) =>
    simplificar([c.literal, c.referencia, c.pregunta].join(" ")).includes(buscado),
  );
  return (
    <div className="biblioteca-escrito">
      <p className="destino-cita">
        Insertar en <strong>{destino}</strong>
      </p>
      <input
        type="search"
        aria-label="Buscar en las citas"
        autoComplete="off"
        placeholder="Buscar en las citas…"
        value={consulta}
        onChange={(e) => filtrar(e.target.value)}
      />
      <p className="ayuda" role="status">
        {lleno
          ? "Se ha alcanzado el límite de 40 citas. Quite una para añadir otra."
          : resultados.length === 1
            ? "1 cita literal"
            : resultados.length + " citas literales"}
      </p>
      {resultados.map((c, i) => (
        <div className="fuente-redaccion" key={c.id}>
          <p>
            <span>F{c.folio}</span> {c.rotulo}
          </p>
          <blockquote className="texto-legal">«{c.literal}»</blockquote>
          <details>
            <summary>Referencia y consulta</summary>
            <p className="ayuda">{c.referencia}</p>
            <p>{c.pregunta}</p>
            <a className="accion" href={c.ruta} target="_blank" rel="noreferrer">
              Leer el artículo <ArrowUpRight size={16} />
            </a>
          </details>
          <button
            className="boton"
            aria-label={"Insertar cita " + (i + 1) + " en " + destino}
            disabled={pendiente || lleno}
            onClick={(e) => {
              e.currentTarget.closest("dialog")?.close();
              elegir(c.id);
            }}
          >
            <Plus size={16} />
            Insertar cita
          </button>
        </div>
      ))}
      {!resultados.length && <p>No hay coincidencias. Pruebe otra palabra o borre la búsqueda.</p>}
      <Avisos citas={citas} />
    </div>
  );
}
