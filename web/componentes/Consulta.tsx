"use client";
import { useState, useRef, useEffect } from "react";
import { Marco } from "./Marco";
import { Inicio } from "./Inicio";
import { Compositor } from "./chat/Compositor";
import { Folios } from "./chat/Folios";
import { Resultado } from "./chat/Resultado";
import { consultar } from "../lib/chat/enviar";
import { ErrorConsulta } from "../lib/chat/flujo";
import { foliar, type Folio } from "../lib/chat/folios";
import { solicitud, type Turno } from "../lib/chat/contrato";

type Seleccion = { actual: Folio; folios: Folio[]; revision?: number };

function delTurno(turno?: Turno) {
  if (!turno) return;
  const folios = foliar(turno.resultado);
  if (folios.length) return { actual: folios[0], folios };
}

function useConsulta(iniciales: Turno[]) {
  const [turnos, anotar] = useState(iniciales);
  const [seleccion, poner] = useState<Seleccion | undefined>(() => delTurno(iniciales.at(-1)));
  function elegir(s?: Seleccion) {
    // Una selección nueva, incluso del mismo pasaje, vuelve a la redacción aplicada.
    poner((previa) => (s ? { ...s, revision: (previa?.revision ?? 0) + 1 } : undefined));
  }
  const [pregunta, cambiar] = useState("");
  const [progreso, mostrar] = useState("");
  const [error, avisar] = useState("");
  const editor = useRef<HTMLTextAreaElement>(null);
  const curso = useRef<AbortController | null>(null);
  useEffect(() => () => curso.current?.abort(), []);
  function escribir(texto: string) {
    cambiar(texto);
    editor.current?.focus();
  }
  function cancelar() {
    curso.current?.abort();
    curso.current = null;
    mostrar("");
  }
  function nueva() {
    cancelar();
    avisar("");
    elegir(undefined);
    anotar([]);
    escribir("");
  }
  async function enviar() {
    if (curso.current) return;
    const entrada = solicitud.safeParse({
      question: pregunta,
      conversationId: turnos.at(-1)?.resultado.conversationId,
    });
    if (!entrada.success) {
      avisar("Escriba una pregunta de hasta 4.000 caracteres.");
      return;
    }
    const controlador = new AbortController();
    curso.current = controlador;
    avisar("");
    mostrar("Enviando la consulta…");
    try {
      const resultado = await consultar(entrada.data, controlador.signal, mostrar);
      if (controlador.signal.aborted) return;
      const turno = { pregunta: entrada.data.question, resultado };
      anotar((previos) => [...previos, turno]);
      elegir(delTurno(turno));
      cambiar("");
    } catch (e) {
      if (!controlador.signal.aborted)
        avisar(
          e instanceof ErrorConsulta
            ? e.message
            : "No se ha podido leer la respuesta. Revise la conexión e inténtelo de nuevo.",
        );
    } finally {
      if (curso.current === controlador) {
        mostrar("");
        curso.current = null;
      }
    }
  }
  const compositor = { editor, pregunta, cambiar, enviar, pendiente: !!progreso, cancelar, error };
  return { turnos, seleccion, elegir, progreso, escribir, nueva, compositor };
}

export function Consulta({ iniciales = [], barra = true }: { iniciales?: Turno[]; barra?: boolean }) {
  const [atajo, usarAtajo] = useState(barra);
  function cambiarAtajo() {
    document.cookie =
      "atajo_barra=" + (atajo ? "0" : "1") + "; Path=/; Max-Age=31536000; SameSite=Strict; Secure";
    usarAtajo(!atajo);
  }
  const { turnos, seleccion, elegir, progreso, escribir, nueva, compositor } = useConsulta(iniciales);
  const lista = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const contenedor = lista.current;
    const ultimo = contenedor?.lastElementChild;
    if (ultimo && (turnos.length || progreso)) ultimo.scrollIntoView({ block: "start" });
  }, [turnos, progreso]);
  const panel = seleccion && (
    <Folios
      key={seleccion.revision ?? 0}
      {...seleccion}
      seleccionar={(actual) => elegir({ ...seleccion, actual })}
    />
  );
  return (
    <Marco
      nueva={nueva}
      folios={panel}
      ordenes={[
        { nombre: "Escribir pregunta", ejecutar: () => compositor.editor.current?.focus() },
        { nombre: (atajo ? "Desactivar" : "Activar") + " el atajo /", ejecutar: cambiarAtajo },
      ]}
    >
      <div className="lectura" ref={lista}>
        {!turnos.length && !progreso ? (
          <Inicio elegir={escribir} />
        ) : (
          <h1 className="solo-lector">Consulta jurídica</h1>
        )}
        {turnos.map((turno, i) => (
          <Resultado
            key={i}
            turno={turno}
            escribir={escribir}
            seleccionar={(actual, folios) => elegir({ actual, folios })}
          />
        ))}
        {progreso && (
          <div className="progreso" role="status" aria-live="polite">
            {progreso}
          </div>
        )}
      </div>
      <Compositor atajo={atajo} {...compositor} />
    </Marco>
  );
}
