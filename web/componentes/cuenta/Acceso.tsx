"use client";

import Link from "next/link";
import { Unplug, Eye, EyeOff, LogIn, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { fragmentoAcceso } from "../../lib/cuenta/retorno";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { z } from "zod";
import { Dialogo } from "../Dialogo";
import { SegundoFactor } from "./SegundoFactor";
import { AccesoExterno } from "./AccesoExterno";

type Propiedades = {
  correo?: string;
  solicitud?: RefObject<HTMLDialogElement | null>;
};
type Modo = "Crear cuenta" | "Iniciar sesión";

const mensaje = z.object({ message: z.string().trim().min(1) });

const reto = z.strictObject({ mfa: z.literal(true) });

function aceptada(metodo: string, estado: number, datos: unknown) {
  if (metodo === "DELETE") return estado === 200 || estado === 204;
  return estado === 202 && reto.safeParse(datos).success;
}

function usePeticion() {
  const enCurso = useRef<RequestInit | null>(null);
  const [pendiente, esperar] = useState(false);
  const [error, avisar] = useState("");

  function limpiar() {
    enCurso.current = null;
    esperar(false);
    avisar("");
  }

  async function enviar(
    ruta: string,
    opciones: RequestInit & { method: "DELETE" | "POST" },
    completar: () => void,
  ) {
    if (enCurso.current) return;
    enCurso.current = opciones;
    esperar(true);
    avisar("");
    try {
      const respuesta = await fetch(ruta, opciones);
      const cuerpo = await respuesta.json().catch(() => null);
      // El diálogo pudo cerrarse y abrirse de nuevo mientras llegaba la respuesta.
      if (enCurso.current !== opciones) return;
      limpiar();
      if (aceptada(opciones.method, respuesta.status, cuerpo)) {
        completar();
        return;
      }
      const datos = mensaje.safeParse(cuerpo);
      avisar(
        datos.success
          ? datos.data.message
          : "No se pudo completar la solicitud. Inténtelo de nuevo.",
      );
    } catch {
      if (enCurso.current !== opciones) return;
      limpiar();
      avisar("No se pudo conectar con Cotejo. Revise la conexión e inténtelo de nuevo.");
    }
  }

  return { enviar, pendiente, error, limpiar };
}

function Sesion({ correo }: { correo: string }) {
  const { enviar, pendiente, error } = usePeticion();
  function salir() {
    void enviar("/api/sesion", { method: "DELETE" }, () => window.location.replace("/mesa"));
  }
  return (
    <div className="cuenta-activa">
      <div className="cuenta-correo">
        <UserRound size={18} aria-hidden="true" />
        <span>{correo}</span>
      </div>
      <Link className="accion" href="/integraciones" prefetch={false}>
        <Unplug size={18} aria-hidden="true" />
        Conexiones
      </Link>
      <button type="button" className="accion" onClick={salir} disabled={pendiente}>
        <LogOut size={18} aria-hidden="true" />
        {pendiente ? "Cerrando sesión…" : "Cerrar sesión"}
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Clave({ alta, pendiente }: { alta: boolean; pendiente: boolean }) {
  const [visible, mostrar] = useState(false);
  const id = useId();
  const Icono = visible ? EyeOff : Eye;
  return (
    <div className="cuenta-campo">
      <label htmlFor={id}>Contraseña</label>
      <div className="cuenta-clave">
        <input
          id={id}
          name="clave"
          type={visible ? "text" : "password"}
          autoComplete={alta ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          minLength={12}
          maxLength={128}
          required
          readOnly={pendiente}
          aria-describedby={id + "-limites"}
        />
        <button
          type="button"
          className="icono"
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => mostrar(!visible)}
        >
          <Icono size={19} aria-hidden="true" />
        </button>
      </div>
      <p className="ayuda" id={id + "-limites"}>
        De 12 a 128 caracteres.
      </p>
    </div>
  );
}

// El formulario pertenece al escritorio. Solo sus botones cambian de sitio
// cuando el carril de expedientes pasa a ser un menú para móvil.
export function useAcceso({ correo: cuentaActiva, solicitud }: Propiedades) {
  const router = useRouter();
  const propia = useRef<HTMLDialogElement>(null);
  const dialogo = solicitud ?? propia;
  const correo = useRef<HTMLInputElement>(null);
  const [modo, elegir] = useState<Modo>("Iniciar sesión");
  const [segundo, verificar] = useState(false);
  const [version, reiniciar] = useState(0);
  const alta = modo === "Crear cuenta";
  const { pendiente, enviar, limpiar, error } = usePeticion();

  // El enlace de localhost solo abre el diálogo. No se repite al recargar
  // y nunca inicia una autorización externa por su cuenta.
  useEffect(() => {
    if (!solicitud || window.location.hash !== fragmentoAcceso) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (!cuentaActiva && solicitud.current && !solicitud.current.open) {
      solicitud.current.showModal();
      correo.current?.focus();
    }
  }, [solicitud, cuentaActiva]);

  function abrir(titulo: Modo) {
    // El lector de pantalla debe anunciar el título correcto al abrir el diálogo.
    flushSync(() => {
      limpiar();
      verificar(false);
      elegir(titulo);
    });
    if (!dialogo.current?.open) dialogo.current?.showModal();
    correo.current?.focus();
  }
  function cerrar() {
    // Descartar los campos y el estado de «Mostrar contraseña» también al cerrar con Esc.
    reiniciar((actual) => actual + 1);
    verificar(false);
    elegir("Iniciar sesión");
    limpiar();
  }
  function acceder(formulario: HTMLFormElement) {
    const campos = new FormData(formulario);
    const datos = {
      correo: String(campos.get("correo")).trim(),
      clave: campos.get("clave"),
    };
    const opciones = {
      method: "POST" as const,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    };
    void enviar(alta ? "/api/cuenta" : "/api/sesion", opciones, () => verificar(true));
  }
  function completar() {
    dialogo.current?.close();
    router.refresh();
  }
  if (cuentaActiva) return { cuenta: <Sesion correo={cuentaActiva} />, formulario: null };
  const cuenta = (
    <div className="cuenta-invitado">
      <button
        type="button"
        className="boton"
        aria-haspopup="dialog"
        disabled={pendiente}
        onClick={() => abrir("Crear cuenta")}
      >
        Crear cuenta
      </button>
      <button
        type="button"
        className="accion"
        aria-haspopup="dialog"
        disabled={pendiente}
        onClick={() => abrir("Iniciar sesión")}
      >
        <LogIn size={18} aria-hidden="true" />
        Iniciar sesión
      </button>
    </div>
  );
  const credenciales = (
    <>
      <form
        key={version}
        className="cuenta-formulario"
        method="post"
        aria-busy={pendiente}
        onSubmit={(evento) => {
          evento.preventDefault();
          acceder(evento.currentTarget);
        }}
      >
        <p>
          {alta
            ? "Guarde sus consultas y los folios que las respaldan."
            : "Retome sus consultas guardadas."}
        </p>
        <label className="cuenta-campo">
          Correo electrónico
          <input
            type="email"
            name="correo"
            maxLength={254}
            ref={correo}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            readOnly={pendiente}
            required
          />
        </label>
        <Clave key={modo} alta={alta} pendiente={pendiente} />
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button type="submit" className="boton primario" disabled={pendiente}>
          {pendiente ? "Un momento…" : modo}
        </button>
      </form>
      <AccesoExterno version={version} />
      <p className="cuenta-alternativa">
        {alta ? "¿Ya tiene cuenta?" : "¿Aún no tiene cuenta?"}
        <button
          type="button"
          disabled={pendiente}
          onClick={() => abrir(alta ? "Iniciar sesión" : "Crear cuenta")}
        >
          {alta ? "Iniciar sesión" : "Crear cuenta"}
        </button>
      </p>
    </>
  );
  const formulario = (
    <Dialogo
      titulo={segundo ? "Verificación en dos pasos" : modo}
      referencia={dialogo}
      clase="cuenta-dialogo cuenta-acceso"
      alCerrar={cerrar}
    >
      {segundo ? (
        <SegundoFactor alCompletar={completar} alCancelar={() => abrir("Iniciar sesión")} />
      ) : (
        credenciales
      )}
    </Dialogo>
  );
  return { cuenta, formulario };
}
