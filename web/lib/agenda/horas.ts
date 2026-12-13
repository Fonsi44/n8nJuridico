import { Temporal } from "temporal-polyfill";
import { dia, horarioCita, type Horario, HorarioInvalido } from "./contrato";

export const zonaCita = "Europe/Madrid";
export const columnasHorario = `CASE WHEN t.clase='cita' THEN json_build_object(
 'inicio',to_char(t.hora_inicio,'HH24:MI'),'fin',to_char(t.hora_fin,'HH24:MI')) END AS horario`;

// Temporal rechaza ambos extremos de una hora repetida en otoño y las horas
// que desaparecen en primavera. No se usa la zona local del proceso ni del navegador.
function instante(fecha: string, hora: string) {
  try {
    const valor = Temporal.ZonedDateTime.from(fecha + "T" + hora + ":00[" + zonaCita + "]", {
      disambiguation: "reject",
      overflow: "reject",
    });
    return valor.toInstant().toString({ smallestUnit: "second" });
  } catch {
    throw new HorarioInvalido(
      "La hora elegida se repite o no existe por el cambio de hora en Madrid. Elija otra hora.",
    );
  }
}

export function intervalo(fecha: string, horas: Horario) {
  const d = dia.parse(fecha);
  const { inicio, fin } = horarioCita.parse(horas);
  return { inicio: instante(d, inicio), fin: instante(d, fin) };
}

export function horasDe(clase: string, datos: { fecha: string; horario?: Horario }) {
  const horas = datos.horario;
  if (clase !== "cita" && !horas) return [null, null];
  if (clase !== "cita" || !horas || !horarioCita.safeParse(horas).success)
    throw new HorarioInvalido(
      "Revise el horario. Solo se admite en citas y debe terminar el mismo día, después del inicio.",
    );
  intervalo(datos.fecha, horas);
  return [horas.inicio, horas.fin];
}
