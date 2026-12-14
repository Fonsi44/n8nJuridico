"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserRound, UserRoundPlus } from "lucide-react";
import { z } from "zod";
import type { CambioDespacho, DatosDespacho } from "../../lib/cuenta/despacho";
import { Dialogo, useDialogo } from "../Dialogo";
import { CanjearInvitacion, formatoCodigo, InvitacionCreada, usePeticion } from "./Invitaciones";

type Props = Pick<DatosDespacho, "nombre" | "integrantes">;
type Integrante = Props["integrantes"][number];
const mensaje = z.object({ message: z.string() });

const invitacion = z.strictObject({ message: z.string().regex(formatoCodigo) });
const falloInvitacion = "No se pudo crear la invitación. Inténtelo más tarde.";
type CambioDirecto = Exclude<CambioDespacho, { accion: "incorporar" }>;

function solicitar(cambio: CambioDespacho, signal?: AbortSignal) {
  return fetch("/api/despacho", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cambio),
    signal,
  });
}

async function invitar(correo: string, signal: AbortSignal) {
  const respuesta = await solicitar({ accion: "incorporar", correo }, signal);
  if (respuesta.status !== 200) return null;
  const datos = invitacion.safeParse(await respuesta.json());
  return datos.success ? datos.data.message : null;
}

async function cambiar(cambio: CambioDirecto) {
  const respuesta = await solicitar(cambio);
  if (respuesta.ok) return "";
  const datos = mensaje.safeParse(await respuesta.json().catch(() => null));
  return datos.success ? datos.data.message : "No se pudo guardar el cambio. Inténtelo de nuevo.";
}

function useCambio() {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [error, avisar] = useState("");
  function enviar(cambio: CambioDirecto, completar: () => void) {
    avisar("");
    iniciar(async () => {
      try {
        const fallo = await cambiar(cambio);
        if (fallo) return avisar(fallo);
        completar();
        router.refresh();
      } catch {
        avisar("No se pudo conectar con Cotejo. Revise la conexión e inténtelo de nuevo.");
      }
    });
  }
  return { pendiente, enviar, error, limpiar: () => avisar("") };
}

type Anuncio = { anunciar: (s: string) => void };

function Nombre({ nombre, anunciar }: Anuncio & { nombre: string }) {
  const { pendiente, enviar, error } = useCambio();
  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const valor = String(new FormData(evento.currentTarget).get("dato")).trim();
    anunciar("");
    enviar({ accion: "renombrar", nombre: valor }, () => anunciar("Nombre guardado."));
  }
  return (
    <form
      className="campo-despacho"
      method="post"
      onSubmit={guardar}
      aria-label="Identidad del despacho"
    >
      <label>
        Nombre del despacho
        <input
          name="dato"
          key={nombre}
          defaultValue={nombre}
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
          readOnly={pendiente}
          required
        />
      </label>
      <button className="boton" disabled={pendiente}>
        Guardar nombre
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

function CrearInvitacion({ anunciar }: Anuncio) {
  const [codigo, mostrar] = useState<string | null>(null);
  const [error, avisar] = useState("");
  const boton = useRef<HTMLButtonElement>(null);
  const { pendiente, enviar } = usePeticion(() => mostrar(null));

  function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const correo = String(new FormData(formulario).get("correo")).trim();
    mostrar(null);
    anunciar("");
    avisar("");
    void enviar(
      (signal) => invitar(correo, signal),
      (valor) => {
        if (!valor) return avisar(falloInvitacion);
        formulario.reset();
        mostrar(valor);
      },
      () => avisar(falloInvitacion),
    );
  }

  function cerrar() {
    mostrar(null);
    boton.current?.focus();
  }

  return (
    <>
      <form className="campo-despacho" method="post" onSubmit={crear} aria-label="Crear invitación">
        <label>
          Correo del miembro
          <input
            name="correo"
            type="email"
            autoComplete="off"
            spellCheck={false}
            maxLength={254}
            readOnly={pendiente}
            required
          />
        </label>
        <button ref={boton} className="boton primario" aria-haspopup="dialog" disabled={pendiente}>
          <UserRoundPlus size={18} aria-hidden="true" />
          Crear invitación
        </button>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>
      {codigo && <InvitacionCreada codigo={codigo} alCerrar={cerrar} />}
    </>
  );
}

export function Equipo({ nombre, integrantes }: Props) {
  const [seleccion, elegir] = useState<Integrante | null>(null);
  const [aviso, anunciar] = useState("");
  const dialogo = useDialogo();
  const lista = useRef<HTMLHeadingElement>(null);
  const { pendiente, enviar, error, limpiar } = useCambio();
  function confirmar(persona: Integrante) {
    limpiar();
    elegir(persona);
    dialogo.abrir();
  }
  function retirar() {
    if (!seleccion) return;
    anunciar("");
    enviar({ accion: "retirar", miembro: seleccion.id }, () => {
      dialogo.cerrar();
      anunciar("Acceso retirado.");
      lista.current?.focus();
    });
  }
  return (
    <>
      <header>
        <h1>{nombre}</h1>
        <Nombre nombre={nombre} anunciar={anunciar} />
      </header>
      <section>
        <h2 ref={lista} tabIndex={-1}>
          Equipo
        </h2>
        <p className="ayuda">
          Se genera un código de un solo uso para que la persona lo acepte con su cuenta
        </p>
        <CrearInvitacion anunciar={anunciar} />
        <CanjearInvitacion />
        <ul className="miembros-despacho">
          {integrantes.map((persona) => (
            <li key={persona.id}>
              <UserRound aria-hidden="true" size={20} />
              <div>
                <strong>{persona.correo}</strong>
                <span className="ayuda">{persona.rol === "titular" ? "Titular" : "Miembro"}</span>
              </div>
              {persona.rol === "miembro" && (
                <button
                  className="accion"
                  aria-label={"Retirar a " + persona.correo}
                  aria-haspopup="dialog"
                  disabled={pendiente}
                  onClick={() => confirmar(persona)}
                >
                  Retirar
                </button>
              )}
            </li>
          ))}
        </ul>
        <Dialogo
          titulo="Retirar el acceso"
          referencia={dialogo.referencia}
          clase="baja-despacho"
          alCerrar={() => elegir(null)}
        >
          <p>¿Quiere retirar a {seleccion?.correo} del despacho?</p>
          <p>
            Perderá el acceso a los expedientes compartidos. Las notas que haya escrito se
            conservarán.
          </p>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="linea">
            <button className="boton" onClick={dialogo.cerrar}>
              Cancelar
            </button>
            <button className="boton primario" onClick={retirar} disabled={pendiente}>
              Retirar acceso
            </button>
          </div>
        </Dialogo>
        <p className="solo-lector" role="status">
          {aviso}
        </p>
      </section>
    </>
  );
}
