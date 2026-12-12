import { z } from "zod";
import { horarioCita, tituloBreve, dia } from "../agenda/contrato";
import { intervalo, zonaCita } from "../agenda/horas";
import { destinoReunion } from "./vinculo";

const datos = z.strictObject({
  uid: z.uuid(),
  servicio: destinoReunion,
  titulo: tituloBreve,
  fecha: dia,
  horario: horarioCita,
});
const momento = (dateTime: string) => ({ dateTime, timeZone: zonaCita });
const utc = (iso: string) => ({ dateTime: iso.slice(0, -1), timeZone: "UTC" as const });

// La conferencia pertenece al mismo evento en todas las revisiones.
// En una actualización la puerta comprueba que el vínculo sigue siendo suyo.
export function proyectarReunion(entrada: z.infer<typeof datos>, modo: "crear" | "actualizar") {
  const { uid, servicio, titulo, fecha, horario } = datos.parse(entrada);
  const { inicio, fin } = intervalo(fecha, horario);
  const crear = modo === "crear";
  if (servicio === "meet") {
    const conferencia = {
      id: uid.replaceAll("-", ""),
      conferenceData: {
        createRequest: { requestId: uid, conferenceSolutionKey: { type: "hangoutsMeet" as const } },
      },
    };
    return {
      conferenceDataVersion: 1 as const,
      sendUpdates: "none" as const,
      evento: {
        ...(crear ? conferencia : {}),
        summary: titulo,
        start: momento(inicio),
        end: momento(fin),
        visibility: "private" as const,
        transparency: "opaque" as const,
      },
    };
  }
  return {
    ...(crear
      ? {
          transactionId: uid,
          isOnlineMeeting: true as const,
          onlineMeetingProvider: "teamsForBusiness" as const,
        }
      : {}),
    subject: titulo,
    start: utc(inicio),
    end: utc(fin),
    sensitivity: "private" as const,
    showAs: "busy" as const,
  };
}
