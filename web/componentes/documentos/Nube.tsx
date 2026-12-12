"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CloudDownload, LockKeyhole, Users } from "lucide-react";
import { z } from "zod";
import type { Carpeta } from "@/lib/expedientes/contrato";
import { Dialogo, useDialogo } from "../Dialogo";
import { elegirDrive } from "./ImportarDrive";
import { elegirOneDrive } from "./ImportarOneDrive";

type Datos = { expediente: Carpeta; drive: boolean; onedrive: boolean; limite: number };
const servicios = {
  drive: { nombre: "Google Drive", ruta: "google/drive", dominio: "https://accounts.google.com" },
  onedrive: {
    nombre: "OneDrive personal",
    ruta: "microsoft/onedrive",
    dominio: "https://login.microsoftonline.com",
  },
};
type Servicio = keyof typeof servicios;
async function conectar(servicio: Servicio) {
  const { ruta, dominio } = servicios[servicio];
  const r = await fetch("/api/integraciones/" + ruta, { method: "POST" });
  if (!r.ok) return z.object({ message: z.string() }).parse(await r.json()).message;
  const { url } = z.object({ url: z.url() }).parse(await r.json());
  if (new URL(url).origin !== dominio) throw Error();
  location.assign(url);
  return "";
}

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

export function Nube({ expediente, drive, onedrive, limite }: Datos) {
  const router = useRouter();
  const ventana = useDialogo();
  const [servicio, elegir] = useState<Servicio>(drive ? "drive" : "onedrive");
  const [autorizado, confirmar] = useState(false);
  const [pendiente, esperar] = useState(false);
  const [aviso, avisar] = useState("");
  const Icono = expediente.compartido ? Users : LockKeyhole;
  const nombre = servicios[servicio].nombre;
  async function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!autorizado || pendiente) return;
    const titulo = String(new FormData(e.currentTarget).get("titulo")).trim() || null;
    esperar(true);
    ventana.cerrar();
    try {
      const archivo = await (servicio === "drive" ? elegirDrive() : elegirOneDrive());
      if (archivo === "conectar") return avisar(await conectar(servicio));
      if (!archivo) return;
      avisar(await importar(expediente, titulo, archivo));
      router.refresh();
    } catch (error) {
      avisar(
        error instanceof Error && error.message === "ventana"
          ? "Permita la ventana del selector de OneDrive y vuelva a intentarlo."
          : "No se pudo completar la importación. Revise la conexión con " +
              nombre +
              " y la lista de documentos.",
      );
    } finally {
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
        clase="cuenta-dialogo subir-documento"
        referencia={ventana.referencia}
        alCerrar={() => {
          confirmar(false);
          ventana.referencia.current?.querySelector("form")?.reset();
        }}
      >
        <form className="cuenta-formulario" onSubmit={guardar}>
          <p className="linea">
            <Icono size={17} />
            {expediente.compartido ? "Compartido con miembros asignados" : "Privado · Solo usted"}
          </p>
          <fieldset className="elegir-nube">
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
                        confirmar(false);
                      }}
                    />
                    {servicios[s].nombre}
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
          <label className="cuenta-campo">
            Título del documento (opcional)
            <input name="titulo" maxLength={120} autoComplete="off" />
            <span className="ayuda">Si lo deja vacío, se mostrará un identificador.</span>
          </label>
          <label className="uso-documento">
            <input
              type="checkbox"
              required
              checked={autorizado}
              onChange={(e) => confirmar(e.target.checked)}
            />
            <span>
              Es un documento público o propio, sin datos de terceros. Tengo permiso para incorporarlo.
            </span>
          </label>
          <button className="boton primario" disabled={!autorizado || pendiente}>
            Elegir en {nombre}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
