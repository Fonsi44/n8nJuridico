import { z } from "zod";

// Contratos copiados de src/domain/types.ts, src/core/audit.ts, src/pipeline/contrato.ts
// y src/server/chat.ts. Zod valida los datos antes de mostrarlos o persistirlos.
const texto = z.string();
const fuente = z.literal("boe");
export const identificador = z.string().regex(/^BOE-[A-Z]-\d{4}-\d+$/);
export const bloqueId = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[^\s/?#]+$/);
const fecha = z.iso.date();
export const version = z.object({
  idNorma: texto,
  fechaPublicacion: fecha,
  fechaVigencia: fecha,
  text: texto,
});
export const norma = z.object({
  source: fuente,
  id: identificador,
  titulo: texto,
  rango: texto,
  ambito: texto,
  fechaVigencia: fecha.nullable(),
  vigenciaAgotada: z.boolean(),
  fechaDerogacion: fecha.nullable(),
  anulada: z.boolean(),
  fechaActualizacion: texto,
  url: texto,
  urlEli: texto.nullable(),
});
const bloque = z.object({
  source: fuente,
  normaId: identificador,
  blockId: bloqueId,
  titulo: texto,
  versions: z.array(version),
});
const ref = z.string().regex(/^E\d+$/);
export const evidencia = z
  .object({ ref, norma, block: bloque, version, refDate: fecha })
  .refine((e) => e.norma.id === e.block.normaId);

const motivo = z.enum([
  "sin_marcador",
  "ref_inexistente",
  "no_vigente",
  "sin_cita",
  "cita_no_literal",
  "cita_corta",
  "cifra_sin_respaldo",
]);
const frase = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("ok"), text: texto, refs: z.array(ref).min(1) }),
  z.object({ kind: z.literal("removed"), text: texto, reason: motivo }),
]);
const auditoria = z.object({
  sentences: z.array(frase),
  failedRatio: z.number(),
  abstain: z.boolean(),
  finalText: texto,
});
const comun = { conversationId: z.uuid(), notices: z.array(texto) };
const respuesta = z.object({
  ...comun,
  kind: z.literal("answer"),
  text: texto,
  evidence: z.array(evidencia),
  audit: auditoria,
});
const intento = z.object({ source: fuente, terms: texto });
const abstencion = z.object({
  ...comun,
  kind: z.literal("abstention"),
  reason: z.enum([
    "sin_evidencia",
    "auditoria",
    "fuente_no_disponible",
    "llm_no_disponible",
    "presupuesto",
    "fecha_por_precisar",
  ]),
  message: texto,
  tried: z.array(intento),
  candidates: z.array(norma),
  causaTecnica: z.unknown().optional(),
});

function coherente(datos: z.infer<typeof respuesta>) {
  const validas = datos.audit.sentences.filter((f) => f.kind === "ok");
  const refs = new Set(datos.evidence.map((e) => e.ref));
  return (
    !datos.audit.abstain &&
    validas.length > 0 &&
    datos.text === datos.audit.finalText &&
    validas.map((f) => f.text).join("\n") === datos.text &&
    refs.size === datos.evidence.length &&
    validas.every((f) => f.refs.every((r) => refs.has(r)))
  );
}
export const final = z
  .discriminatedUnion("kind", [respuesta, abstencion])
  .refine((f) => f.kind === "abstention" || coherente(f));
export const solicitud = z.strictObject({
  question: texto.trim().min(1).max(4000),
  conversationId: z.uuid().optional(),
});
export const progreso = z.discriminatedUnion("type", [
  z.object({ type: z.literal("planning") }),
  intento.extend({ type: z.literal("searching") }),
  z.object({ type: z.literal("fetching"), normaId: texto, blockId: texto }),
  z.object({ type: z.literal("drafting") }),
  z.object({ type: z.literal("auditing"), sentences: z.number().int().nonnegative() }),
]);
export const evento = z.discriminatedUnion("event", [
  z.object({ event: z.literal("progress"), data: progreso }),
  z.object({ event: z.literal("final"), data: final }),
  z.object({ event: z.literal("error"), data: z.object({ message: texto }) }),
]);
export type Version = z.infer<typeof version>;
export type Norma = z.infer<typeof norma>;
export type Evidencia = z.infer<typeof evidencia>;
export type Frase = z.infer<typeof frase>;
export type Respuesta = z.infer<typeof respuesta>;
export type Abstencion = z.infer<typeof abstencion>;
export type Final = z.infer<typeof final>;
export type Solicitud = z.infer<typeof solicitud>;
export type Progreso = z.infer<typeof progreso>;
export const turno = z.object({
  id: z.uuid(),
  conversacion: z.uuid(),
  pregunta: solicitud.shape.question,
  resultado: final,
  gasto: z.string().optional(),
});
export type Turno = z.infer<typeof turno>;
export type TurnoVisible = {
  pregunta: string;
  resultado: Omit<Respuesta, "conversationId"> | Omit<Abstencion, "conversationId" | "causaTecnica">;
  gasto?: string;
};
export type Resumen = { id: string; titulo: string };
