"use client";
import { IconoServicio } from "./IconoServicio";

type Opcion = { nombre: string; servicio: string };
export function Destinos({
  opciones,
  leyenda = "Destino",
  valor,
  elegir,
  ocupada,
}: {
  opciones: Opcion[];
  leyenda?: string;
  valor: string;
  elegir: (v: string) => void;
  ocupada: boolean;
}) {
  return (
    <fieldset className="destinos" disabled={ocupada}>
      <legend>{leyenda}</legend>
      <div>
        {opciones.map((op) => (
          <label key={op.servicio}>
            <input
              type="radio"
              name={leyenda}
              checked={op.servicio === valor}
              onChange={() => elegir(op.servicio)}
            />
            <IconoServicio servicio={op.servicio} />
            <span>{op.nombre}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
