"use client";
import { useState, useOptimistic, startTransition, type FormEvent } from "react";
import { PencilLine, CalendarDays } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { fecha } from "@/lib/fecha";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { CamposAgenda, datosAgenda, etiquetas, horarioAnotado, type Anotacion } from "./CamposAgenda";
import { useCambio } from "./Acciones";
import { SalidaAgenda } from "./SalidaAgenda";
import { destinoReunion } from "@/lib/salidas/vinculo";
import { destinoCalendario, destinoLista, type OpcionAgenda } from "@/lib/salidas/contrato";
import { Recordatorio } from "./Recordatorio";

type Props = { tarea: Anotacion; ficha: Carpeta };
function Editar({ tarea, ficha }: Props) {
  const dialogo = useDialogo();
  const { aplicar, error, pendiente, limpiar } = useCambio(ficha.id);
  const [base, fijar] = useState<Props>();
  const anterior = base && (base.tarea.version !== tarea.version || base.ficha.acceso !== ficha.acceso);
  const titulo = "Editar " + tarea.clase;
  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!base || anterior) return;
    const datos = new FormData(e.currentTarget);
    aplicar(
      {
        accion: "editar_tarea",
        id: tarea.id,
        version: base.tarea.version,
        compartidoEsperado: base.ficha.compartido,
        accesoEsperado: base.ficha.acceso,
        ...datosAgenda(base.tarea.clase, datos),
      },
      dialogo.cerrar,
    );
  }
  return (
    <>
      <button
        className="accion"
        onClick={() => {
          fijar({ tarea, ficha });
          dialogo.abrir();
        }}
      >
        <PencilLine size={16} />
        {titulo}
      </button>
      <Dialogo
        referencia={dialogo.referencia}
        titulo={titulo}
        alCerrar={() => {
          limpiar();
          fijar(undefined);
        }}
      >
        {base && (
          <form className="nueva-aportacion" onSubmit={guardar} onChange={limpiar}>
            <p className="ayuda">
              {ficha.nombre} · {ficha.compartido ? "Compartido" : "Privado"}
            </p>
            <CamposAgenda clase={tarea.clase} actual={base.tarea} />
            <p className="ayuda">Los recordatorios descargados conservan los datos anteriores.</p>
            {(error || anterior) && (
              <p role="alert" className="error">
                {error ||
                  "La anotación o su acceso ha cambiado. Cierre y vuelva a abrir para revisar los datos."}
              </p>
            )}
            <button className="boton primario" disabled={pendiente || !!anterior}>
              Guardar cambios
            </button>
          </form>
        )}
      </Dialogo>
    </>
  );
}
function nombreAccion(s: OpcionAgenda) {
  if (destinoLista.safeParse(s.servicio).success) return "Lista de tareas";
  return destinoReunion.safeParse(s.servicio).success ? "Reunión en línea" : "Calendario";
}
function destinosDe(tarea: Anotacion, opciones: OpcionAgenda[]) {
  if (tarea.clase === "plazo") return [];
  if (tarea.clase === "cita")
    return tarea.hecha ? [] : opciones.filter((s) => destinoReunion.safeParse(s.servicio).success);
  return opciones.filter((s) => destinoLista.safeParse(s.servicio).success);
}
export function Tarea({ tarea, ficha, opcionesAgenda }: Props & { opcionesAgenda: OpcionAgenda[] }) {
  const calendarios = opcionesAgenda.filter((s) => destinoCalendario.safeParse(s.servicio).success);
  const destinos = destinosDe(tarea, opcionesAgenda);
  const { aplicar, pendiente, error } = useCambio(ficha.id);
  const [hecha, marcar] = useOptimistic(tarea.hecha);
  function actualizar(valor: boolean) {
    startTransition(() => {
      marcar(valor);
      aplicar({
        accion: "resolver",
        id: tarea.id,
        hecha: valor,
        version: tarea.version,
        compartidoEsperado: ficha.compartido,
        accesoEsperado: ficha.acceso,
      });
    });
  }
  return (
    <li className="anotacion-agenda">
      <label className="tarea">
        <input
          type="checkbox"
          checked={hecha}
          disabled={pendiente}
          onChange={(e) => actualizar(e.target.checked)}
        />
        <span>
          <span className="nombre-tarea">{tarea.titulo}</span>
          <span className="fecha-anotada">
            <CalendarDays size={16} />
            {etiquetas[tarea.clase]} · <time dateTime={tarea.fecha}>{fecha(tarea.fecha)}</time>
            {tarea.horario && <span className="horario-anotado">{horarioAnotado(tarea)}</span>}
          </span>
        </span>
      </label>
      <div className="linea herramientas-agenda">
        <Editar tarea={tarea} ficha={ficha} />
        <Recordatorio
          tarea={tarea}
          ficha={ficha}
          calendarios={tarea.clase === "cita" ? [] : calendarios}
        />
        <SalidaAgenda tarea={tarea} ficha={ficha} destinos={destinos} />
      </div>
      {opcionesAgenda
        .filter((s) => s.pendientes.includes(tarea.id) && (tarea.clase !== "cita" || !tarea.hecha))
        .map((s) => (
          <p key={s.servicio} className="ayuda">
            Revise la actualización pendiente en {s.nombre} desde «{nombreAccion(s)}».
          </p>
        ))}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
