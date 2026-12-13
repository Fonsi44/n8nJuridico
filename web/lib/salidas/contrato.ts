import { z } from "zod";
import { destinoReunion } from "./vinculo";
import { solicitudRecordatorio } from "../agenda/contrato";
import { huella } from "../../contratos/motor";
export const destinoCalendario = z.enum(["calendar", "calendario"]);
export const destinoLista = z.enum(["tasks", "todo"]);
export const destinoAgenda = z.enum([
  ...destinoCalendario.options,
  ...destinoLista.options,
  ...destinoReunion.options,
]);
export type DestinoAgenda = z.infer<typeof destinoAgenda>;
export const pasoSalida = z.discriminatedUnion("accion", [
  z.strictObject({ accion: z.literal("revisar") }),
  z.strictObject({ accion: z.literal("enviar"), revision_id: z.uuid(), huella_final: huella }),
]);
export type PasoSalida = z.infer<typeof pasoSalida>;
const base = solicitudRecordatorio.extend({ servicio: destinoAgenda });
export const peticionAgenda = z.discriminatedUnion("accion", [
  base.extend(pasoSalida.options[0].shape),
  base.extend(pasoSalida.options[1].shape),
]);
export type PeticionAgenda = z.infer<typeof peticionAgenda>;
export type OpcionAgenda = {
  servicio: DestinoAgenda;
  nombre: string;
  activa: boolean;
  conectada: boolean;
  pendientes: string[];
  enlaces: string[];
};
export const resultadoSalida = z.discriminatedUnion("estado", [
  z.strictObject({
    estado: z.literal("revisar"),
    revision_id: z.uuid(),
    huella_final: huella,
    modo: z.enum(["crear", "actualizar"]),
  }),
  z.strictObject({ estado: z.literal("confirmada") }),
]);
export type ResultadoSalida = z.infer<typeof resultadoSalida>;

export const destinoEscrito = z.enum(["docs", "word"]);
export const nombreCopia = z
  .string()
  .max(95)
  .regex(/^[^\\/:*?"<>|#%\p{Cc}\p{Cf}\p{Zl}\p{Zp}]+$/u)
  .trim()
  .min(1)
  .refine(
    (v) => !v.endsWith(".") && !v.startsWith("~$") && !/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(v),
  );
const copia = z.strictObject({
  version: z.uuid(),
  accesoEsperado: z.uuid(),
  compartidoEsperado: z.boolean(),
  huella_vista: huella,
  servicio: destinoEscrito,
  nombre: nombreCopia,
});
export const peticionEscrito = z.discriminatedUnion("accion", [
  copia.extend(pasoSalida.options[0].shape),
  copia.extend(pasoSalida.options[1].shape),
]);
export type PeticionEscrito = z.infer<typeof peticionEscrito>;
export type OpcionEscrito = {
  servicio: PeticionEscrito["servicio"];
  nombre: string;
  activa: boolean;
  conectada: boolean;
};
export const nombreEnDestino = (servicio: OpcionEscrito["servicio"], nombre: string) =>
  servicio === "word" && !/\.docx$/i.test(nombre) ? nombre + ".docx" : nombre;
