import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { enlaceBOE, fecha } from "../../lib/fecha";
import type { Folio } from "../../lib/chat/folios";
import { FechaCopia } from "./FechaCopia";
import { PrepararCita } from "./PrepararCita";
import { referenciaDe } from "../../lib/chat/referencia";
import Link from "next/link";
import { rutaRedaccion } from "../../lib/boe/articulo";
import { ReglaFolio } from "../normas/ReglaFolio";

export function Literal({ texto, cita }: { texto: string; cita?: string }) {
  const inicio = cita ? texto.indexOf(cita) : -1;
  if (!cita || inicio < 0) return texto;
  return (
    <>
      {texto.slice(0, inicio)}
      <mark>{cita}</mark>
      {texto.slice(inicio + cita.length)}
    </>
  );
}

export function Hoja({ folio }: { folio: Folio }) {
  const papel = useRef<HTMLElement>(null);
  const { norma, block, version, refDate } = folio.evidencia;
  useEffect(() => {
    const marca = papel.current?.querySelector("mark");
    if (marca && folio.cita) marca.scrollIntoView({ block: "nearest" });
    else papel.current?.scrollIntoView({ block: "start" });
  }, [folio]);
  return (
    <article className="folio" ref={papel}>
      <header className="ficha-folio">
        <div className="linea">
          <span className="numero-folio">F{folio.numero}</span>
          <h3>{block.titulo}</h3>
        </div>
        <p>{norma.titulo}</p>
        <dl>
          <div>
            <dt>Fecha de referencia</dt>
            <dd>{fecha(refDate)}</dd>
          </div>
          <div>
            <dt>Aplicada desde el</dt>
            <dd>{fecha(version.fechaVigencia)}</dd>
          </div>
          <div>
            <dt>Redacción fijada por</dt>
            <dd>
              <a href={enlaceBOE(version.idNorma)} target="_blank" rel="noreferrer">
                {version.idNorma}
              </a>
            </dd>
          </div>
        </dl>
      </header>
      <ReglaFolio evidencia={folio.evidencia} key={folio.numero + "-" + (folio.cita ?? "")}>
        {folio.cita && <PrepararCita cita={folio.cita} referencia={referenciaDe(folio.evidencia)} />}
        <div className="texto-legal literal">
          <Literal texto={version.text} cita={folio.cita} />
        </div>
      </ReglaFolio>
      <footer>
        <Link
          className="linea"
          href={rutaRedaccion(norma.id, block.blockId, {
            redaccion: version.fechaVigencia,
            fijada: version.idNorma,
          })}
          prefetch={false}
        >
          Ver el artículo en la norma
        </Link>
        <a className="linea" target="_blank" rel="noreferrer" href={enlaceBOE(norma.id)}>
          Abrir la norma en el BOE
          <ExternalLink size={16} />
        </a>
        <FechaCopia id={norma.id} />
      </footer>
    </article>
  );
}

export function Folios({
  actual,
  folios,
  seleccionar,
}: {
  actual: Folio;
  folios: Folio[];
  seleccionar: (f: Folio) => void;
}) {
  return (
    <div className="pliego">
      {folios.length > 1 && (
        <nav aria-label="Ir al folio" className="linea pestañas-folios">
          {folios.map((f) => (
            <button
              key={f.numero}
              className="ref-folio"
              aria-pressed={actual.numero === f.numero}
              onClick={() => seleccionar(f)}
            >
              F{f.numero}
            </button>
          ))}
        </nav>
      )}
      <Hoja folio={actual} />
    </div>
  );
}
