"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { UserRound, UserRoundPlus } from "lucide-react";
import { z } from "zod";
import type { CambioDespacho, DatosDespacho } from "../../lib/cuenta/despacho";
import { Dialogo, useDialogo } from "../Dialogo";

type Props = Pick<DatosDespacho, "nombre" | "integrantes">;
type Integrante = Props["integrantes"][number];
const mensaje = z.object({ message: z.string() });

async function solicitar(cambio: CambioDespacho) {
  const respuesta = await fetch("/api/despacho", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cambio),
  });
  if (respuesta.ok) return "";
  const datos = mensaje.safeParse(await respuesta.json().catch(() => null));
  return datos.success ? datos.data.message : "No se pudo guardar el cambio. Inténtelo de nuevo.";
}

function useCambio() {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  const [error, avisar] = useState("");
  function enviar(cambio: CambioDespacho, completar: () => void) {
    avisar("");
    iniciar(async () => {
      try {
        const fallo = await solicitar(cambio);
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

function Campo({ nombre, anunciar }: { nombre?: string; anunciar: (s: string) => void }) {
  const { pendiente, enviar, error } = useCambio();
  const alta = nombre === undefined;
  const etiqueta = alta ? "Correo del miembro" : "Nombre del despacho";
  function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = evento.currentTarget;
    const valor = String(new FormData(formulario).get("dato")).trim();
    anunciar("");
    if (alta) {
      enviar({ accion: "incorporar", correo: valor }, () => {
        formulario.reset();
        anunciar("Miembro añadido al equipo.");
      });
    } else {
      enviar({ accion: "renombrar", nombre: valor }, () => anunciar("Nombre guardado."));
    }
  }
  return (
    <form
      className="campo-despacho"
      method="post"
      onSubmit={guardar}
      aria-label={alta ? "Incorporar una cuenta" : "Identidad del despacho"}
    >
      <label>
        {etiqueta}
        <input
          name="dato"
          key={nombre}
          defaultValue={nombre}
          type={alta ? "email" : "text"}
          autoComplete="off"
          spellCheck={false}
          maxLength={alta ? 254 : 100}
          readOnly={pendiente}
          required
        />
      </label>
      <button className={alta ? "boton primario" : "boton"} disabled={pendiente}>
        {alta && <UserRoundPlus size={18} aria-hidden="true" />}
        {alta ? "Añadir miembro" : "Guardar nombre"}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </form>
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
        <Campo nombre={nombre} anunciar={anunciar} />
      </header>
      <section>
        <h2 ref={lista} tabIndex={-1}>
          Equipo
        </h2>
        <p className="ayuda">
          Use el correo de una cuenta registrada en Cotejo. El acceso se activa al añadirla.
        </p>
        <Campo anunciar={anunciar} />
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
            Perderá el acceso a los expedientes compartidos. Las notas que haya escrito se conservarán.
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
