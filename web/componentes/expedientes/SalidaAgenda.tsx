"use client";
import { useState } from "react";
import { ListChecks, Video } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { Destinos } from "../integraciones/Destinos";
import { RevisionSalida } from "../integraciones/RevisionSalida";
import type { OpcionAgenda } from "@/lib/salidas/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { tituloAgenda, tituloBreve } from "@/lib/agenda/contrato";
import { fecha } from "@/lib/fecha";
import { horarioAnotado, type Anotacion } from "./CamposAgenda";
import { EnlaceReunion } from "./EnlaceReunion";

type Datos = { tarea: Anotacion; ficha: Carpeta };
type Props = Datos & { destinos: OpcionAgenda[] };

function DatosEntrega({ tarea, destino }: { tarea: Anotacion; destino: string }) {
  const Icono = tarea.horario ? Video : ListChecks;
  return (
    <p className="fecha-recordatorio">
      <Icono size={20} />
      <span>
        <strong>{fecha(tarea.fecha)}</strong>
        <small>
          {tarea.horario ? (
            horarioAnotado(tarea)
          ) : (
            <>
              {tarea.hecha ? "Completada" : "Pendiente"} ·{" "}
              {destino === "tasks" ? "Día previsto" : "Fecha de vencimiento"}
            </>
          )}
        </small>
      </span>
    </p>
  );
}

function Preparar({ tarea, ficha, destinos }: Props) {
  const cita = tarea.clase === "cita";
  const [titulo, editar] = useState<string>(cita ? "Reunión" : tituloAgenda(tarea));
  const [destino, cambiar] = useState<string>(destinos[0].servicio);
  const [pendiente, ocupar] = useState(false);
  const elegida = destinos.find((s) => s.servicio === destino);
  const valido = tituloBreve.safeParse(titulo).data;
  return (
    <form className="nueva-aportacion" onSubmit={(evento) => evento.preventDefault()}>
      <Destinos opciones={destinos} valor={destino} elegir={cambiar} ocupada={pendiente} />
      <DatosEntrega tarea={tarea} destino={destino} />
      {cita && elegida && <EnlaceReunion key={destino} tarea={tarea} ficha={ficha} destino={elegida} />}
      <label>
        {cita ? "Título de la reunión" : "Título en la lista"}
        <input
          maxLength={100}
          disabled={pendiente}
          required
          value={titulo}
          onChange={(e) => editar(e.target.value)}
        />
      </label>
      <p className="ayuda">
        {cita
          ? "Se preparará una cita privada en su calendario, sin invitados. Solo se enviarán el título y el horario. El enlace quedará disponible para usted tras la confirmación."
          : "Su lista predeterminada recibirá solo el título, la fecha y el estado. Si cambia la tarea en Cotejo, revise de nuevo estos datos para actualizarla."}
      </p>
      {elegida && valido ? (
        <RevisionSalida
          key={destino + ":" + titulo}
          url={"/api/expedientes/" + ficha.id + "/agenda"}
          destino={elegida}
          titulo={valido}
          datos={{
            id: tarea.id,
            version: tarea.version,
            titulo: valido,
            compartidoEsperado: ficha.compartido,
            accesoEsperado: ficha.acceso,
          }}
          ocupada={pendiente}
          ocupar={ocupar}
        />
      ) : (
        <p role="alert" className="error">
          Revise el título y el destino antes de continuar.
        </p>
      )}
    </form>
  );
}

export function SalidaAgenda({ tarea, ficha, destinos }: Props) {
  const dialogo = useDialogo();
  const [base, fijar] = useState<Datos>();
  const haCambiado =
    base && (base.tarea.version !== tarea.version || base.ficha.acceso !== ficha.acceso);
  const cita = tarea.clase === "cita";
  const Icono = cita ? Video : ListChecks;
  if (!destinos.length) return null;
  return (
    <>
      <button
        className="accion"
        onClick={() => {
          fijar({ tarea, ficha });
          dialogo.abrir();
        }}
      >
        <Icono size={16} />
        {cita ? "Reunión en línea" : "Lista de tareas"}
      </button>
      <Dialogo
        referencia={dialogo.referencia}
        titulo={cita ? "Preparar reunión" : "Preparar tarea"}
        alCerrar={() => fijar(undefined)}
      >
        {haCambiado ? (
          <p role="alert" className="error">
            Ha cambiado la anotación o el acceso. Cierre y vuelva a abrir para revisar los datos.
          </p>
        ) : (
          base && <Preparar {...base} destinos={destinos} />
        )}
      </Dialogo>
    </>
  );
}
