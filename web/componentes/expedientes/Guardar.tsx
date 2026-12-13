"use client";

import { FolderInput, FolderPlus, LockKeyhole, UsersRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { z } from "zod";
import { carpeta, rutaExpediente, type Carpeta } from "../../lib/expedientes/contrato";
import { Dialogo, useDialogo } from "../Dialogo";

type Consulta = { turno: string; expedientes: Carpeta[]; alGuardar: (carpeta: Carpeta) => void };
type Accion = Consulta | { turno?: never; expedientes: Carpeta[]; alGuardar?: never };
type Destino = { nombre: string } | Pick<Carpeta, "id" | "compartido" | "acceso">;
type Registro = { guardado: Carpeta } | { error: string; actual?: Carpeta };
const fallo = z.object({ message: z.string().trim().min(1), actual: carpeta.optional() });
const nuevo = "nuevo";

function falloDeGuardado(datos: unknown, estado: number) {
  const error = fallo.safeParse(datos);
  return {
    error: error.data?.message ?? "No se pudo guardar. Revise el expediente e inténtelo de nuevo.",
    actual: estado === 409 ? error.data?.actual : undefined,
  };
}

async function registrar(destino: Destino, turno?: string): Promise<Registro> {
  const crear = "nombre" in destino;
  const ruta = crear ? "/api/expedientes" : "/api/expedientes/" + encodeURIComponent(destino.id);
  const respuesta = await fetch(ruta, {
    method: crear ? "POST" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      crear
        ? { nombre: destino.nombre, turno }
        : {
            accion: "guardar",
            turno,
            compartidoEsperado: destino.compartido,
            accesoEsperado: destino.acceso,
          },
    ),
  });
  const datos: unknown = await respuesta.json().catch(() => null);
  if (respuesta.status !== (crear ? 201 : 200)) return falloDeGuardado(datos, respuesta.status);
  const resultado = carpeta.safeParse(datos);
  if (!resultado.success)
    return { error: "No pudimos confirmar el guardado. Revise sus expedientes antes de repetirlo." };
  return { guardado: resultado.data };
}

function Opciones({ expedientes }: { expedientes: Carpeta[] }) {
  const repeticiones = new Map<string, number>();
  for (const { nombre } of expedientes) repeticiones.set(nombre, (repeticiones.get(nombre) ?? 0) + 1);
  return (
    <>
      <option value="" disabled>
        Elija un expediente
      </option>
      <option value={nuevo}>Crear un expediente privado</option>
      {expedientes.map(({ id, nombre, compartido, despacho }) => (
        <option key={id} value={id}>
          {repeticiones.get(nombre) === 1
            ? nombre
            : `${nombre} · ${compartido ? "Compartido en " + despacho : "Privado"} · ${id.slice(0, 8)}`}
        </option>
      ))}
    </>
  );
}

function Alcance({ seleccion, turno }: { seleccion?: Carpeta; turno?: string }) {
  const compartido = seleccion?.compartido;
  const Icono = compartido ? UsersRound : LockKeyhole;
  return (
    <div className="guardar-alcance" role="status">
      <Icono size={18} aria-hidden="true" />
      <div>
        <strong>{compartido ? "Expediente compartido" : "Expediente privado"}</strong>
        <p>
          {compartido
            ? `Los miembros asignados de ${seleccion.despacho} podrán leer esta consulta.`
            : "Solo usted tiene acceso."}
        </p>
        {turno && (
          <p>
            Se guardará la pregunta con su respuesta o abstención y las fuentes disponibles. El resto de
            la conversación queda fuera.
          </p>
        )}
      </div>
    </div>
  );
}

type Campos = Pick<Accion, "turno" | "expedientes"> & {
  pendiente: boolean;
  error: string;
  enviar: (destino: Destino) => void;
};

function Confirmacion({
  destino,
  pendiente,
  turno,
}: Pick<Campos, "pendiente" | "turno"> & { destino: string }) {
  const crear = turno ? "Crear y guardar" : "Crear expediente";
  return (
    <button type="submit" className="boton primario" disabled={pendiente || !destino}>
      {pendiente ? "Guardando…" : destino === nuevo ? crear : "Guardar consulta"}
    </button>
  );
}

function Formulario({ turno, expedientes, pendiente, error, enviar }: Campos) {
  const id = useId();
  const [elegido, elegir] = useState("");
  const seleccion = expedientes.find((item) => item.id === elegido);
  const crear = !expedientes.length || elegido === nuevo;
  const destino = crear ? nuevo : (seleccion?.id ?? "");
  return (
    <form
      className="guardar-formulario"
      aria-busy={pendiente}
      onSubmit={(evento) => {
        evento.preventDefault();
        if (seleccion)
          return enviar({
            id: seleccion.id,
            compartido: seleccion.compartido,
            acceso: seleccion.acceso,
          });
        const nombre = String(new FormData(evento.currentTarget).get("nombre") ?? "").trim();
        if (crear && nombre) enviar({ nombre });
      }}
    >
      {expedientes.length > 0 && (
        <div>
          <label htmlFor={id}>Expediente</label>
          <select
            id={id}
            required
            value={destino}
            disabled={pendiente}
            onChange={(evento) => elegir(evento.target.value)}
          >
            <Opciones expedientes={expedientes} />
          </select>
        </div>
      )}
      {crear && (
        <div>
          <label htmlFor={id + "-nombre"}>Nombre del expediente</label>
          <input
            id={id + "-nombre"}
            name="nombre"
            autoComplete="off"
            maxLength={120}
            required
            pattern=".*\S.*"
            title="Escriba un nombre que no esté en blanco."
            readOnly={pendiente}
          />
        </div>
      )}
      {destino && <Alcance seleccion={seleccion} turno={turno} />}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <Confirmacion destino={destino} pendiente={pendiente} turno={turno} />
    </form>
  );
}

function Operacion({ turno, expedientes, alGuardar }: Accion) {
  const router = useRouter();
  const dialogo = useDialogo();
  const enCurso = useRef(false);
  const [abierto, mostrar] = useState(false);
  const [pendiente, esperar] = useState(false);
  const [error, avisar] = useState("");
  const [guardado, confirmar] = useState<Carpeta>();
  const titulo = turno ? "Guardar en el expediente" : "Nuevo expediente";
  const Icono = turno ? FolderInput : FolderPlus;

  function abrir() {
    if (enCurso.current) return;
    // Montar las opciones solo para el turno elegido, fuera del carril móvil.
    flushSync(() => {
      avisar("");
      mostrar(true);
    });
    dialogo.abrir();
    dialogo.referencia.current?.querySelector<HTMLElement>("select,input")?.focus();
  }
  async function enviar(destino: Destino) {
    if (enCurso.current) return;
    enCurso.current = true;
    esperar(true);
    avisar("");
    try {
      const resultado = await registrar(destino, turno);
      if ("error" in resultado) {
        // Actualiza el selector sin cerrar el diálogo ni confirmar la consulta como guardada.
        if (resultado.actual) alGuardar?.(resultado.actual);
        avisar(resultado.error);
        return;
      }
      dialogo.cerrar();
      if (alGuardar) {
        confirmar(resultado.guardado);
        alGuardar(resultado.guardado);
      } else {
        router.push(rutaExpediente(resultado.guardado.id));
      }
    } catch {
      avisar("Se interrumpió la conexión. Revise sus expedientes antes de repetir el guardado.");
    } finally {
      enCurso.current = false;
      esperar(false);
    }
  }
  return (
    <div className={turno ? "guardar-turno" : "guardar-nuevo"}>
      <button
        type="button"
        className={turno ? "boton" : "accion"}
        aria-haspopup="dialog"
        onClick={abrir}
        aria-disabled={pendiente}
      >
        <Icono size={18} aria-hidden="true" />
        {guardado ? "Guardar en otro expediente" : titulo}
      </button>
      {guardado && (
        <p role="status">
          Consulta guardada.{" "}
          <Link prefetch={false} href={rutaExpediente(guardado.id)}>
            Abrir {guardado.nombre}
          </Link>
        </p>
      )}
      {!abierto && error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {abierto &&
        createPortal(
          <Dialogo
            titulo={titulo}
            referencia={dialogo.referencia}
            clase="guardar-dialogo"
            alCerrar={() => {
              mostrar(false);
              avisar("");
            }}
          >
            <Formulario
              turno={turno}
              expedientes={expedientes}
              pendiente={pendiente}
              error={error}
              enviar={enviar}
            />
          </Dialogo>,
          document.body,
        )}
    </div>
  );
}

export function NuevoExpediente() {
  return <Operacion expedientes={[]} />;
}

export function Guardar({ turno, expedientes, alGuardar }: Consulta) {
  return <Operacion key={turno} turno={turno} expedientes={expedientes} alGuardar={alGuardar} />;
}
