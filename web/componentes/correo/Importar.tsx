"use client";
import { useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, MailPlus, FileUp, LockKeyhole, Users } from "lucide-react";
import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { peso } from "@/lib/documentos/contrato";
import { fichaCorreo, rutaCorreos } from "@/lib/correo/contrato";
import { Dialogo, useDialogo } from "../Dialogo";

type Datos = { expediente: Carpeta; limite: number };
type Selector = { archivo?: File; limite: number; pendiente: boolean; elegir: (a?: File) => void };
function ElegirArchivo({ archivo, limite, pendiente, elegir }: Selector) {
  const entrada = useRef<HTMLInputElement>(null);
  const Icono = archivo ? FileCheck2 : FileUp;
  return (
    <div>
      <input
        ref={entrada}
        type="file"
        accept=".eml,message/rfc822"
        hidden
        aria-label="Archivo de correo"
        onChange={(e) => elegir(e.currentTarget.files?.[0])}
      />
      <button
        className="seleccionar-documento"
        type="button"
        disabled={pendiente}
        onClick={() => entrada.current?.click()}
      >
        <Icono size={27} />
        <span>{archivo ? "Cambiar mensaje" : "Elegir mensaje .eml"}</span>
        <span className="ayuda" aria-live="polite">
          {archivo
            ? "Mensaje seleccionado · " + peso(archivo.size)
            : "Un mensaje con sus adjuntos · Hasta " + limite + " MB"}
        </span>
      </button>
    </div>
  );
}
async function enviar(e: Carpeta, archivo: File, titulo: string) {
  const r = await fetch(rutaCorreos(e.id), {
    method: "POST",
    headers: {
      "Content-Type": "message/rfc822",
      "X-Uso-Autorizado": "1",
      "X-Sin-Terceros": "1",
      "X-Version-Acceso": e.acceso,
      "X-Compartido-Esperado": e.compartido ? "1" : "0",
      "X-Correo-Titulo": encodeURIComponent(titulo),
    },
    body: archivo,
  });
  const datos: unknown = await r.json();
  if (!r.ok) return { error: z.object({ message: z.string() }).parse(datos).message };
  fichaCorreo.parse(datos);
  return {
    aviso:
      r.status === 201
        ? "Correo incorporado con sus adjuntos compatibles."
        : "El correo ya estaba en este expediente.",
  };
}
export function ImportarCorreo({ expediente, limite }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const [archivo, fijar] = useState<File>();
  const [acepta, aceptar] = useState(false);
  const [aviso, avisar] = useState("");
  const [error, fallo] = useState("");
  const [pendiente, esperar] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);
  const Icono = expediente.compartido ? Users : LockKeyhole;
  function elegir(a?: File) {
    const grande = a && a.size > limite * 1024 * 1024;
    fallo(grande ? "El mensaje con sus adjuntos supera el límite de " + limite + " MB." : "");
    fijar(grande ? undefined : a);
    aceptar(false);
  }
  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!archivo || !acepta || pendiente) return;
    const titulo = String(new FormData(e.currentTarget).get("titulo") ?? "").trim();
    esperar(true);
    fallo("");
    try {
      const r = await enviar(expediente, archivo, titulo);
      if (r.error) {
        fallo(r.error);
        router.refresh();
        return;
      }
      avisar(r.aviso ?? "");
      ventana.cerrar();
      router.refresh();
    } catch {
      fallo("No se pudo confirmar la importación. Revise la lista de correo antes de reintentar.");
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
          formulario.current?.reset();
          elegir();
          avisar("");
          ventana.abrir();
        }}
      >
        <MailPlus size={17} />
        Importar correo
      </button>
      <span role="status" className={aviso ? "ayuda aviso-subida" : "solo-lector"}>
        {aviso}
      </span>
      <Dialogo
        clase="cuenta-dialogo subir-documento"
        referencia={ventana.referencia}
        titulo="Importar correo"
        alCerrar={() => {
          formulario.current?.reset();
          elegir();
        }}
      >
        <form ref={formulario} className="cuenta-formulario" onSubmit={guardar}>
          <p className="linea">
            <Icono size={17} />
            {expediente.compartido ? "Compartido con " + expediente.despacho : "Privado · Solo usted"}
          </p>
          <ElegirArchivo {...{ archivo, pendiente, limite, elegir }} />
          <p className="ayuda">
            Descargue un mensaje de Gmail u Outlook en formato .eml. Se guardarán el original y hasta
            diez adjuntos PDF, DOCX, JPEG o PNG. Si uno falla, no se incorporará el correo.
          </p>
          <label className="cuenta-campo">
            Título del correo (opcional)
            <input name="titulo" maxLength={120} autoComplete="off" disabled={pendiente} />
            <span className="ayuda">Si lo deja en blanco, verá un identificador en la lista.</span>
          </label>
          <label className="uso-documento">
            <input
              type="checkbox"
              required
              checked={acepta}
              disabled={!archivo || pendiente}
              onChange={(e) => aceptar(e.currentTarget.checked)}
            />
            <span>
              El mensaje y sus adjuntos son públicos o propios, sin datos de terceros. Tengo permiso para
              incorporarlos.
            </span>
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="boton primario" disabled={!archivo || !acepta || pendiente}>
            {pendiente ? "Guardando…" : "Incorporar al expediente"}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
