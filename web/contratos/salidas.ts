import { z } from "zod";
import { vinculoReunion } from "../lib/salidas/vinculo";
import { contextoMotor, huella, huellasRevision, type ContextoMotor } from "./motor";
import type { cargarEscrito } from "../lib/salidas/escrito";
import type { cargarAgenda } from "../lib/salidas/agenda";

// Propuesta de contrato privado para los §§6.4, 7 y 10 de la especificación
// del motor. La web nunca construye ContenidoAprobado. El adaptador firma el
// contexto y el motor valida al revisar y justo antes de transmitir o reintentar.
export type Preparacion = Awaited<ReturnType<typeof cargarAgenda | typeof cargarEscrito>>;
export type PropuestaSalida = {
  contexto: ContextoMotor;
  acceso: string;
  entrada: string;
  aprobacion_id: string;
  huellas: z.infer<typeof huellasRevision>;
  solicitud: Preparacion;
};
const base = z.strictObject({
  contexto: contextoMotor,
  referencia: z.uuid(),
  huella_final: huella,
  revision_id: z.uuid(),
});
export const revisionSalida = base.extend({ vence: z.iso.datetime({ offset: true }) });
// En Meet y Teams la confirmación requiere el enlace del propio evento.
export const reciboSalida = base.extend({
  recibo: z.uuid(),
  estado: z.literal("confirmada"),
  reunion: vinculoReunion.optional(),
});

export const estadoSalida = z.discriminatedUnion("estado", [
  reciboSalida,
  base.extend({ estado: z.literal("pendiente") }),
  base.extend({ estado: z.literal("descartada") }),
]);
export interface ServicioSalida {
  // Consulta idempotente. Descartada es terminal. El motor deberá rechazar
  // todo envío posterior de esa revisión aunque la petición llegue con retraso.
  consultar(datos: z.infer<typeof base>, signal: AbortSignal): Promise<z.infer<typeof estadoSalida>>;
  // Reservar una revisión no entrega nada al destinatario.
  revisar(propuesta: PropuestaSalida): Promise<z.infer<typeof revisionSalida>>;
  // Única vía de entrega. La puerta conserva el id remoto, ETag y la relación
  // con referencia. Para tareas resuelve la lista propia predeterminada sin
  // compartir. Actualiza solo la tarea propia o el evento sin invitados, con
  // control de versión. Un conflicto exige revisar, nunca duplicar el recurso.
  // Solo confirmar una reunión cuando la conferencia esté creada y se haya
  // verificado su enlace. No registrar el enlace ni el contenido del evento.
  confirmar(
    propuesta: PropuestaSalida,
    revision_id: string,
    huella_final: string,
    signal: AbortSignal,
  ): Promise<z.infer<typeof reciboSalida>>;
}
