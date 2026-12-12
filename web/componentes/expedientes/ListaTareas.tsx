"use client";
import { useState } from "react";
import { ListChecks } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { Destinos } from "../integraciones/Destinos";
import { RevisionSalida } from "../integraciones/RevisionSalida";
import type { OpcionAgenda } from "@/lib/salidas/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { tituloAgenda, tituloBreve } from "@/lib/agenda/contrato";
import { fecha } from "@/lib/fecha";
import type { Anotacion } from "./CamposAgenda";

type Datos = { tarea: Anotacion; ficha: Carpeta };
type Props = Datos & { listas: OpcionAgenda[] };

function Preparar({ tarea, ficha, listas }: Props) {
  const [titulo, editar] = useState<string>(tituloAgenda(tarea));
  const [destino, cambiar] = useState<string>(listas[0].servicio);
  const [pendiente, ocupar] = useState(false);
  const elegida = listas.find((s) => s.servicio === destino);
  const valido = tituloBreve.safeParse(titulo).data;
  return (
    <form className="nueva-aportacion" onSubmit={(evento) => evento.preventDefault()}>
      <Destinos opciones={listas} valor={destino} elegir={cambiar} ocupada={pendiente} />
      <p className="fecha-recordatorio">
        <ListChecks size={20} />
        <span>
          <strong>{fecha(tarea.fecha)}</strong>
          <small>
            {tarea.hecha ? "Completada" : "Pendiente"} ·{" "}
            {destino === "tasks" ? "Día previsto" : "Fecha de vencimiento"}
          </small>
        </span>
      </p>
      <label>
        Título en la lista
        <input
          maxLength={100}
          disabled={pendiente}
          required
          value={titulo}
          onChange={(e) => editar(e.target.value)}
        />
      </label>
      <p className="ayuda">
        Su lista predeterminada recibirá solo el título, la fecha y el estado. Si cambia la tarea en
        Cotejo, revise de nuevo estos datos para actualizarla.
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
export function ListaTareas({ tarea, ficha, listas }: Props) {
  const dialogo = useDialogo();
  const [base, fijar] = useState<Datos>();
  const haCambiado =
    base && (base.tarea.version !== tarea.version || base.ficha.acceso !== ficha.acceso);
  if (tarea.clase !== "tarea" || !listas.length) return null;
  return (
    <>
      <button
        className="accion"
        onClick={() => {
          fijar({ tarea, ficha });
          dialogo.abrir();
        }}
      >
        <ListChecks size={16} />
        Lista de tareas
      </button>
      <Dialogo referencia={dialogo.referencia} titulo="Preparar tarea" alCerrar={() => fijar(undefined)}>
        {haCambiado ? (
          <p role="alert" className="error">
            Ha cambiado la tarea o el acceso. Cierre y vuelva a abrir para revisar los datos.
          </p>
        ) : (
          base && <Preparar {...base} listas={listas} />
        )}
      </Dialogo>
    </>
  );
}
