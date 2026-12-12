"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, FileSearch, FolderOpen, FileX2, Paperclip } from "lucide-react";
import { cotejoOriginal, type CotejoOriginal, type TipoOriginal } from "@/lib/documentos/cotejo";
import { rutaExpediente } from "@/lib/expedientes/contrato";
import { Dialogo, useDialogo } from "../Dialogo";

type Referencia = { id: string; tipo: TipoOriginal; nombre: string };
const Accion = createContext<((r: Referencia) => void) | null>(null);
const fecha = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});
const numero = new Intl.NumberFormat("es-ES", { useGrouping: "always" });
const servicios = { drive: "Google Drive", onedrive: "OneDrive", gmail: "Gmail", outlook: "Outlook" };

function procedencia(tipo: TipoOriginal, via: CotejoOriginal["origenes"][number]) {
  if (via.servicio === "adjunto") return "Adjunto " + via.orden + " de «" + via.correo + "»";
  if (via.servicio === "local") return tipo === "correo" ? "Archivo .eml" : "Subida local";
  return servicios[via.servicio];
}

function Procedencias({ datos }: { datos: CotejoOriginal }) {
  const { origenes, adjuntos, creado, tipo } = datos;
  return (
    <section className="procedencias">
      <h3>Procedencia registrada</h3>
      <p className="ayuda">
        Incorporado el <time dateTime={creado}>{fecha.format(new Date(creado))}</time> (hora de Madrid).
      </p>
      {origenes.length === 0 && <p>No se registró la vía de entrada.</p>}
      {origenes.map((via, i) => (
        <p className="origen-copia" key={i}>
          <span>{procedencia(tipo, via)}</span>
          {via.importado !== creado && (
            <time className="ayuda" dateTime={via.importado}>
              {fecha.format(new Date(via.importado))}
            </time>
          )}
        </p>
      ))}
      {adjuntos !== null && (
        <p className="linea">
          <Paperclip aria-hidden="true" size={16} />
          {adjuntos === 1
            ? "1 adjunto comprobado"
            : adjuntos
              ? adjuntos + " adjuntos comprobados"
              : "Sin adjuntos"}
        </p>
      )}
    </section>
  );
}

const estados = {
  comparando: "Comparando la copia…",
  igual: "La copia coincide con el original guardado.",
  tamano: "Los archivos tienen un tamaño distinto.",
  huella: "Tienen el mismo tamaño y huellas distintas.",
  error: "No se pudo leer la copia. Vuelva a elegirla o compare la huella SHA-256 por otro medio.",
};
type Resultado = keyof typeof estados;

async function comparar(copia: File, original: CotejoOriginal): Promise<Resultado> {
  if (copia.size !== original.tamano) return "tamano";
  const hash = await crypto.subtle.digest("SHA-256", await copia.arrayBuffer());
  const texto = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return texto === original.sha256 ? "igual" : "huella";
}

function Comparador({ datos }: { datos: CotejoOriginal }) {
  const [estado, cambiar] = useState<Resultado>();
  const entrada = useRef<HTMLInputElement>(null);
  const negativo = estado === "tamano" || estado === "huella" || estado === "error";
  async function elegir(campo: HTMLInputElement) {
    const archivo = campo.files?.[0];
    campo.value = "";
    if (!archivo) return;
    cambiar("comparando");
    try {
      cambiar(await comparar(archivo, datos));
    } catch {
      cambiar("error");
    }
  }
  return (
    <div className="comparar-copia">
      <input
        hidden
        ref={entrada}
        type="file"
        aria-label="Copia para comparar"
        onChange={(e) => void elegir(e.currentTarget)}
      />
      <button
        type="button"
        className="boton primario"
        disabled={estado === "comparando"}
        onClick={() => {
          cambiar(undefined);
          entrada.current?.click();
        }}
      >
        <FolderOpen size={19} aria-hidden="true" />
        {estado ? "Elegir otra copia" : "Elegir una copia"}
      </button>
      <p role="status" className={estado ? (negativo ? "linea error" : "linea") : "solo-lector"}>
        {estado === "igual" && <Check size={20} aria-hidden="true" />}
        {negativo && <FileX2 size={20} aria-hidden="true" />}
        {estado && <strong>{estados[estado]}</strong>}
      </p>
      <p className="ayuda">
        La copia se compara en este dispositivo sin subirla. El cotejo comprueba si los archivos son
        iguales. No certifica autoría ni fecha.
      </p>
    </div>
  );
}

function Ficha({ datos, nombre }: { datos: CotejoOriginal; nombre: string }) {
  return (
    <div className="ficha-original">
      <header>
        <strong>{nombre}</strong>
        <p className="ayuda">
          {datos.tipo === "correo" ? "Mensaje completo .eml" : "Documento"} ·{" "}
          {numero.format(datos.tamano)} bytes
        </p>
      </header>
      <Procedencias datos={datos} />
      <details>
        <summary>Huella SHA-256</summary>
        <p translate="no" dir="ltr">
          {datos.sha256}
        </p>
      </details>
      <Comparador datos={datos} />
    </div>
  );
}

export function Cotejar(referencia: Referencia) {
  const abrir = useContext(Accion);
  if (!abrir) return null;
  return (
    <button
      type="button"
      className="accion"
      aria-haspopup="dialog"
      aria-label={"Cotejar " + referencia.tipo + " · " + referencia.nombre}
      onClick={() => abrir(referencia)}
    >
      <FileSearch size={17} aria-hidden="true" /> Cotejar
    </button>
  );
}

type Lectura = { nombre: string; datos: CotejoOriginal } | "error";
async function consultar(expediente: string, r: Referencia, signal: AbortSignal) {
  const url = "/api" + rutaExpediente(expediente) + "/cotejo/" + r.tipo + "/" + r.id;
  const respuesta = await fetch(url, { cache: "no-store", signal });
  if (!respuesta.ok) throw Error();
  const datos = cotejoOriginal.parse(await respuesta.json());
  if (datos.id !== r.id || datos.tipo !== r.tipo) throw Error();
  return datos;
}

export function CotejoDeOriginales({
  expediente,
  children,
}: {
  expediente: string;
  children: ReactNode;
}) {
  const dialogo = useDialogo();
  const carga = useRef<AbortController | null>(null);
  const [lectura, mostrar] = useState<Lectura>();
  useEffect(() => () => carga.current?.abort(), []);
  function cerrar() {
    carga.current?.abort();
    mostrar(undefined);
  }
  async function abrir(r: Referencia) {
    cerrar();
    const actual = new AbortController();
    carga.current = actual;
    dialogo.abrir();
    try {
      const datos = await consultar(
        expediente,
        r,
        AbortSignal.any([actual.signal, AbortSignal.timeout(20000)]),
      );
      if (!actual.signal.aborted) mostrar({ datos, nombre: r.nombre });
    } catch {
      if (!actual.signal.aborted) mostrar("error");
    }
  }
  return (
    <Accion value={abrir}>
      {children}
      <Dialogo
        titulo="Cotejar original"
        clase="cuenta-dialogo cotejo-original"
        referencia={dialogo.referencia}
        alCerrar={cerrar}
      >
        {lectura === "error" ? (
          <p role="alert" className="error">
            No se pudo comprobar el original. Revise el acceso al expediente y vuelva a intentarlo.
          </p>
        ) : lectura ? (
          <Ficha {...lectura} />
        ) : (
          <p role="status">Comprobando el original guardado…</p>
        )}
      </Dialogo>
    </Accion>
  );
}
