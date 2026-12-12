import type { Expediente } from "@/lib/expedientes/contrato";
export type Anotacion = Expediente["tareas"][number];

export function CamposAgenda({ clase, actual }: { clase: Anotacion["clase"]; actual?: Anotacion }) {
  return (
    <>
      <label>
        Descripción
        <input name="titulo" defaultValue={actual?.titulo} maxLength={200} required />
      </label>
      <label>
        {clase === "plazo" ? "Fecha del plazo" : "Fecha de la tarea"}
        <input
          name="fecha"
          defaultValue={actual?.fecha}
          type="date"
          min="0001-01-01"
          max="9999-12-31"
          required
        />
      </label>
      {clase === "plazo" && (
        <p className="ayuda">
          Compruebe el día de vencimiento antes de guardarlo. Cotejo no calcula plazos legales ni
          descuenta festivos.
        </p>
      )}
    </>
  );
}
