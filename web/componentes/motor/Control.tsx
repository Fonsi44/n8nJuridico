"use client";
import { useState, useRef } from "react";
import { PanelMotor } from "./Panel";
import { vistaMotor, type VistaMotor, type SolicitudMotor } from "../../contratos/motor";

function mismaVista(previa: VistaMotor, recibida: VistaMotor) {
  return (
    previa.expediente_id === recibida.expediente_id &&
    previa.despacho_id === recibida.despacho_id &&
    previa.progreso.secuencia <= recibida.progreso.secuencia
  );
}

async function pedir(id: string, orden?: SolicitudMotor) {
  return fetch("/api/expedientes/" + id + "/motor", {
    method: orden ? "PATCH" : "GET",
    cache: "no-store",
    headers: orden ? { "Content-Type": "application/json" } : undefined,
    body: orden ? JSON.stringify(orden) : undefined,
  });
}
export function ControlMotor({ inicial }: { inicial: VistaMotor }) {
  const [vista, actualizar] = useState(inicial);
  const [pendiente, esperar] = useState(false);
  const [error, fallo] = useState("");
  const [mensaje, anunciar] = useState("");
  const [ausente, bloquear] = useState(false);
  const enviando = useRef(false);
  async function enviar(orden?: SolicitudMotor) {
    if (enviando.current) return;
    enviando.current = true;
    esperar(true);
    fallo("");
    anunciar("");
    try {
      const respuesta = await pedir(vista.expediente_id, orden);
      if ([401, 403, 404].includes(respuesta.status)) {
        bloquear(true);
        return;
      }
      if (respuesta.status === 409) {
        fallo("Ha cambiado la revisión. Pulse «Actualizar» antes de decidir.");
        return;
      }
      if (!respuesta.ok) throw Error();
      const nueva = vistaMotor.parse(await respuesta.json());
      if (!mismaVista(vista, nueva)) throw Error();
      actualizar(nueva);
      anunciar(orden ? "Decisión recibida. Consulte el estado actualizado." : "Expediente actualizado.");
    } catch {
      fallo(
        "No se ha podido confirmar el estado. Actualice el expediente antes de repetir la operación.",
      );
    } finally {
      enviando.current = false;
      esperar(false);
    }
  }
  if (ausente)
    return (
      <main id="contenido" tabIndex={-1}>
        <p role="alert">Ya no puede acceder a este expediente.</p>
        <a href="/mesa">Volver a la mesa</a>
      </main>
    );
  return (
    <PanelMotor
      {...{ vista, pendiente, error, mensaje }}
      solicitar={enviar}
      refrescar={() => enviar()}
    />
  );
}
