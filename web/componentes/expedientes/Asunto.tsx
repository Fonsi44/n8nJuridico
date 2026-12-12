"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck2,
  History,
  LockKeyhole,
  MessagesSquare,
  NotebookPen,
  Users,
} from "lucide-react";
import { Escritorio } from "../Escritorio";
import { Folios } from "../chat/Folios";
import { Resultado } from "../chat/Resultado";
import { usePrepararConsulta } from "../chat/borrador";
import { Legajo } from "../arte/Legajo";
import { Añadir, Compartir, Seccion, Tarea } from "./Acciones";
import { primerPasaje, type Folio } from "../../lib/chat/folios";
import type { Expediente } from "../../lib/expedientes/contrato";
import type { Perfil } from "../../lib/mesa";

const momento = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});
type Datos = { expediente: Expediente };
function Firma({ iso, autor }: { iso: string; autor: string }) {
  return (
    <p className="ayuda autor-entrada">
      {autor} · <time dateTime={iso}>{momento.format(new Date(iso))}</time>
    </p>
  );
}
function Actividad({ expediente }: Datos) {
  return (
    <details className="actividad-asunto" id="actividad">
      <summary>
        <span className="linea">
          <History size={19} /> Actividad del expediente
        </span>
      </summary>
      <ol className="movimientos">
        {expediente.actividad.map((a) => (
          <li key={a.id}>
            <p>{a.detalle}</p>
            <Firma iso={a.fecha} autor={a.autor} />
          </li>
        ))}
      </ol>
    </details>
  );
}
function Cabecera({ expediente }: Datos) {
  const Icono = expediente.compartido ? Users : LockKeyhole;
  return (
    <header className="cabecera-asunto">
      <div className="entre">
        <span className="linea estado-carpeta">
          <Icono size={16} /> {expediente.compartido ? "Compartido" : "Privado"}
        </span>
        <Compartir ficha={expediente} />
      </div>
      <h1>{expediente.nombre}</h1>
      <p className="ayuda">{expediente.despacho}</p>
    </header>
  );
}
function Seguimiento({ expediente }: Datos) {
  const { tareas, notas } = expediente;
  return (
    <>
      <Seccion
        id="tareas"
        titulo="Tareas"
        icono={<CalendarCheck2 size={20} />}
        accion={<Añadir ficha={expediente} clase="tarea" />}
      >
        {tareas.length ? (
          <ul className="tareas">
            {tareas.map((t) => (
              <Tarea key={t.id} tarea={t} id={expediente.id} />
            ))}
          </ul>
        ) : (
          <p className="ayuda">Anote el siguiente paso y elija una fecha.</p>
        )}
      </Seccion>
      <Seccion
        id="notas"
        titulo="Notas"
        icono={<NotebookPen size={20} />}
        accion={<Añadir ficha={expediente} clase="nota" />}
      >
        {notas.length ? (
          <ol className="notas">
            {notas.map((n) => (
              <li key={n.id}>
                <p className="texto-legal">{n.texto}</p>
                <Firma iso={n.creada} autor={n.autor} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="ayuda">Deje constancia de una decisión o una duda del asunto.</p>
        )}
      </Seccion>
    </>
  );
}

type Lectura = { actual: Folio; folios: Folio[]; revision: number };
function primerFolio(expediente: Expediente) {
  for (const g of expediente.guardados) {
    const primera = primerPasaje(g.resultado);
    if (primera) return { ...primera, revision: 0 };
  }
}

function Indice({ expediente }: Datos) {
  return (
    <div className="indice-asunto">
      <figure>
        <Legajo />
      </figure>
      <h3>Índice del expediente</h3>
      <dl>
        <div>
          <dt>Tareas pendientes</dt>
          <dd>{expediente.tareas.filter((t) => !t.hecha).length}</dd>
        </div>
        <div>
          <dt>Notas</dt>
          <dd>{expediente.notas.length}</dd>
        </div>
        <div>
          <dt>Consultas</dt>
          <dd>{expediente.guardados.length}</dd>
        </div>
      </dl>
      <p>Abra una cita de una respuesta guardada para cotejarla aquí con la ley.</p>
    </div>
  );
}

export function Asunto({ expediente, perfil }: Datos & { perfil: Perfil }) {
  const preparar = usePrepararConsulta(perfil.correo);
  const [lectura, leer] = useState<Lectura | undefined>(() => primerFolio(expediente));
  function seleccionar(actual: Folio, folios: Folio[]) {
    leer((anterior) => ({ actual, folios, revision: (anterior?.revision ?? 0) + 1 }));
  }
  const panel = lectura ? (
    <Folios key={lectura.revision} {...lectura} seleccionar={(f) => seleccionar(f, lectura.folios)} />
  ) : (
    <Indice expediente={expediente} />
  );
  return (
    <Escritorio perfil={perfil} activa={expediente.id} titulo="Expediente" folios={panel}>
      <div className="lectura">
        <div className="asunto">
          <Cabecera expediente={expediente} />
          <Seguimiento expediente={expediente} />
          <Seccion id="consultas" titulo="Consultas guardadas" icono={<MessagesSquare size={20} />}>
            {expediente.guardados.map((g) => (
              <Resultado
                key={g.id}
                turno={g}
                activo={lectura?.actual}
                seleccionar={seleccionar}
                escribir={preparar}
              >
                <p className="ayuda autor-entrada">Guardada por {g.autor}</p>
              </Resultado>
            ))}
            {!expediente.guardados.length && (
              <p className="ayuda">
                En la respuesta del chat, pulse «Guardar en el expediente» y elija este asunto.
              </p>
            )}
            <Link className="linea enlace-consulta" href="/mesa">
              Ir a la consulta
              <ArrowUpRight size={17} />
            </Link>
          </Seccion>
          <Actividad expediente={expediente} />
        </div>
      </div>
    </Escritorio>
  );
}
