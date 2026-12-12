"use client";
import { useState, useRef, type FormEvent } from "react";
import { EnlaceConexion } from "../integraciones/EnlaceConexion";
import { Destinos } from "../integraciones/Destinos";
import { useRouter } from "next/navigation";
import { FileCheck2, MailPlus, FileUp, LockKeyhole, Users } from "lucide-react";
import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { peso } from "@/lib/documentos/contrato";
import {
  fichaCorreo,
  rutaCorreos,
  identificadorMensaje,
  servicioCorreo,
  nombresCorreo,
  type ServicioCorreo,
} from "@/lib/correo/contrato";
import { Dialogo, useDialogo } from "../Dialogo";

type Datos = { expediente: Carpeta; limite: number; buzones: ServicioCorreo[] };
type Origen = "local" | ServicioCorreo;
type Seleccion = File | { servicio: ServicioCorreo; mensaje: string };
function ElegirMensaje({
  origen,
  valor,
  cambiar,
  pendiente,
}: {
  origen: ServicioCorreo;
  valor: string;
  cambiar: (m: string) => void;
  pendiente: boolean;
}) {
  const ayuda =
    origen === "gmail"
      ? "En Gmail, abra «Mostrar original» desde el menú del mensaje."
      : "En Outlook web, abra «Ver detalles del mensaje».";
  return (
    <>
      <label className="cuenta-campo">
        Identificador del mensaje
        <input
          value={valor}
          onChange={(e) => cambiar(e.currentTarget.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          inputMode="text"
          spellCheck={false}
          required
          maxLength={512}
          disabled={pendiente}
          aria-describedby="ayuda-id-correo"
        />
      </label>
      <p id="ayuda-id-correo" className="ayuda">
        {ayuda} Copie el valor de <b>Message-ID</b>, incluidos los signos &lt; y &gt;.
      </p>
      {valor.trim() && !identificadorMensaje.safeParse(valor).success && (
        <p className="error" role="status">
          Revise el identificador o descargue el archivo .eml.
        </p>
      )}
      <p className="ayuda aviso-motor">
        <span>
          Se importará un solo mensaje. El permiso permite leer todo el buzón. Revíselo en{" "}
          <EnlaceConexion servicio={origen} alAbrir={() => cambiar(valor)} />.
        </span>
      </p>
    </>
  );
}
function elegirOrigen(
  origen: Origen,
  archivo: File | undefined,
  entrada: string,
): Seleccion | undefined {
  if (origen === "local") return archivo;
  const mensaje = identificadorMensaje.safeParse(entrada).data;
  return mensaje ? { mensaje, servicio: origen } : undefined;
}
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
function local(e: Carpeta, archivo: File, titulo: string) {
  return fetch(rutaCorreos(e.id), {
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
}
async function enviar(e: Carpeta, seleccion: Seleccion, titulo: string) {
  const r =
    seleccion instanceof File
      ? await local(e, seleccion, titulo)
      : await fetch(rutaCorreos(e.id) + "/importar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...seleccion,
            titulo: titulo || null,
            accesoEsperado: e.acceso,
            compartidoEsperado: e.compartido,
            usoAutorizado: true,
            sinTerceros: true,
          }),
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
type ElegirOrigen = Selector & {
  origen: Origen;
  buzones: ServicioCorreo[];
  mensaje: string;
  cambiarOrigen: (v: string) => void;
  cambiarMensaje: (v: string) => void;
};
function Seleccionar({
  origen,
  buzones,
  mensaje,
  cambiarOrigen,
  cambiarMensaje,
  archivo,
  pendiente,
  limite,
  elegir,
}: ElegirOrigen) {
  return (
    <>
      {" "}
      {buzones.length > 0 && (
        <Destinos
          leyenda="Origen"
          opciones={["local" as const, ...buzones].map((servicio) => ({
            servicio,
            nombre: servicio === "local" ? ".eml" : nombresCorreo[servicio],
          }))}
          valor={origen}
          elegir={cambiarOrigen}
          ocupada={pendiente}
        />
      )}
      {origen === "local" ? (
        <ElegirArchivo {...{ archivo, pendiente, limite, elegir }} />
      ) : (
        <ElegirMensaje origen={origen} valor={mensaje} cambiar={cambiarMensaje} pendiente={pendiente} />
      )}
      <p className="ayuda">
        {origen === "local"
          ? "Descargue un mensaje de Gmail u Outlook en formato .eml. "
          : "Hasta " + limite + " MB. "}
        Se guardarán el original y hasta diez adjuntos PDF, DOCX, JPEG o PNG. Si uno falla, no se
        incorporará el correo.
      </p>
    </>
  );
}
export function ImportarCorreo({ expediente, limite, buzones }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const [archivo, fijar] = useState<File>();
  const [origen, cambiar] = useState<Origen>("local");
  const [mensaje, anotar] = useState("");
  const seleccion = elegirOrigen(origen, archivo, mensaje);
  function cambiarOrigen(valor: string) {
    elegir();
    anotar("");
    cambiar(servicioCorreo.safeParse(valor).data ?? "local");
  }
  function cambiarMensaje(valor: string) {
    anotar(valor);
    fallo("");
    aceptar(false);
  }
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
    if (!seleccion || !acepta || pendiente) return;
    const titulo = String(new FormData(e.currentTarget).get("titulo") ?? "").trim();
    esperar(true);
    fallo("");
    try {
      const r = await enviar(expediente, seleccion, titulo);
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
          cambiarOrigen("local");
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
        clase="cuenta-dialogo subir-documento importar-correo"
        referencia={ventana.referencia}
        titulo="Importar correo"
        alCerrar={() => {
          formulario.current?.reset();
          cambiarOrigen("local");
        }}
      >
        <form ref={formulario} className="cuenta-formulario" onSubmit={guardar}>
          <p className="linea">
            <Icono size={17} />
            {expediente.compartido ? "Compartido con " + expediente.despacho : "Privado · Solo usted"}
          </p>
          <Seleccionar
            {...{
              origen,
              buzones,
              mensaje,
              cambiarOrigen,
              cambiarMensaje,
              archivo,
              pendiente,
              limite,
              elegir,
            }}
          />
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
              disabled={!seleccion || pendiente}
              onChange={(e) => aceptar(e.currentTarget.checked)}
            />
            <span>
              Tengo permiso para incorporar el mensaje y los adjuntos. Son públicos o propios, sin datos
              de terceros.
            </span>
          </label>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="boton primario" disabled={!seleccion || !acepta || pendiente}>
            {pendiente ? "Guardando…" : "Incorporar al expediente"}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
