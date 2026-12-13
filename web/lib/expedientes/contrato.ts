import { dia, claseAgenda, horarioCita } from "../agenda/contrato";
import { z } from "zod";
import type { TurnoVisible } from "../chat/contrato";

export const identificador = z.uuid();
const linea = (limite: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(limite)
    .regex(/^[^\0\n\r]+$/);
const nombre = linea(120);
export const nuevaCarpeta = z.strictObject({
  nombre,
  turno: identificador.optional(),
});
export type NuevaCarpeta = z.infer<typeof nuevaCarpeta>;
export const cambio = z.discriminatedUnion("accion", [
  z.strictObject({
    accion: z.literal("anotar"),
    compartidoEsperado: z.boolean(),
    accesoEsperado: identificador.optional(),
    texto: z
      .string()
      .trim()
      .min(1)
      .max(4000)
      .regex(/^[^\0]+$/),
  }),
  z
    .strictObject({
      accion: z.literal("tarea"),
      compartidoEsperado: z.boolean(),
      accesoEsperado: identificador,
      titulo: linea(200),
      fecha: dia,
      clase: claseAgenda.optional(),
      horario: horarioCita.optional(),
    })
    .refine((d) => (d.clase === "cita") === !!d.horario),
  z.strictObject({
    accion: z.literal("editar_tarea"),
    id: identificador,
    version: identificador,
    titulo: linea(200),
    fecha: dia,
    horario: horarioCita.optional(),
    compartidoEsperado: z.boolean(),
    accesoEsperado: identificador,
  }),
  z.strictObject({
    accion: z.literal("resolver"),
    id: identificador,
    hecha: z.boolean(),
    version: identificador,
    accesoEsperado: identificador,
    compartidoEsperado: z.boolean(),
  }),
  z.strictObject({
    accion: z.literal("compartir"),
    compartido: z.boolean(),
    miembros: z.array(identificador).max(500).optional(),
    accesoEsperado: identificador.optional(),
  }),
  z.strictObject({
    accion: z.literal("guardar"),
    turno: identificador,
    compartidoEsperado: z.boolean(),
    accesoEsperado: identificador.optional(),
  }),
]);
export type Cambio = z.infer<typeof cambio>;
export const participante = z.strictObject({
  id: identificador,
  correo: z.string(),
  asignado: z.boolean(),
});
export const carpeta = z.object({
  acceso: identificador,
  id: identificador,
  nombre,
  compartido: z.boolean(),
  propio: z.boolean(),
  despacho: z.string(),
});
export type Carpeta = z.infer<typeof carpeta>;
export const nota = z.object({
  id: identificador,
  autor: z.string(),
  texto: z.string(),
  creada: z.date().transform((d) => d.toISOString()),
});
export const tarea = z.object({
  clase: claseAgenda,
  horario: horarioCita.nullable(),
  version: identificador,
  id: identificador,
  autor: z.string(),
  titulo: z.string(),
  fecha: z.iso.date(),
  hecha: z.boolean(),
});
export const evento = z.object({
  id: z.string(),
  autor: z.string(),
  detalle: z.string(),
  fecha: z.date().transform((d) => d.toISOString()),
});
export type Guardado = TurnoVisible & { id: string; autor: string };
export type Expediente = Carpeta & {
  participantes: z.infer<typeof participante>[];
  notas: z.infer<typeof nota>[];
  tareas: z.infer<typeof tarea>[];
  guardados: Guardado[];
  actividad: z.infer<typeof evento>[];
};
export const rutaExpediente = (id: string) => "/expedientes/" + encodeURIComponent(id);

export const papel = z.enum(["cliente", "contrario", "procurador", "perito", "otro"]);
const parte = z
  .strictObject({
    papel,
    nombre,
    clienteId: identificador.nullable(),
  })
  .refine((p) => p.clienteId === null || p.papel === "cliente");
const cuestion = z.strictObject({
  titulo: linea(200),
  fecha: dia,
  fundamento: linea(400),
});
const campoBreve = z.union([nombre, z.literal("")]);
export const datosFicha = z.strictObject({
  organo: campoBreve,
  procedimiento: campoBreve,
  cuantiaCentimos: z.int().nonnegative().nullable(),
  partes: parte.array().max(100),
  cuestiones: cuestion.array().max(100),
});
export const escrituraFicha = z.strictObject({
  accesoEsperado: identificador,
  compartidoEsperado: z.boolean(),
  version: identificador.nullable(),
  datos: datosFicha,
});
export type EscrituraFicha = z.infer<typeof escrituraFicha>;
export type Ficha = EscrituraFicha & {
  clientes: { id: string; nombre: string }[];
  cronologia: (z.infer<typeof evento> | z.infer<typeof cuestion>)[];
};
