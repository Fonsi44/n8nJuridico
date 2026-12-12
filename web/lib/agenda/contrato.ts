import { z } from "zod";

export const dia = z.iso.date().refine((d) => d.slice(0, 4) !== "0000");
export const claseAgenda = z.enum(["tarea", "plazo"]);
export const tituloBreve = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[^\p{Cc}\p{Cs}\p{Bidi_Control}\p{Zl}\p{Zp}]+$/u)
  .trim()
  .min(1);
export const solicitudRecordatorio = z.strictObject({
  id: z.uuid(),
  version: z.uuid(),
  titulo: tituloBreve,
  accesoEsperado: z.uuid(),
  compartidoEsperado: z.boolean(),
});
export type SolicitudRecordatorio = z.infer<typeof solicitudRecordatorio>;
export class TareaDesfasada extends Error {
  constructor() {
    super("Esta anotación ha cambiado. Cierre el cuadro y revise la última versión antes de continuar.");
  }
}
export function tituloAgenda(tarea: { clase: z.infer<typeof claseAgenda>; hecha: boolean }) {
  if (tarea.clase === "plazo") return tarea.hecha ? "Plazo atendido" : "Revisar plazo";
  return tarea.hecha ? "Tarea completada" : "Revisar tarea";
}
