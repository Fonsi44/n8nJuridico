import { z } from "zod";
import { tituloBreve, dia } from "../agenda/contrato";
import { siguiente } from "../agenda/recordatorio";
import { destinoCalendario } from "./contrato";

const entrada = z.strictObject({
  uid: z.uuid(),
  titulo: tituloBreve,
  fecha: dia,
  servicio: destinoCalendario,
});
const medianoche = (fecha: string) => ({
  dateTime: fecha + "T00:00:00",
  timeZone: "Romance Standard Time" as const,
});

// Datos para la puerta del motor (§6.4), sin transporte, identificadores del
// expediente, campos libres de HTML, invitados ni destinatarios de notificaciones.
export function proyectarCalendario(datos: z.infer<typeof entrada>, modo: "crear" | "actualizar") {
  const { uid, titulo, fecha, servicio } = entrada.parse(datos);
  const fin = siguiente(fecha);
  if (servicio === "calendar")
    return {
      ...(modo === "crear" ? { id: uid.replaceAll("-", "") } : {}),
      summary: titulo,
      start: { date: fecha },
      end: { date: fin },
      visibility: "private" as const,
      transparency: "transparent" as const,
    };
  return {
    ...(modo === "crear" ? { transactionId: uid } : {}),
    subject: titulo,
    isAllDay: true as const,
    start: medianoche(fecha),
    end: medianoche(fin),
    sensitivity: "private" as const,
    showAs: "free" as const,
  };
}
