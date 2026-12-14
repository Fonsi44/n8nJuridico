"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Dialogo } from "../Dialogo";

export const formatoCodigo = /^[A-Za-z0-9_-]{43}$/;
const aceptada = "Se ha incorporado al despacho.";
const confirmacion = z.strictObject({ message: z.literal(aceptada) });
const invalida = "La invitación no es válida o ha caducado.";
const fallo = "No se pudo aceptar la invitación. Inténtelo más tarde.";

// Cancelar o desmontar invalida también una respuesta que ya empezó a leerse.
export function usePeticion(alSalir: () => void) {
  const actual = useRef<AbortController | null>(null);
  const [pendiente, marcar] = useState(false);

  function cancelar() {
    actual.current?.abort();
    actual.current = null;
    marcar(false);
  }

  // Volver atrás puede recuperar la página sin haber desmontado React.
  const salir = useEffectEvent(() => {
    cancelar();
    alSalir();
  });
  useLayoutEffect(() => {
    window.addEventListener("pagehide", salir);
    return () => {
      window.removeEventListener("pagehide", salir);
      actual.current?.abort();
    };
  }, []);

  async function enviar<T>(
    pedir: (signal: AbortSignal) => Promise<T>,
    completar: (resultado: T) => void,
    alFallar: () => void,
  ) {
    if (actual.current) return;
    const peticion = new AbortController();
    actual.current = peticion;
    marcar(true);
    try {
      const resultado = await pedir(peticion.signal);
      if (!peticion.signal.aborted) completar(resultado);
    } catch {
      if (!peticion.signal.aborted) alFallar();
    } finally {
      if (!peticion.signal.aborted) {
        actual.current = null;
        marcar(false);
      }
    }
  }
  return { pendiente, enviar, cancelar };
}

type Creada = { codigo: string; alCerrar: () => void };

export function InvitacionCreada({ codigo, alCerrar }: Creada) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [aviso, avisar] = useState("");

  useLayoutEffect(() => {
    const anterior = document.activeElement;
    const modal = dialogo.current!;
    const entrada = campo.current!;
    entrada.value = codigo;
    modal.showModal();
    entrada.focus();
    function teclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        evento.preventDefault();
        modal.close();
      }
    }
    modal.addEventListener("keydown", teclado);
    return () => {
      entrada.value = "";
      modal.removeEventListener("keydown", teclado);
      if (anterior instanceof HTMLElement) anterior.focus();
    };
  }, [codigo]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      avisar("Código copiado.");
    } catch {
      campo.current?.select();
      avisar("No se pudo copiar. Seleccione el código y cópielo manualmente.");
    }
  }

  return (
    <Dialogo titulo="Invitación creada" referencia={dialogo} alCerrar={alCerrar}>
      <p>
        Comparta el código con la persona invitada. Caduca en 24 horas. Crear otra invitación para
        el mismo correo anula la anterior
      </p>
      <div className="campo-despacho">
        <label>
          Código para compartir
          <input ref={campo} readOnly autoComplete="off" spellCheck={false} />
        </label>
        <button className="boton primario" onClick={copiar}>
          Copiar código
        </button>
      </div>
      <p role="status">{aviso}</p>
    </Dialogo>
  );
}

async function canjear(codigo: string, signal: AbortSignal) {
  const respuesta = await fetch("/api/cuenta/invitaciones", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ codigo }),
    signal,
  });
  if (respuesta.status === 400) return invalida;
  if (respuesta.status !== 200) return fallo;
  return confirmacion.safeParse(await respuesta.json()).success ? aceptada : fallo;
}

export function CanjearInvitacion() {
  const router = useRouter();
  const campo = useRef<HTMLInputElement>(null);
  const { pendiente, enviar, cancelar } = usePeticion(() => {
    campo.current!.value = "";
  });
  const [aviso, avisar] = useState("");

  function terminar(mensaje: string) {
    campo.current!.value = "";
    avisar(mensaje);
    if (mensaje === aceptada) router.refresh();
  }

  function aceptar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const codigo = campo.current!.value.trim();
    if (!formatoCodigo.test(codigo)) return terminar(invalida);
    avisar("");
    void enviar(
      (signal) => canjear(codigo, signal),
      terminar,
      () => terminar(fallo),
    );
  }

  function descartar() {
    cancelar();
    terminar("");
    campo.current!.focus();
  }

  return (
    <form
      className="campo-despacho"
      method="post"
      aria-label="Aceptar invitación"
      onSubmit={aceptar}
    >
      <label>
        Código de invitación
        <input ref={campo} autoComplete="off" spellCheck={false} readOnly={pendiente} />
      </label>
      <button className="boton" disabled={pendiente}>
        Aceptar invitación
      </button>
      {pendiente && (
        <button className="accion" type="button" onClick={descartar}>
          Cancelar
        </button>
      )}
      {aviso === aceptada && <p role="status">{aviso}</p>}
      {aviso && aviso !== aceptada && (
        <p className="error" role="alert">
          {aviso}
        </p>
      )}
    </form>
  );
}
