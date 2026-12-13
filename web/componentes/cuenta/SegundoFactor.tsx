"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { z } from "zod";
import { fragmentoAcceso } from "../../lib/cuenta/retorno";

const preparacion = z.discriminatedUnion("modo", [
  z.strictObject({ modo: z.literal("alta"), semilla: z.string().regex(/^[A-Z2-7]{32}$/) }),
  z.strictObject({ modo: z.literal("verificar") }),
]);
const identidad = z.object({ id: z.uuid(), correo: z.email() });
type Paso = z.infer<typeof preparacion>;
type Solicitud =
  { accion: "preparar" } | { accion: "confirmar"; codigo: string } | { accion: "cancelar" };
type Propiedades = { alCompletar?: () => void; alCancelar?: () => void };

function solicitar(datos: Solicitud, signal: AbortSignal) {
  if (datos.accion === "cancelar") return fetch("/api/sesion", { method: "DELETE", signal });
  return fetch("/api/cuenta/mfa", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify(datos),
    signal,
  });
}

function mensaje(estado: number) {
  if (estado === 429)
    return "Demasiados intentos. Espere unos minutos antes de volver a intentarlo.";
  if (estado === 401)
    return "No se pudo verificar el acceso. Revise el código o pulse Cancelar para volver a empezar si ha caducado.";
  return "No se pudo completar la verificación. Inténtelo de nuevo.";
}

function Instrucciones({ paso, id }: { paso: Paso; id: string }) {
  if (paso.modo === "verificar")
    return <p id={id}>Escriba el código de 6 cifras que muestra su aplicación autenticadora.</p>;
  return (
    <>
      <p id={id}>
        En su aplicación autenticadora, añada una cuenta con clave manual y elija un código basado
        en el tiempo. Introduzca esta clave y escriba aquí el código de 6 cifras.
      </p>
      <dl className="cuenta-campo" style={{ margin: 0 }}>
        <dt id={id + "-clave"}>Clave de configuración</dt>
        <dd aria-labelledby={id + "-clave"} style={{ margin: 0 }}>
          <code style={{ overflowWrap: "anywhere", userSelect: "all" }}>{paso.semilla}</code>
        </dd>
      </dl>
    </>
  );
}

export function SegundoFactor({ alCompletar, alCancelar }: Propiedades) {
  const router = useRouter();
  const instrucciones = useId();
  const campo = useRef<HTMLInputElement>(null);
  const enCurso = useRef<AbortController | null>(null);
  const [paso, mostrar] = useState<Paso | null>(null);
  const [pendiente, esperar] = useState(true);
  const [error, avisar] = useState("");

  function fallo(texto: string) {
    enCurso.current = null;
    esperar(false);
    avisar(texto);
    campo.current?.focus();
  }

  function completar(datos: Solicitud, cuerpo: unknown) {
    if (datos.accion === "preparar") {
      const resultado = preparacion.safeParse(cuerpo);
      if (!resultado.success) return fallo(mensaje(200));
      enCurso.current = null;
      esperar(false);
      mostrar(resultado.data);
      return;
    }
    if (datos.accion === "confirmar" && !identidad.safeParse(cuerpo).success)
      return fallo(mensaje(200));
    // Mantener el bloqueo hasta salir, incluso si la navegación tarda.
    mostrar(null);
    const volver = datos.accion === "cancelar" ? alCancelar : alCompletar;
    if (volver) volver();
    else router.replace("/mesa");
  }

  async function enviar(datos: Solicitud) {
    if (enCurso.current) return;
    const controlador = new AbortController();
    enCurso.current = controlador;
    esperar(true);
    avisar("");
    try {
      const respuesta = await solicitar(datos, controlador.signal);
      const cuerpo = await respuesta.json().catch(() => null);
      if (controlador.signal.aborted) return;
      if (datos.accion === "preparar" && respuesta.status === 401 && !alCancelar) {
        router.replace("/mesa" + fragmentoAcceso);
        return;
      }
      if (respuesta.status !== 200) return fallo(mensaje(respuesta.status));
      completar(datos, cuerpo);
    } catch {
      if (!controlador.signal.aborted)
        fallo("No se pudo conectar con Cotejo. Revise la conexión e inténtelo de nuevo.");
    }
  }

  const iniciar = useEffectEvent(() => enviar({ accion: "preparar" }));
  useEffect(() => {
    // Solo el montaje que sigue vigente tras la comprobación de StrictMode inicia el reto.
    let vigente = true;
    queueMicrotask(() => {
      if (vigente) void iniciar();
    });
    return () => {
      vigente = false;
      enCurso.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (paso) campo.current?.focus();
  }, [paso]);

  function confirmar() {
    if (!campo.current || pendiente) return;
    const codigo = campo.current.value;
    campo.current.value = "";
    if (!/^[0-9]{6}$/.test(codigo)) return fallo("Escriba un código de 6 cifras.");
    void enviar({ accion: "confirmar", codigo });
  }

  return (
    <form
      className="cuenta-formulario"
      aria-busy={pendiente}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        confirmar();
      }}
    >
      {paso && (
        <>
          <Instrucciones paso={paso} id={instrucciones} />
          <label className="cuenta-campo">
            Código de verificación
            <input
              ref={campo}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-describedby={instrucciones}
              pattern="[0-9]{6}"
              required
              readOnly={pendiente}
            />
          </label>
        </>
      )}
      {pendiente && <p role="status">Un momento…</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {paso ? (
        <button type="submit" className="boton primario" disabled={pendiente}>
          Verificar
        </button>
      ) : (
        error && (
          <button
            type="button"
            className="boton primario"
            onClick={() => void enviar({ accion: "preparar" })}
          >
            Reintentar
          </button>
        )
      )}
      <button
        type="button"
        className="boton"
        disabled={pendiente}
        onClick={() => {
          if (campo.current) campo.current.value = "";
          void enviar({ accion: "cancelar" });
        }}
      >
        Cancelar
      </button>
    </form>
  );
}
