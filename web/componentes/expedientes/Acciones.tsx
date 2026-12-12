"use client";
import {
  useState,
  useRef,
  useOptimistic,
  useTransition,
  startTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { LockKeyhole, Plus, Users } from "lucide-react";
import { Dialogo, useDialogo } from "../Dialogo";
import {
  cambio,
  rutaExpediente,
  type Carpeta,
  type Expediente,
  type Cambio,
} from "../../lib/expedientes/contrato";
import { fecha } from "../../lib/fecha";

function useCambio(id: string) {
  const [error, avisar] = useState("");
  const tarea = useRef(false);
  const [pendiente, procesar] = useTransition();
  const router = useRouter();
  function aplicar(datos: Cambio, listo?: () => void) {
    if (tarea.current || pendiente) return;
    if (!cambio.safeParse(datos).success) {
      avisar("Revise los campos y vuelva a guardar.");
      return;
    }
    tarea.current = true;
    avisar("");
    procesar(async () => {
      try {
        const r = await fetch("/api" + rutaExpediente(id), {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(datos),
        });
        if (!r.ok) {
          const motivo = z.object({ message: z.string() }).safeParse(await r.json().catch(() => null));
          avisar(motivo.data?.message ?? "No se pudo guardar el cambio. Inténtelo de nuevo.");
          if (r.status === 409) router.refresh();
          return;
        }
        listo?.();
        router.refresh();
      } catch {
        avisar("No se pudo conectar. Compruebe la conexión y vuelva a guardar.");
      } finally {
        tarea.current = false;
      }
    });
  }
  return { error, pendiente, aplicar, limpiar: () => avisar("") };
}

export function Compartir({ ficha }: { ficha: Carpeta }) {
  const { referencia, abrir, cerrar } = useDialogo();
  const { aplicar, error, pendiente, limpiar } = useCambio(ficha.id);
  const privado = !ficha.compartido;
  const Icono = privado ? Users : LockKeyhole;
  const titulo = privado ? "Compartir" : "Hacer privado";
  if (!ficha.propio) return null;
  return (
    <>
      <button className="boton" onClick={abrir}>
        <Icono size={17} />
        {titulo}
      </button>
      <Dialogo referencia={referencia} titulo={titulo} alCerrar={limpiar} clase="decision-carpeta">
        <p>
          <strong>{ficha.nombre}</strong>
        </p>
        <p>
          {privado
            ? "Los miembros actuales y futuros de «" +
              ficha.despacho +
              "» podrán leer y añadir contenido al expediente, incluidos los documentos y las consultas guardadas."
            : "Los demás miembros de «" +
              ficha.despacho +
              "» perderán el acceso a este expediente. Se conserva el trabajo del equipo."}
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button
          className="boton primario"
          disabled={pendiente}
          onClick={() => aplicar({ accion: "compartir", compartido: privado }, cerrar)}
        >
          {privado ? "Compartir con el despacho" : "Dejar privado"}
        </button>
      </Dialogo>
    </>
  );
}

function Campos({ nota }: { nota: boolean }) {
  return nota ? (
    <label>
      Texto de la nota
      <textarea name="texto" maxLength={4000} rows={6} required />
    </label>
  ) : (
    <>
      <label>
        Descripción
        <input name="titulo" maxLength={200} required />
      </label>
      <label>
        Fecha de la tarea
        <input name="fecha" type="date" min="0001-01-01" max="9999-12-31" required />
      </label>
    </>
  );
}

export function Añadir({ ficha, clase }: { ficha: Carpeta; clase: "nota" | "tarea" }) {
  const { referencia, abrir, cerrar } = useDialogo();
  const { aplicar, error, pendiente, limpiar } = useCambio(ficha.id);
  const titulo = "Añadir " + clase;
  function guardar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formulario = e.currentTarget;
    const datos = new FormData(formulario);
    const compartidoEsperado = ficha.compartido;
    const contenido: Cambio =
      clase === "nota"
        ? { accion: "anotar", texto: String(datos.get("texto")), compartidoEsperado }
        : {
            accion: "tarea",
            titulo: String(datos.get("titulo")),
            fecha: String(datos.get("fecha")),
            compartidoEsperado,
          };
    aplicar(contenido, () => {
      formulario.reset();
      cerrar();
    });
  }
  return (
    <>
      <button className="accion" onClick={abrir}>
        <Plus size={16} /> {titulo}
      </button>
      <Dialogo referencia={referencia} titulo={titulo} alCerrar={limpiar}>
        <form onSubmit={guardar} className="nueva-aportacion">
          <p className="ayuda">
            {ficha.nombre} · {ficha.compartido ? "Compartido con " + ficha.despacho : "Privado"}
          </p>
          <Campos nota={clase === "nota"} />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="boton primario" disabled={pendiente}>
            Guardar {clase}
          </button>
        </form>
      </Dialogo>
    </>
  );
}
export function Tarea({ tarea, id }: { tarea: Expediente["tareas"][number]; id: string }) {
  const { aplicar, pendiente, error } = useCambio(id);
  const [hecha, marcar] = useOptimistic(tarea.hecha);
  function actualizar(valor: boolean) {
    startTransition(() => {
      marcar(valor);
      aplicar({ accion: "resolver", id: tarea.id, hecha: valor });
    });
  }
  return (
    <li>
      <label className="tarea">
        <input
          type="checkbox"
          checked={hecha}
          disabled={pendiente}
          onChange={(e) => actualizar(e.target.checked)}
        />
        <span>
          <span className="nombre-tarea">{tarea.titulo}</span>
          <time dateTime={tarea.fecha}>{fecha(tarea.fecha)}</time>
        </span>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}
export function Seccion({
  titulo,
  icono,
  accion,
  children,
  id,
}: {
  titulo: string;
  icono: ReactNode;
  accion?: ReactNode;
  children: ReactNode;
  id: string;
}) {
  return (
    <section className="apartado-asunto" tabIndex={-1} id={id} aria-label={titulo}>
      <header className="entre">
        <h2 className="linea">
          {icono}
          {titulo}
        </h2>
        {accion}
      </header>
      {children}
    </section>
  );
}
