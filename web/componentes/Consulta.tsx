"use client";
import { useState, useRef, useEffect } from "react";
import { Escritorio } from "./Escritorio";
import { Guardar } from "./expedientes/Guardar";
import type { Perfil } from "../lib/mesa";
import type { Carpeta } from "../lib/expedientes/contrato";
import { rutaMesa } from "./cuenta/Historial";
import { Inicio, Ejemplos } from "./Inicio";
import { useBorrador } from "./chat/borrador";
import { Compositor } from "./chat/Compositor";
import { Folios } from "./chat/Folios";
import { Resultado } from "./chat/Resultado";
import { consultar } from "../lib/chat/enviar";
import { ErrorConsulta } from "../lib/chat/flujo";
import { primerPasaje, type Folio } from "../lib/chat/folios";
import { solicitud, type Turno, type Resumen } from "../lib/chat/contrato";

type Seleccion = { actual: Folio; folios: Folio[]; revision?: number };

function delTurno(turno?: Turno) {
  if (!turno) return;
  return primerPasaje(turno.resultado);
}

function useConsulta(iniciales: Turno[], inicial: string) {
  const [disponibles, contar] = useState<number>();
  const [recientes, actualizar] = useState<Resumen[]>([]);
  const [turnos, anotar] = useState(iniciales);
  const [seleccion, poner] = useState<Seleccion | undefined>(() => delTurno(iniciales.at(-1)));
  function elegir(s?: Seleccion) {
    // Una selección nueva, incluso del mismo pasaje, vuelve a la redacción aplicada.
    poner((previa) => (s ? { ...s, revision: (previa?.revision ?? 0) + 1 } : undefined));
  }
  const [pregunta, cambiar] = useState(inicial);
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
    window.history.replaceState(null, "", "/mesa");
    escribir("");
  }
  function registrar(turno: Turno, quedan: number) {
    contar(quedan);
    const id = turno.conversacion;
    const titulo = (turnos[0]?.pregunta ?? turno.pregunta).slice(0, 120);
    actualizar((previas) => [{ id, titulo }, ...previas.filter((c) => c.id !== id)]);
    window.history.replaceState(null, "", rutaMesa(id));
    anotar((previos) => [...previos, turno]);
    elegir(delTurno(turno));
    cambiar("");
  }
  async function enviar() {
    if (curso.current) return;
    const entrada = solicitud.safeParse({
      question: pregunta,
      conversationId: turnos.at(-1)?.conversacion,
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
      const respuesta = await consultar(entrada.data, controlador.signal, mostrar);
      if (controlador.signal.aborted) return;
      registrar(respuesta.turno, respuesta.disponibles);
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
  return { turnos, seleccion, elegir, progreso, escribir, nueva, compositor, disponibles, recientes };
}

type Props = {
  accesoDenegado?: boolean;
  borrador?: string;
  iniciales: Turno[];
  barra: boolean;
  perfil?: Perfil;
  conectado: boolean;
};

function Estado({
  perfil,
  disponibles,
  conectado,
  abrir,
}: {
  perfil?: Perfil;
  disponibles?: number;
  conectado: boolean;
  abrir: () => void;
}) {
  if (!perfil)
    return (
      <p className="estado-consulta ayuda">
        <button type="button" onClick={abrir}>
          Acceda a su cuenta
        </button>{" "}
        para enviar y guardar consultas.
      </p>
    );
  if (!conectado)
    return (
      <p className="estado-consulta ayuda">
        El chat está desconectado. Puede revisar las consultas guardadas.
      </p>
    );
  const quedan = disponibles ?? perfil.disponibles;
  return (
    <p className="estado-consulta ayuda">
      {quedan === 1 ? "Queda una consulta para hoy." : "Consultas disponibles hoy · " + quedan}
    </p>
  );
}

function recientesPrimero<T extends { id: string }>(previas: T[], recientes: T[]) {
  const nuevas = new Set(recientes.map((c) => c.id));
  return [...recientes, ...previas.filter((c) => !nuevas.has(c.id))];
}

function usePanel(perfil: Perfil | undefined, recientes: Resumen[]) {
  const [creadas, incorporar] = useState<Carpeta[]>([]);
  const expedientes = recientesPrimero(perfil?.expedientes ?? [], creadas);
  const alGuardar = (carpeta: Carpeta) => incorporar((previas) => recientesPrimero(previas, [carpeta]));
  const usuario = perfil
    ? { ...perfil, consultas: recientesPrimero(perfil.consultas, recientes), expedientes }
    : undefined;
  return { expedientes, alGuardar, usuario };
}

function useSeguirConsulta(turnos: Turno[], progreso: string) {
  const destino = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const ultimo = destino.current?.lastElementChild;
    if (ultimo && (turnos.length || progreso)) ultimo.scrollIntoView({ block: "start" });
  }, [turnos, progreso]);
  return destino;
}

function panelDe(seleccion: Seleccion | undefined, elegir: (seleccion: Seleccion) => void) {
  return (
    seleccion && (
      <Folios
        key={seleccion.revision ?? 0}
        {...seleccion}
        seleccionar={(actual) => elegir({ ...seleccion, actual })}
      />
    )
  );
}

function AvisoIdentidad({ denegado }: { denegado?: boolean }) {
  return denegado ? (
    <p role="alert" className="error">
      No se pudo verificar la cuenta externa. Vuelva a iniciar sesión con un correo verificado.
    </p>
  ) : null;
}
export function Consulta({ accesoDenegado, iniciales, barra, perfil, conectado, borrador }: Props) {
  const inicial = useBorrador(borrador, perfil?.correo);
  const acceso = useRef<HTMLDialogElement>(null);
  const acceder = () => acceso.current?.showModal();
  const [atajo, usarAtajo] = useState(barra);
  function cambiarAtajo() {
    document.cookie =
      "atajo_barra=" + (atajo ? "0" : "1") + "; Path=/; Max-Age=31536000; SameSite=Strict; Secure";
    usarAtajo(!atajo);
  }
  const { turnos, seleccion, elegir, progreso, escribir, nueva, compositor, recientes, disponibles } =
    useConsulta(iniciales, inicial);
  const lista = useSeguirConsulta(turnos, progreso);
  const panel = panelDe(seleccion, elegir);
  const inicio = !turnos.length && !progreso;
  const { expedientes, alGuardar, usuario } = usePanel(perfil, recientes);
  return (
    <Escritorio
      nueva={nueva}
      acceso={acceso}
      perfil={usuario}
      conversacion={turnos[0]?.conversacion}
      folios={panel}
      ordenes={[
        { nombre: "Escribir pregunta", ejecutar: () => compositor.editor.current?.focus() },
        { nombre: (atajo ? "Desactivar" : "Activar") + " el atajo /", ejecutar: cambiarAtajo },
      ]}
    >
      <div className={inicio ? "dialogo-consulta en-blanco" : "dialogo-consulta"}>
        <div className="lectura" ref={lista}>
          <AvisoIdentidad denegado={accesoDenegado} />
          {inicio ? <Inicio /> : <h1 className="solo-lector">Consulta jurídica</h1>}
          {turnos.map((turno) => (
            <Resultado
              key={turno.id}
              turno={turno}
              activo={seleccion?.actual}
              escribir={escribir}
              seleccionar={(actual, folios) => elegir({ actual, folios })}
            >
              <Guardar turno={turno.id} expedientes={expedientes} alGuardar={alGuardar} />
            </Resultado>
          ))}
          {progreso && (
            <div className="progreso" role="status" aria-live="polite">
              {progreso}
            </div>
          )}
        </div>
        <Compositor atajo={atajo} {...compositor} enviar={perfil ? compositor.enviar : acceder} />
        <Estado {...{ perfil, disponibles, conectado }} abrir={acceder} />
        {inicio && <Ejemplos elegir={escribir} />}
      </div>
    </Escritorio>
  );
}
