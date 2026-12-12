import type { Expediente } from "@/lib/expedientes/contrato";
export type Anotacion = Expediente["tareas"][number];

export const etiquetas = { plazo: "Plazo", tarea: "Tarea", cita: "Cita" } as const;
const fechas = { plazo: "Fecha del plazo", tarea: "Fecha de la tarea", cita: "Fecha de la cita" };
export function horarioAnotado({ horario }: Anotacion) {
  return horario ? horario.inicio + " – " + horario.fin + " · Madrid" : "Todo el día";
}
export function datosAgenda(clase: Anotacion["clase"], datos: FormData) {
  const horario =
    clase === "cita"
      ? { inicio: String(datos.get("inicio")), fin: String(datos.get("fin")) }
      : undefined;
  return { titulo: String(datos.get("titulo")), fecha: String(datos.get("fecha")), horario };
}
function Horas({ actual }: { actual?: Anotacion }) {
  return (
    <fieldset className="horas-cita">
      <legend>Horario de Madrid</legend>
      <div>
        <label>
          Hora de inicio
          <input required type="time" name="inicio" defaultValue={actual?.horario?.inicio} />
        </label>
        <label>
          Hora de fin
          <input required type="time" name="fin" defaultValue={actual?.horario?.fin} />
        </label>
      </div>
      <p className="ayuda">La cita debe terminar el mismo día. Guardarla no envía invitaciones.</p>
    </fieldset>
  );
}

export function CamposAgenda({ clase, actual }: { clase: Anotacion["clase"]; actual?: Anotacion }) {
  return (
    <>
      <label>
        Descripción
        <input name="titulo" defaultValue={actual?.titulo} maxLength={200} required />
      </label>
      <label>
        {fechas[clase]}
        <input
          name="fecha"
          defaultValue={actual?.fecha}
          type="date"
          min="0001-01-01"
          max="9999-12-31"
          required
        />
      </label>
      {clase === "cita" && <Horas actual={actual} />}
      {clase === "plazo" && (
        <p className="ayuda">
          Compruebe el día de vencimiento antes de guardarlo. Cotejo no calcula plazos legales ni
          descuenta festivos.
        </p>
      )}
    </>
  );
}
