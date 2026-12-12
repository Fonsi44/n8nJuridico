"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Download } from "lucide-react";
import { Destinos } from "../integraciones/Destinos";
import { RevisionSalida } from "../integraciones/RevisionSalida";
import type { OpcionAgenda } from "@/lib/salidas/contrato";
import { z } from "zod";
import { fecha } from "@/lib/fecha";
import { tituloAgenda } from "@/lib/agenda/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { Dialogo, useDialogo } from "../Dialogo";
import { horarioAnotado, type Anotacion } from "./CamposAgenda";

type Datos = { tarea: Anotacion; ficha: Carpeta };
async function descargar({ tarea, ficha }: Datos, titulo: string) {
  const respuesta = await fetch("/api/expedientes/" + ficha.id + "/recordatorio", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: tarea.id,
      version: tarea.version,
      titulo,
      accesoEsperado: ficha.acceso,
      compartidoEsperado: ficha.compartido,
    }),
  });
  if (!respuesta.ok) return z.object({ message: z.string() }).parse(await respuesta.json()).message;
  if (!respuesta.headers.get("content-type")?.startsWith("text/calendar")) throw Error();
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(await respuesta.blob());
  enlace.download = "recordatorio.ics";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
  return "";
}

export function Recordatorio({ tarea, ficha, calendarios }: Datos & { calendarios: OpcionAgenda[] }) {
  const dialogo = useDialogo();
  const router = useRouter();
  const [error, avisar] = useState("");
  const [destino, elegir] = useState("archivo");
  const [texto, cambiar] = useState("");
  const remoto = calendarios.find((s) => s.servicio === destino);
  const [base, fijar] = useState<Datos>();
  const [pendiente, esperar] = useState(false);
  async function preparar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!base || pendiente || destino !== "archivo") return;
    const titulo = String(new FormData(e.currentTarget).get("titulo"));
    esperar(true);
    avisar("");
    try {
      const fallo = await descargar(base, titulo);
      if (fallo) {
        avisar(fallo);
        router.refresh();
      } else dialogo.cerrar();
    } catch {
      avisar("No se ha podido descargar el recordatorio. Vuelva a intentarlo.");
    } finally {
      esperar(false);
    }
  }
  return (
    <>
      <button
        className="accion"
        disabled={pendiente}
        onClick={() => {
          fijar({ tarea, ficha });
          elegir("archivo");
          cambiar(tituloAgenda(tarea));
          avisar("");
          dialogo.abrir();
        }}
      >
        <CalendarPlus size={16} />
        Calendario
      </button>
      <Dialogo
        referencia={dialogo.referencia}
        titulo="Preparar recordatorio"
        clase={calendarios.length > 0 ? "elegir-servicio" : ""}
        alCerrar={() => fijar(undefined)}
      >
        {base && (
          <form onSubmit={preparar} className="nueva-aportacion">
            {calendarios.length > 0 && (
              <Destinos
                opciones={[{ nombre: "Archivo .ics", servicio: "archivo" }, ...calendarios]}
                valor={destino}
                elegir={(v) => {
                  elegir(v);
                  avisar("");
                }}
                ocupada={pendiente}
              />
            )}
            <p className="fecha-recordatorio">
              <CalendarPlus size={20} />
              <span>
                <strong>{fecha(base.tarea.fecha)}</strong>
                <small>{horarioAnotado(base.tarea)}</small>
              </span>
            </p>
            <label>
              Título del recordatorio
              <input
                name="titulo"
                maxLength={100}
                required
                disabled={pendiente}
                value={texto}
                onChange={(e) => cambiar(e.target.value)}
              />
            </label>
            {remoto ? (
              <>
                <p className="ayuda">
                  Solo figurarán el título y la fecha elegidos. El recordatorio será privado, sin
                  invitados. Si cambia, tendrá que revisar la actualización.
                </p>
                <RevisionSalida
                  key={destino + ":" + texto}
                  url={"/api/expedientes/" + base.ficha.id + "/agenda"}
                  destino={remoto}
                  titulo={texto.trim()}
                  datos={{
                    id: base.tarea.id,
                    version: base.tarea.version,
                    titulo: texto,
                    compartidoEsperado: base.ficha.compartido,
                    accesoEsperado: base.ficha.acceso,
                  }}
                  ocupada={pendiente}
                  ocupar={esperar}
                />
              </>
            ) : (
              <>
                <p className="ayuda">
                  Incluya solo lo que deba verse en su calendario. El archivo lleva el título elegido y
                  los datos de fecha que ve aquí. Se descarga en este dispositivo.
                </p>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                <button className="boton primario" disabled={pendiente}>
                  <Download size={17} /> Descargar .ics
                </button>
                <p className="ayuda">
                  Abra el archivo en su calendario. Si cambia la anotación en Cotejo, descargue el
                  recordatorio nuevo y compruebe el anterior.
                </p>
              </>
            )}
          </form>
        )}
      </Dialogo>
    </>
  );
}
