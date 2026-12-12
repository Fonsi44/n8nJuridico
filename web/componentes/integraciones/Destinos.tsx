"use client";
type Opcion = { nombre: string; servicio: string };
export function Destinos({
  opciones,
  valor,
  elegir,
  ocupada,
}: {
  opciones: Opcion[];
  valor: string;
  elegir: (v: string) => void;
  ocupada: boolean;
}) {
  return (
    <fieldset className="destinos" disabled={ocupada}>
      <legend>Destino</legend>
      <div>
        {opciones.map((op) => (
          <label key={op.servicio}>
            <input
              type="radio"
              name="destino"
              checked={op.servicio === valor}
              onChange={() => elegir(op.servicio)}
            />
            {op.nombre}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
