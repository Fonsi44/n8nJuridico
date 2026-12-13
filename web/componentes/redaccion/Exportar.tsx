import { useRef, useState } from "react";
import { z } from "zod";
import { ArrowDownToLine, FileText, FilePenLine } from "lucide-react";
import { Destinos } from "../integraciones/Destinos";
import { Copia, type EstadoCopia } from "./Copia";
import { Dialogo, useDialogo } from "../Dialogo";
import type { DocumentoEscrito, Escrito } from "../../lib/redaccion/escrito";

const error = z.object({ message: z.string() });
const etiquetas = { docx: "Word", pdf: "PDF" };
type Formato = keyof typeof etiquetas;
type Props = {
  id: string;
  escrito: Escrito;
  documento: DocumentoEscrito;
  ocupado: boolean;
  nube: EstadoCopia;
};

function guardar(datos: Blob, formato: Formato) {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(datos);
  enlace.download = "escrito." + formato;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
}
function detalle(n: number) {
  if (n === 0) return "Sin notas al pie";
  return n === 1 ? "1 nota al pie" : n + " notas al pie";
}

function useDescarga(id: string, escrito: Escrito) {
  const [aviso, avisar] = useState("");
  const [estado, anunciar] = useState("");
  const [pendiente, esperar] = useState(false);
  const actual = useRef<AbortController | null>(null);
  function limpiar() {
    actual.current?.abort();
    actual.current = null;
    avisar("");
    anunciar("");
    esperar(false);
  }
  async function descargar(formato: Formato) {
    if (actual.current) return;
    const control = new AbortController();
    actual.current = control;
    esperar(true);
    avisar("");
    anunciar("Preparando " + etiquetas[formato] + "…");
    try {
      const r = await fetch("/api/expedientes/" + id + "/exportar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ escrito, formato }),
        signal: control.signal,
      });
      if (!r.ok) {
        const fallo = error.parse(await r.json());
        if (control.signal.aborted) return;
        avisar(fallo.message);
        anunciar("");
        return;
      }
      const datos = await r.blob();
      if (control.signal.aborted) return;
      guardar(datos, formato);
      anunciar("Se ha iniciado la descarga de escrito." + formato + ".");
    } catch {
      if (control.signal.aborted) return;
      avisar("No se pudo preparar la descarga. Conserve el escrito y vuelva a intentarlo.");
      anunciar("");
    } finally {
      if (actual.current === control) {
        actual.current = null;
        esperar(false);
      }
    }
  }
  return { aviso, estado, pendiente, limpiar, descargar };
}

export function Exportar({ id, escrito, documento, ocupado, nube }: Props) {
  const ventana = useDialogo();
  const [medio, elegir] = useState("local");
  const [enCurso, ocupar] = useState(false);
  const destino = nube.editores.find((s) => s.servicio === medio);
  const { aviso, estado, pendiente, limpiar, descargar } = useDescarga(id, escrito);
  const apartados = documento.apartados.filter((a) => a.tramos.some((t) => t.texto.trim() || t.cita));
  return (
    <>
      <button
        className="boton primario"
        onClick={ventana.abrir}
        disabled={ocupado || enCurso || !apartados.length}
        aria-haspopup="dialog"
      >
        <ArrowDownToLine size={17} /> Exportar
      </button>
      <Dialogo
        titulo="Exportar escrito"
        referencia={ventana.referencia}
        clase={
          nube.editores.length ? "ventana-exportar cuenta-dialogo ventana-copia" : "ventana-exportar"
        }
        alCerrar={() => {
          limpiar();
          elegir("local");
        }}
      >
        {nube.editores.length > 0 && (
          <Destinos
            opciones={[{ nombre: "Descargar", servicio: "local" }, ...nube.editores]}
            valor={medio}
            elegir={elegir}
            ocupada={pendiente || enCurso}
          />
        )}
        {destino ? (
          <Copia
            id={id}
            documento={documento}
            estado={nube}
            destino={destino}
            ocupada={enCurso}
            ocupar={ocupar}
          />
        ) : (
          <>
            <div className="resumen-exportar">
              <h3>{documento.titulo}</h3>
              <p>
                {apartados.length === 1 ? "1 apartado" : apartados.length + " apartados"} ·{" "}
                {detalle(documento.notas.length)}
              </p>
            </div>
            <p className="alcance-exportar">
              Descargará el escrito tal como lo ve, incluidos los cambios sin guardar. Los documentos
              adjuntos quedan en el expediente.
            </p>
            <div className="formatos-escrito">
              <button disabled={pendiente} onClick={() => descargar("docx")}>
                <FilePenLine size={24} aria-hidden="true" />
                <span>
                  <strong>Exportar a Word</strong>
                  <small>Para seguir editando · .docx</small>
                </span>
                <ArrowDownToLine size={19} aria-hidden="true" />
              </button>
              <button disabled={pendiente} onClick={() => descargar("pdf")}>
                <FileText size={24} aria-hidden="true" />
                <span>
                  <strong>Exportar a PDF</strong>
                  <small>Para imprimir en A4 · .pdf</small>
                </span>
                <ArrowDownToLine size={19} aria-hidden="true" />
              </button>
            </div>
            <p role="status">{estado}</p>
            {aviso && (
              <p role="alert" className="error">
                {aviso}
              </p>
            )}
          </>
        )}
      </Dialogo>
    </>
  );
}
