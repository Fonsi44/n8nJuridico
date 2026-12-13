import { z } from "zod";
import { tituloBreve, dia } from "../agenda/contrato";
import { destinoLista } from "./contrato";

const entrada = z.strictObject({
  servicio: destinoLista,
  fecha: dia,
  titulo: tituloBreve,
  hecha: z.boolean(),
});

// El motor resuelve la lista predeterminada privada de la identidad autorizada.
// Google solo conserva el día de la tarea. No representa un vencimiento legal.
export function proyectarLista(datos: z.infer<typeof entrada>) {
  const { servicio, fecha, titulo, hecha } = entrada.parse(datos);
  if (servicio === "tasks")
    return {
      title: titulo,
      due: fecha + "T00:00:00.000Z",
      status: hecha ? ("completed" as const) : ("needsAction" as const),
    };
  return {
    title: titulo,
    dueDateTime: { dateTime: fecha + "T00:00:00", timeZone: "Romance Standard Time" as const },
    status: hecha ? ("completed" as const) : ("notStarted" as const),
  };
}
