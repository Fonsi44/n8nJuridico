"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileUp, FileCheck2, LockKeyhole, Plus, Users } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import { rutaDocumentos, peso, fichaDocumento, nombreVisible } from "@/lib/documentos/contrato";
import type { Carpeta } from "@/lib/expedientes/contrato";

type Datos = { expediente: Carpeta; limite: number };
type Selector = {
  archivo?: File;
  seleccionar: (archivo?: File) => void;
  limite: number;
  pendiente: boolean;
};
function Archivo({ archivo, seleccionar, limite, pendiente }: Selector) {
  const entrada = useRef<HTMLInputElement>(null);
  const Icono = archivo ? FileCheck2 : FileUp;
  return (
    <div>
      <input
        type="file"
        hidden
        ref={entrada}
        accept=".pdf,.docx,.png,.jpeg,.jpg"
        aria-label="Archivo"
        onChange={(e) => seleccionar(e.currentTarget.files?.[0])}
      />
      <button
        className="seleccionar-documento"
        type="button"
        disabled={pendiente}
        onClick={() => entrada.current?.click()}
      >
        <Icono aria-hidden="true" size={27} />
        <span>{archivo ? "Cambiar archivo" : "Elegir archivo"}</span>
        <span className="ayuda" aria-live="polite">
          {archivo
            ? "Archivo seleccionado · " + peso(archivo.size)
            : "PDF, DOCX, PNG o JPEG · Hasta " + limite + " MB"}
        </span>
      </button>
    </div>
  );
}
async function enviar(ficha: Carpeta, archivo: File, titulo: string) {
  // El cuerpo contiene solo los bytes del original. No se serializa File.name.
  const respuesta = await fetch(rutaDocumentos(ficha.id), {
    method: "POST",
    body: archivo,
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Uso-Autorizado": "1",
      "X-Documento-Titulo": encodeURIComponent(titulo),
      "X-Version-Acceso": ficha.acceso,
      "X-Compartido-Esperado": ficha.compartido ? "1" : "0",
    },
  });
  const datos: unknown = await respuesta.json();
  if (!respuesta.ok) {
    const mensaje = datos && typeof datos === "object" && "message" in datos ? datos.message : null;
    if (typeof mensaje === "string") return { error: mensaje };
    throw Error();
  }
  const nombre = nombreVisible(fichaDocumento.parse(datos));
  return {
    aviso:
      respuesta.status === 201
        ? "Se guardó «" + nombre + "»."
        : "Ese archivo ya está guardado como «" + nombre + "».",
  };
}

export function Subir({ expediente, limite }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const formulario = useRef<HTMLFormElement>(null);
  const [archivo, elegir] = useState<File>();
  const [acepta, aceptar] = useState(false);
  const [error, fallo] = useState("");
  const [aviso, avisar] = useState("");
  const [pendiente, subiendo] = useState(false);
  const Icono = expediente.compartido ? Users : LockKeyhole;
  function seleccionar(f?: File) {
    const grande = f && f.size > limite * 1024 * 1024;
    fallo(grande ? "Elija un archivo de hasta " + limite + " MB." : "");
    aceptar(false);
    elegir(grande ? undefined : f);
  }
  function limpiar() {
    formulario.current?.reset();
    seleccionar();
  }
  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!archivo || pendiente || !acepta) return;
    const titulo = String(new FormData(e.currentTarget).get("titulo") ?? "").trim();
    subiendo(true);
    fallo("");
    try {
      const resultado = await enviar(expediente, archivo, titulo);
      if (resultado.error) {
        fallo(resultado.error);
        router.refresh();
        return;
      }
      avisar(resultado.aviso ?? "");
      ventana.cerrar();
      router.refresh();
    } catch {
      fallo("No se pudo confirmar la subida. Revise la lista antes de volver a intentarlo.");
    } finally {
      subiendo(false);
    }
  }
  return (
    <>
      <button
        className="accion"
        onClick={() => {
          avisar("");
          ventana.abrir();
        }}
        disabled={pendiente}
      >
        <Plus size={18} /> Subir documento
      </button>
      <span className={aviso ? "ayuda aviso-subida" : "solo-lector"} role="status">
        {aviso}
      </span>
      <Dialogo
        clase="cuenta-dialogo subir-documento"
        titulo="Subir documento"
        referencia={ventana.referencia}
        alCerrar={limpiar}
      >
        <form ref={formulario} className="cuenta-formulario" onSubmit={guardar}>
          <p className="linea">
            <Icono size={17} />
            {expediente.compartido ? "Compartido con " + expediente.despacho : "Privado · Solo usted"}
          </p>
          <Archivo {...{ seleccionar, archivo, limite, pendiente }} />
          <label className="cuenta-campo">
            Título del documento (opcional)
            <input name="titulo" maxLength={120} autoComplete="off" disabled={pendiente} />
            <span className="ayuda">
              Usaremos un identificador si lo deja vacío. El nombre del archivo no se guarda.
            </span>
          </label>
          <label className="uso-documento">
            <input
              type="checkbox"
              required
              checked={acepta}
              disabled={pendiente}
              onChange={(e) => aceptar(e.target.checked)}
            />
            <span>
              Es un documento público o propio, sin datos de terceros. Tengo permiso para incorporarlo.
            </span>
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="boton primario" disabled={!archivo || !acepta || pendiente}>
            {pendiente ? "Guardando…" : "Guardar documento"}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
