"use client";
import { useState, type MouseEvent } from "react";
import { ExternalLink } from "lucide-react";
import { vinculoReunion } from "@/lib/salidas/vinculo";
import type { OpcionAgenda } from "@/lib/salidas/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";
import type { Anotacion } from "./CamposAgenda";

type Datos = { tarea: Anotacion; ficha: Carpeta; destino: OpcionAgenda };

async function obtener({ tarea, ficha, destino }: Datos) {
  const r = await fetch("/api/expedientes/" + ficha.id + "/reunion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: tarea.id,
      version: tarea.version,
      servicio: destino.servicio,
      compartidoEsperado: ficha.compartido,
      accesoEsperado: ficha.acceso,
    }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw Error();
  const datos = vinculoReunion.parse(await r.json());
  if (datos.servicio !== destino.servicio) throw Error();
  return datos.enlace;
}

export function EnlaceReunion({ tarea, ficha, destino }: Datos) {
  const [error, fallo] = useState(false);
  const [pendiente, ocupar] = useState(false);
  async function abrir(e: MouseEvent<HTMLButtonElement>) {
    if (pendiente) return;
    const boton = e.currentTarget;
    ocupar(true);
    fallo(false);
    try {
      // Cada apertura consulta el permiso y la versión. No se conserva la URL
      // en el estado del diálogo ni se navega si se cambió de cita o de servicio.
      const enlace = await obtener({ ficha, tarea, destino });
      if (!boton.isConnected || !boton.closest("dialog")?.open) return;
      const ir = document.createElement("a");
      ir.href = enlace;
      ir.target = "_self";
      ir.rel = "noopener noreferrer";
      ir.referrerPolicy = "no-referrer";
      ir.click();
    } catch {
      fallo(true);
    } finally {
      ocupar(false);
    }
  }
  if (!destino.activa || !destino.conectada || !destino.enlaces.includes(tarea.id)) return null;
  return (
    <div className="enlace-reunion">
      <button className="boton" type="button" disabled={pendiente} onClick={abrir}>
        <ExternalLink size={16} />
        {pendiente ? "Comprobando cita…" : "Abrir reunión en " + destino.nombre}
      </button>
      {error && (
        <p role="alert" className="error">
          El enlace no está disponible. Actualice el expediente y revise la conexión.
        </p>
      )}
    </div>
  );
}
