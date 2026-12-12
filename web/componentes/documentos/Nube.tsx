"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { EnlaceConexion } from "../integraciones/EnlaceConexion";
import { IconoServicio } from "../integraciones/IconoServicio";
import { MarcaProveedor } from "../integraciones/MarcaProveedor";
import { useRouter } from "next/navigation";
import { CloudDownload, LockKeyhole, Users } from "lucide-react";
import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { Dialogo, useDialogo } from "../Dialogo";
import { elegirDrive } from "./ImportarDrive";
import { elegirOneDrive } from "./ImportarOneDrive";

type Datos = { expediente: Carpeta; drive: boolean; onedrive: boolean; limite: number };
const servicios = {
  drive: { nombre: "Google Drive", seleccionar: elegirDrive },
  onedrive: { nombre: "OneDrive personal", seleccionar: elegirOneDrive },
};
type Servicio = keyof typeof servicios;

async function importar(
  e: Carpeta,
  titulo: string | null,
  archivo: { archivo: string } | { disco: string; elemento: string },
) {
  const destino = "archivo" in archivo ? "google-drive" : "onedrive";
  const r = await fetch("/api/expedientes/" + e.id + "/importar/" + destino, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...archivo,
      titulo,
      compartidoEsperado: e.compartido,
      accesoEsperado: e.acceso,
      usoAutorizado: true,
      sinTerceros: true,
    }),
  });
  if (r.status === 201) return "Se guardó una copia cifrada en el expediente.";
  if (r.status === 200) return "El documento ya estaba guardado. Se ha registrado su procedencia.";
  return z.object({ message: z.string() }).parse(await r.json()).message;
}

function Permiso({
  servicio,
  error,
  pendiente,
  alAbrir,
}: {
  servicio: Servicio;
  error: string;
  pendiente: boolean;
  alAbrir: () => void;
}) {
  if (pendiente) return <p role="status">Comprobando el permiso de {servicios[servicio].nombre}…</p>;
  return (
    <div className="ayuda revision-nube">
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <p>
        {error ? "Abra " : "Revise el permiso en "}
        <EnlaceConexion {...{ servicio, alAbrir }} />
        {error ? " y vuelva aquí para elegir el archivo." : "."}
      </p>
    </div>
  );
}

export function Nube({ expediente, drive, onedrive, limite }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const [servicio, elegir] = useState<Servicio>(drive ? "drive" : "onedrive");
  const [autorizado, confirmar] = useState(false);
  const [pendiente, esperar] = useState(false);
  const [aviso, avisar] = useState("");
  const [error, fallo] = useState("");
  const espera = useRef<AbortController | null>(null);
  useEffect(() => () => espera.current?.abort(), []);
  const Icono = expediente.compartido ? Users : LockKeyhole;
  const nombre = servicios[servicio].nombre;
  function reiniciar() {
    espera.current?.abort();
    confirmar(false);
    fallo("");
    ventana.referencia.current?.querySelector("form")?.reset();
  }
  function presentar() {
    if (!ventana.referencia.current?.open) return false;
    // Ceder el foco al selector oficial solo cuando se ha obtenido el permiso.
    espera.current = null;
    ventana.cerrar();
    return true;
  }
  function mostrarError(e: unknown) {
    const mensaje =
      e instanceof Error && e.message === "ventana"
        ? "Permita la ventana del selector de OneDrive y vuelva a intentarlo."
        : "No se pudo completar la importación. Revise la conexión con " +
          nombre +
          " y la lista de documentos.";
    if (ventana.referencia.current?.open) fallo(mensaje);
    else avisar(mensaje);
  }
  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!autorizado || pendiente) return;
    const titulo = String(new FormData(e.currentTarget).get("titulo")).trim() || null;
    const control = new AbortController();
    espera.current = control;
    fallo("");
    confirmar(false);
    esperar(true);
    try {
      const signal = AbortSignal.any([control.signal, AbortSignal.timeout(20000)]);
      const archivo = await servicios[servicio].seleccionar(signal, presentar);
      if (control.signal.aborted || !archivo) return;
      if (archivo === "conectar") {
        fallo("Falta el permiso de " + nombre + ".");
        return;
      }
      avisar(await importar(expediente, titulo, archivo));
      router.refresh();
    } catch (error) {
      if (!control.signal.aborted) mostrarError(error);
    } finally {
      espera.current = null;
      esperar(false);
    }
  }
  return (
    <>
      <button
        className="accion"
        type="button"
        disabled={pendiente}
        onClick={() => {
          avisar("");
          confirmar(false);
          ventana.abrir();
        }}
      >
        <CloudDownload size={18} />
        {pendiente ? "Importando…" : "Importar de la nube"}
      </button>
      <span className={aviso ? "ayuda aviso-subida" : "solo-lector"} role="status">
        {aviso}
      </span>
      <Dialogo
        titulo="Importar de la nube"
        clase="cuenta-dialogo elegir-servicio"
        referencia={ventana.referencia}
        alCerrar={reiniciar}
      >
        <form className="cuenta-formulario" onSubmit={guardar}>
          <p className="linea">
            <Icono size={17} />
            {expediente.compartido ? "Compartido con miembros asignados" : "Privado · Solo usted"}
          </p>
          <fieldset className="elegir-nube" disabled={pendiente}>
            <legend className="solo-lector">Servicio de origen</legend>
            {(["drive", "onedrive"] as const).map(
              (s) =>
                (s === "drive" ? drive : onedrive) && (
                  <label key={s}>
                    <input
                      type="radio"
                      name="servicio"
                      checked={s === servicio}
                      onChange={() => {
                        elegir(s);
                        fallo("");
                        confirmar(false);
                      }}
                    />
                    <IconoServicio servicio={s} />
                    <span>{servicios[s].nombre}</span>
                  </label>
                ),
            )}
          </fieldset>
          <p className="ayuda">
            {servicio === "drive"
              ? "Google permite acceder a los archivos que elija en su selector."
              : "Microsoft solicita permiso de lectura de todos sus archivos personales. Cotejo solo copia el que elija."}{" "}
            PDF, DOCX, PNG o JPEG de hasta {limite} MB.
          </p>
          <Permiso {...{ servicio, error, pendiente }} alAbrir={() => confirmar(false)} />
          <label className="cuenta-campo">
            Título del documento (opcional)
            <input name="titulo" maxLength={120} autoComplete="off" disabled={pendiente} />
            <span className="ayuda">Si lo deja vacío, se mostrará un identificador.</span>
          </label>
          <label className="uso-documento">
            <input
              type="checkbox"
              disabled={pendiente}
              required
              checked={autorizado}
              onChange={(e) => confirmar(e.target.checked)}
            />
            <span>
              Es un documento público o propio, sin datos de terceros. Tengo permiso para incorporarlo.
            </span>
          </label>
          <button
            className="boton primario elegir-archivo"
            disabled={!autorizado || pendiente}
            title={servicio === "drive" ? "Elegir en Google Drive" : undefined}
          >
            {servicio === "drive" && <MarcaProveedor marca="google-drive" />}
            Elegir en {nombre}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
