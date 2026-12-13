"use client";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  RefreshCw,
  ListChecks,
  ScanText,
  FileText,
  CalendarDays,
  Columns2,
  CalendarSearch,
  ScrollText,
} from "lucide-react";
import { Hechos, Contradicciones } from "./Hechos";
import { Cuestiones } from "./Cuestiones";
import { Dictamenes } from "./Dictamen";
import { prepararOrden, nombreDocumento, aprobacionAplicable } from "../../lib/motor/revision";
import type { VistaMotor, SolicitudMotor, AccionMotor, EstadoExpediente } from "../../contratos/motor";
import { RevisionDatos } from "./Revision";

export type Entorno = { vista: VistaMotor; decidir: (orden: AccionMotor) => void };
type Datos = {
  vista: VistaMotor;
  solicitar: (s: SolicitudMotor) => void;
  pendiente?: boolean;
  refrescar?: () => void;
  mensaje?: string;
  error?: string;
};
const etapas: Record<EstadoExpediente, string> = {
  recibido: "Recibido",
  leyendo: "Leyendo",
  representado: "Páginas preparadas",
  detectado: "Menciones detectadas",
  pendiente_aprobacion: "Pendiente de aprobación",
  aprobado: "Aprobado",
  analizando: "En análisis",
  listo: "Listo",
  con_errores: "Con incidencias",
  cuarentena: "En cuarentena",
};
function Progreso({ vista }: { vista: VistaMotor }) {
  return (
    <section>
      <h2>Progreso del expediente</h2>
      <p className="bajada-motor">Etapa comunicada por el motor para los documentos del asunto.</p>
      <ul className="progreso-motor">
        {vista.progreso.documentos.map((d) => (
          <li key={d.documento_id}>
            <FileText size={22} aria-hidden="true" />
            <div>
              <h3>{nombreDocumento(vista, d.documento_id)}</h3>
              {d.paginas !== null && (
                <p className="ayuda">
                  {d.procesadas} de {d.paginas} páginas
                </p>
              )}
            </div>
            <div>
              <strong className={d.motivo ? "error" : undefined}>{etapas[d.estado]}</strong>
              {d.motivo && <p>{d.motivo}</p>}
              {d.paginas !== null && (
                <progress
                  aria-label={"Páginas procesadas de " + nombreDocumento(vista, d.documento_id)}
                  value={d.procesadas}
                  max={d.paginas}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
      {!vista.progreso.documentos.length && <p>El expediente todavía no tiene documentos.</p>}
    </section>
  );
}
const secciones = [
  ["Progreso", ListChecks],
  ["Revisión", ScanText],
  ["Hechos", CalendarDays],
  ["Contradicciones", Columns2],
  ["Cuestiones", CalendarSearch],
  ["Dictamen", ScrollText],
] as const;
type Seccion = (typeof secciones)[number][0];

function Cuerpo({ actual, vista, decidir }: { actual: Seccion } & Entorno): ReactNode {
  if (actual === "Progreso") return <Progreso vista={vista} />;
  if (actual === "Revisión") return <RevisionDatos {...{ vista, decidir }} />;
  if (!aprobacionAplicable(vista))
    return (
      <section>
        <h2>{actual}</h2>
        <p className="vacio-motor">Revise y apruebe el conjunto antes de consultar el análisis.</p>
      </section>
    );
  if (actual === "Hechos") return <Hechos vista={vista} />;
  if (actual === "Contradicciones") return <Contradicciones vista={vista} />;
  if (actual === "Cuestiones") return <Cuestiones {...{ vista, decidir }} />;
  return <Dictamenes vista={vista} />;
}
export function PanelMotor({ vista, solicitar, pendiente, mensaje, error, refrescar }: Datos) {
  const [actual, elegir] = useState<Seccion>(
    vista.progreso.estado === "pendiente_aprobacion" ? "Revisión" : "Progreso",
  );
  const [aviso, informar] = useState("");
  function decidir(orden: AccionMotor) {
    if (pendiente) return;
    try {
      informar("");
      solicitar(prepararOrden(vista, orden));
    } catch {
      informar(
        "La decisión no coincide con la revisión. Compruebe la página y el intervalo seleccionado.",
      );
    }
  }
  return (
    <div className="motor">
      <header className="barra-motor">
        <a href={"/expedientes/" + vista.expediente_id} className="linea">
          <ArrowLeft size={17} /> Volver al expediente
        </a>
        <h1>{vista.titulo}</h1>
        <div className="etapa-motor">
          <span aria-live="polite">{etapas[vista.progreso.estado]}</span>
          {refrescar && (
            <button
              className="icono"
              aria-label="Actualizar"
              title="Actualizar"
              disabled={pendiente}
              onClick={refrescar}
            >
              <RefreshCw size={17} />
            </button>
          )}
        </div>
      </header>
      <div className="mesa-motor">
        <nav aria-label="Secciones del expediente">
          {secciones.map(([nombre, Icono]) => (
            <button
              key={nombre}
              className="linea"
              aria-current={actual === nombre ? "page" : undefined}
              onClick={() => {
                informar("");
                elegir(nombre);
              }}
            >
              <Icono size={18} />
              {nombre}
            </button>
          ))}
        </nav>
        <main id="contenido" tabIndex={-1} aria-busy={!!pendiente}>
          <p role="status" className="aviso-motor">
            {pendiente ? "Actualizando el expediente…" : mensaje}
          </p>
          {(aviso || error) && (
            <p role="alert" className="error">
              {aviso || error}
            </p>
          )}
          <fieldset className="contenido-motor" disabled={pendiente}>
            <legend className="solo-lector">{actual}</legend>
            <Cuerpo {...{ actual, vista, decidir }} />
          </fieldset>
        </main>
      </div>
    </div>
  );
}
