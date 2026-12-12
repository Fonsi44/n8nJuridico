import { z } from "zod";
import type { Progreso, Solicitud } from "./contrato";
import { ErrorConsulta, recibir } from "./flujo";

export function describir(p: Progreso): string {
  switch (p.type) {
    case "planning":
      return "Preparando la búsqueda…";
    case "searching":
      return "Buscando en el BOE · " + p.terms;
    case "fetching":
      return "Consultando " + p.normaId + " · " + p.blockId;
    case "drafting":
      return "Preparando la respuesta…";
    case "auditing":
      return "Comprobando las citas de " + p.sentences + (p.sentences === 1 ? " frase…" : " frases…");
  }
}

export async function consultar(
  entrada: Solicitud,
  signal: AbortSignal,
  mostrar: (texto: string) => void,
) {
  const respuesta = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify(entrada),
    signal,
  });
  if (!respuesta.ok || !respuesta.body) {
    const problema = z
      .object({ message: z.string() })
      .safeParse(await respuesta.json().catch(() => null));
    throw new ErrorConsulta(problema.data?.message ?? "No se pudo consultar. Vuelva a intentarlo.");
  }
  const resultado = await recibir(respuesta.body, (p) => mostrar(describir(p)));
  const id = z.uuid().parse(respuesta.headers.get("x-turno"));
  const conversacion = z.uuid().parse(respuesta.headers.get("x-conversacion"));
  const disponibles = z.coerce
    .number()
    .int()
    .nonnegative()
    .parse(respuesta.headers.get("x-consultas-disponibles"));
  return { turno: { id, conversacion, pregunta: entrada.question, resultado }, disponibles };
}
