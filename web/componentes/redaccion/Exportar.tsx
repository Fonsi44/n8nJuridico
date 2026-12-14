import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { ErrorDeImpresion, vistaEscrito } from "../../lib/redaccion/impresion";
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

function guardar(datos: Blob, formato: Formato, paraFirma = false) {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(datos);
  enlace.download = paraFirma ? "escrito-para-firmar.pdf" : "escrito." + formato;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
}
function detalle(n: number) {
  if (n === 0) return "Sin notas al pie";
  return n === 1 ? "1 nota al pie" : n + " notas al pie";
}

function validarPdf(r: Response) {
  const tipo = r.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (r.status !== 200 || tipo !== "application/pdf") throw Error();
}

async function leerRespuesta(r: Response, paraFirma: boolean) {
  if (!r.ok) return error.parse(await r.json()).message;
  if (paraFirma) validarPdf(r);
  const datos = await r.blob();
  if (paraFirma && !datos.size) throw Error();
  return datos;
}

type Ventana = RefObject<HTMLDialogElement | null>;
type Descarga = {
  ventana: Ventana;
  sesion: AbortSignal;
  esperar: (pendiente: boolean) => void;
};
function useDescarga(id: string, escrito: Escrito, { ventana, sesion, esperar }: Descarga) {
  const [aviso, avisar] = useState("");
  const [estado, anunciar] = useState("");
  const actual = useRef<AbortController | null>(null);
  useLayoutEffect(
    () => () => {
      actual.current?.abort();
      esperar(false);
    },
    [esperar],
  );
  function limpiar() {
    actual.current?.abort();
    actual.current = null;
    avisar("");
    anunciar("");
    esperar(false);
  }
  const disponible = () => !sesion.aborted && !actual.current && ventana.current?.open;
  async function descargar(formato: Formato, paraFirma = false) {
    if (!disponible()) return;
    const control = new AbortController();
    actual.current = control;
    const signal = AbortSignal.any([sesion, control.signal]);
    const vigente = () => !signal.aborted && actual.current === control && ventana.current?.open;
    esperar(true);
    avisar("");
    anunciar("Preparando " + etiquetas[formato] + "…");
    try {
      const r = await fetch("/api/expedientes/" + id + "/exportar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ escrito, formato }),
        signal,
      });
      if (!vigente()) return;
      const datos = await leerRespuesta(r, paraFirma);
      if (!vigente()) return;
      if (typeof datos === "string") {
        avisar(datos);
        anunciar("");
        return;
      }
      guardar(datos, formato, paraFirma);
      anunciar(
        paraFirma
          ? "Se ha iniciado la descarga del PDF sin firmar."
          : "Se ha iniciado la descarga de escrito." + formato + ".",
      );
    } catch {
      if (!vigente()) return;
      avisar("No se pudo preparar la descarga. Conserve el escrito y vuelva a intentarlo.");
      anunciar("");
    } finally {
      if (vigente()) {
        actual.current = null;
        esperar(false);
      }
    }
  }
  return { aviso, estado, limpiar, descargar };
}

function vista(documento: DocumentoEscrito) {
  try {
    return vistaEscrito(documento);
  } catch (e) {
    if (e instanceof ErrorDeImpresion) return e.message;
    throw e;
  }
}
function Revision({
  partes,
  volver,
  confirmar,
  pendiente,
}: {
  partes: ReturnType<typeof vista>;
  volver: () => void;
  confirmar: () => void;
  pendiente: boolean;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    titulo.current?.focus();
  }, []);
  return (
    <>
      <h3 ref={titulo} tabIndex={-1}>
        PDF sin firmar
      </h3>
      {typeof partes === "string" ? (
        <p role="alert" className="error">
          {partes}
        </p>
      ) : (
        <>
          <p className="alcance-exportar">
            Está revisando el texto, incluidos los cambios sin guardar. Se excluyen los adjuntos. La
            fecha de la copia puede cambiar al exportar. Compruebe las referencias y la fecha en el
            PDF descargado antes de firmarlo.
          </p>
          <section
            className="prueba-copia"
            aria-label="Texto y referencias"
            tabIndex={0}
            style={{ overflowWrap: "anywhere" }}
          >
            {partes.map((p, i) => (
              <div key={i}>
                {p.tipo === "titulo" || p.tipo === "apartado" ? (
                  <strong>{p.texto}</strong>
                ) : (
                  <p>{p.texto}</p>
                )}
                {p.nota && (
                  <p className="ayuda">
                    {p.nota.numero}. {p.nota.referencia}
                  </p>
                )}
              </div>
            ))}
          </section>
          <p className="alcance-exportar">
            El PDF se descarga sin firma. Ábralo en AutoFirma, revíselo, fírmelo con su certificado
            y valide el resultado antes de entregarlo.
          </p>
        </>
      )}
      <div className="formatos-escrito">
        <button onClick={volver}>Volver</button>
        {typeof partes !== "string" && (
          <button disabled={pendiente} onClick={confirmar}>
            Confirmar y descargar PDF sin firmar
          </button>
        )}
      </div>
    </>
  );
}

type Local = Descarga & {
  id: string;
  escrito: Escrito;
  documento: DocumentoEscrito;
  apartados: number;
  bloqueado: boolean;
};
function Local({ id, escrito, documento, apartados, bloqueado, ...descarga }: Local) {
  const { aviso, estado, limpiar, descargar } = useDescarga(id, escrito, descarga);
  const [revision, revisar] = useState(false);
  const preparar = useRef<HTMLButtonElement>(null);
  const recuperar = useRef(false);
  useLayoutEffect(() => {
    if (!revision && recuperar.current) {
      preparar.current?.focus();
      recuperar.current = false;
    }
  }, [revision]);
  function volver() {
    limpiar();
    recuperar.current = true;
    revisar(false);
  }
  return (
    <>
      {revision ? (
        <Revision
          partes={vista(documento)}
          volver={volver}
          confirmar={() => descargar("pdf", true)}
          pendiente={bloqueado}
        />
      ) : (
        <>
          <div className="resumen-exportar">
            <h3>{documento.titulo}</h3>
            <p>
              {apartados === 1 ? "1 apartado" : apartados + " apartados"} ·{" "}
              {detalle(documento.notas.length)}
            </p>
          </div>
          <p className="alcance-exportar">
            Descargará el escrito tal como lo ve, incluidos los cambios sin guardar. Los documentos
            adjuntos quedan en el expediente.
          </p>
          <div className="formatos-escrito">
            <button disabled={bloqueado} onClick={() => descargar("docx")}>
              <FilePenLine size={24} aria-hidden="true" />
              <span>
                <strong>Exportar a Word</strong>
                <small>Para seguir editando · .docx</small>
              </span>
              <ArrowDownToLine size={19} aria-hidden="true" />
            </button>
            <button disabled={bloqueado} onClick={() => descargar("pdf")}>
              <FileText size={24} aria-hidden="true" />
              <span>
                <strong>Exportar a PDF</strong>
                <small>Para imprimir en A4 · .pdf</small>
              </span>
              <ArrowDownToLine size={19} aria-hidden="true" />
            </button>
            <button
              ref={preparar}
              disabled={bloqueado}
              onClick={() => {
                limpiar();
                revisar(true);
              }}
            >
              <FilePenLine size={24} aria-hidden="true" />
              <span>
                <strong>Preparar para AutoFirma</strong>
              </span>
            </button>
          </div>
        </>
      )}
      <p role="status">{estado}</p>
      {aviso && (
        <p role="alert" className="error">
          {aviso}
        </p>
      )}
    </>
  );
}

type Opciones = Props & {
  ventana: Ventana;
  sesion: AbortSignal;
  apartados: number;
  enCurso: boolean;
  ocupar: (valor: boolean) => void;
};
function Opciones({
  id,
  escrito,
  documento,
  nube,
  ocupado,
  ventana,
  sesion,
  apartados,
  enCurso,
  ocupar,
}: Opciones) {
  const [medio, elegir] = useState("local");
  const [pendiente, esperar] = useState(false);
  const destino = nube.editores.find((s) => s.servicio === medio);
  const operacion = pendiente || enCurso;
  const bloqueado = operacion || ocupado || !apartados;
  // Solo la preparación local depende de estos valores. El selector y la
  // copia conservan su instancia al pasar de un servicio a otro.
  const clave =
    medio === "local"
      ? JSON.stringify([
          id,
          [
            escrito.titulo,
            escrito.plantilla,
            escrito.apartados.map((a) => a.map(({ texto, cita }) => ({ texto, cita }))),
          ],
          vista(documento),
          ocupado,
          nube.acceso,
          nube.compartido,
          nube.version,
        ])
      : null;
  return (
    <>
      {nube.editores.length > 0 && (
        <Destinos
          opciones={[{ nombre: "Descargar", servicio: "local" }, ...nube.editores]}
          valor={medio}
          elegir={elegir}
          ocupada={operacion}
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
        medio === "local" && (
          <Local
            key={clave}
            {...{ id, escrito, documento, apartados, bloqueado, ventana, sesion, esperar }}
          />
        )
      )}
    </>
  );
}

export function Exportar(props: Props) {
  const { documento, ocupado, nube } = props;
  const ventana = useDialogo();
  const [enCurso, ocupar] = useState(false);
  const [sesion, mostrar] = useState<{ numero: number; control: AbortController } | null>(null);
  const numero = useRef(0);
  const apartados = documento.apartados.filter((a) =>
    a.tramos.some((t) => t.texto.trim() || t.cita),
  );
  return (
    <>
      <button
        className="boton primario"
        onClick={() => {
          // El evento close anterior puede llegar después de showModal().
          sesion?.control.abort();
          mostrar({ numero: ++numero.current, control: new AbortController() });
          ventana.abrir();
        }}
        disabled={ocupado || enCurso || !apartados.length}
        aria-haspopup="dialog"
      >
        <ArrowDownToLine size={17} /> Exportar
      </button>
      <Dialogo
        titulo="Exportar escrito"
        referencia={ventana.referencia}
        clase={
          nube.editores.length
            ? "ventana-exportar cuenta-dialogo ventana-copia"
            : "ventana-exportar"
        }
        alCerrar={() => {
          if (ventana.referencia.current?.open) return;
          sesion?.control.abort();
          mostrar(null);
        }}
      >
        {sesion && (
          <Opciones
            key={sesion.numero}
            {...props}
            ventana={ventana.referencia}
            apartados={apartados.length}
            sesion={sesion.control.signal}
            enCurso={enCurso}
            ocupar={ocupar}
          />
        )}
      </Dialogo>
    </>
  );
}
