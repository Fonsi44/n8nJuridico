"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FilePenLine,
  CalendarCheck2,
  History,
  LockKeyhole,
  MessagesSquare,
  NotebookPen,
  Users,
} from "lucide-react";
import type { FichaCorreo, ServicioCorreo } from "@/lib/correo/contrato";
import type { ServicioContacto } from "@/lib/clientes/contrato";
import { Clientes } from "../clientes/Clientes";
import { Correos } from "../correo/Correos";
import { CotejoDeOriginales } from "../documentos/Cotejar";
import { ListaDocumentos, type ArchivoLocal } from "../documentos/Lista";
import { Escritorio } from "../Escritorio";
import { Folios } from "../chat/Folios";
import { Resultado } from "../chat/Resultado";
import { usePrepararConsulta } from "../chat/borrador";
import type { OpcionAgenda } from "@/lib/salidas/contrato";
import { Tarea } from "./Tarea";
import { Añadir, Compartir, Seccion } from "./Acciones";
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
    <details className="actividad-asunto" id="actividad" tabIndex={-1}>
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
      <div className="entre acciones-asunto">
        <p className="ayuda">{expediente.despacho}</p>
        <Link prefetch={false} className="boton" href={"/expedientes/" + expediente.id + "/redaccion"}>
          <FilePenLine size={17} />
          Redactar escrito
        </Link>
      </div>
    </header>
  );
}
function Seguimiento({ expediente, opcionesAgenda }: Datos & { opcionesAgenda: OpcionAgenda[] }) {
  const { tareas, notas } = expediente;
  return (
    <>
      <Seccion
        id="tareas"
        titulo="Agenda"
        icono={<CalendarCheck2 size={20} />}
        accion={
          <div className="linea acciones-agenda">
            <Añadir ficha={expediente} clase="tarea" />
            <Añadir ficha={expediente} clase="plazo" />
            <Añadir ficha={expediente} clase="cita" />
          </div>
        }
      >
        {tareas.length ? (
          <ul className="tareas">
            {tareas.map((t) => (
              <Tarea key={t.id} tarea={t} ficha={expediente} opcionesAgenda={opcionesAgenda} />
            ))}
          </ul>
        ) : (
          <p className="ayuda">Anote una tarea, un plazo o una cita con la fecha que haya comprobado.</p>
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

function Indice({
  expediente,
  total,
  mensajes,
  clientes,
}: Datos & { total: number; mensajes: number; clientes: number }) {
  const destinos = [
    ["documentos", "Documentos", total],
    ["correos", "Correo", mensajes],
    ["clientes", "Clientes", clientes],
    ["tareas", "Agenda pendiente", expediente.tareas.filter((t) => !t.hecha).length],
    ["notas", "Notas", expediente.notas.length],
    ["consultas", "Consultas", expediente.guardados.length],
    ["actividad", "Actividad", expediente.actividad.length],
  ] as const;
  function mostrar(id: string, elemento: HTMLAnchorElement) {
    const destino = document.getElementById(id);
    if (!destino) return;
    elemento.closest("dialog")?.close();
    if (destino instanceof HTMLDetailsElement) destino.open = true;
    destino.focus({ preventScroll: true });
    destino.scrollIntoView({ block: "start" });
  }
  return (
    <nav className="indice-asunto" aria-label="Índice del expediente">
      <h3>Índice del expediente</h3>
      {destinos.map(([id, nombre, n]) => (
        <a
          key={id}
          href={"#" + id}
          onClick={(e) => {
            e.preventDefault();
            mostrar(id, e.currentTarget);
          }}
          className="entre"
        >
          <span>{nombre}</span>
          <strong>{n}</strong>
        </a>
      ))}
      <p>Abra una cita de una respuesta guardada para cotejarla aquí con la ley.</p>
    </nav>
  );
}

export function Asunto({
  expediente,
  perfil,
  documentos,
  correos,
  buzones,
  clientes,
  libretas,
  limite,
  motorActivo,
  opcionesAgenda,
  drive,
  onedrive,
}: Datos &
  ArchivoLocal & {
    perfil: Perfil;
    correos: FichaCorreo[];
    buzones: ServicioCorreo[];
    libretas: ServicioContacto[];
    clientes: number;
    motorActivo: boolean;
    opcionesAgenda: OpcionAgenda[];
    drive: boolean;
    onedrive: boolean;
  }) {
  const preparar = usePrepararConsulta(perfil.correo);
  const [lectura, leer] = useState<Lectura | undefined>(() => primerFolio(expediente));
  function seleccionar(actual: Folio, folios: Folio[]) {
    leer((anterior) => ({ actual, folios, revision: (anterior?.revision ?? 0) + 1 }));
  }
  const panel = lectura ? (
    <Folios key={lectura.revision} {...lectura} seleccionar={(f) => seleccionar(f, lectura.folios)} />
  ) : (
    <Indice
      expediente={expediente}
      total={documentos.length}
      mensajes={correos.length}
      clientes={clientes}
    />
  );
  return (
    <Escritorio perfil={perfil} activa={expediente.id} titulo="Expediente" folios={panel}>
      <div className="lectura">
        <div className="asunto">
          <Cabecera expediente={expediente} />
          {motorActivo && (
            <Link
              className="linea enlace-consulta"
              prefetch={false}
              href={"/expedientes/" + expediente.id + "/motor"}
            >
              Revisión de datos y análisis del expediente
              <ArrowUpRight size={17} />
            </Link>
          )}
          <CotejoDeOriginales expediente={expediente.id}>
            <ListaDocumentos {...{ expediente, documentos, limite, drive, onedrive }} />
            <Correos {...{ expediente, correos, limite, buzones }} />
          </CotejoDeOriginales>
          <Clientes key={expediente.acceso} {...{ expediente, clientes, libretas }} />
          <Seguimiento expediente={expediente} opcionesAgenda={opcionesAgenda} />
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
