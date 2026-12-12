import { z } from "zod";
import { solicitudRecordatorio } from "../agenda/contrato";
import { huella } from "../../contratos/motor";
export const destinoAgenda = z.enum(["calendar", "calendario"]);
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
