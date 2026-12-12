import { useState } from "react";
import { fecha } from "../../lib/fecha";
import type { Cuestion } from "../../contratos/motor";
import type { Entorno } from "./Panel";
import { Pasaje } from "./Hechos";

type Editable = Exclude<Cuestion, { estado: "abstenida" }>;
function FechaJuridica({ cuestion: q, decidir }: Pick<Entorno, "decidir"> & { cuestion: Editable }) {
  const [valor, editar] = useState(q.fecha_juridica);
  const confirmada = q.estado === "confirmada";
  const sinCambios = confirmada && valor === q.fecha_juridica;
  return (
    <div className="fecha-juridica">
      <h4>{confirmada ? "Fecha confirmada" : "Fecha propuesta"}</h4>
      <time dateTime={q.fecha_juridica}>{fecha(q.fecha_juridica)}</time>
      <label>
        Fecha jurídica
        <input
          type="date"
          min="0001-01-01"
          max="9999-12-31"
          required
          value={valor}
          onChange={(e) => editar(e.currentTarget.value)}
        />
      </label>
      <button
        className="boton"
        disabled={!valor || sinCambios}
        onClick={() =>
          decidir({
            accion: "confirmar_fecha",
            cuestion_id: q.cuestion_id,
            fecha_juridica: valor,
            fundamento: q.fundamento,
          })
        }
      >
        {confirmada ? "Corregir fecha" : "Confirmar fecha"}
      </button>
    </div>
  );
}
export function Cuestiones({ vista, decidir }: Entorno) {
  return (
    <section>
      <h2>Cuestiones y fechas jurídicas</h2>
      <p className="bajada-motor">
        La fecha jurídica determina qué redacción de la norma se consulta. Revise el pasaje y corrija la
        fecha si procede.
      </p>
      {!vista.cuestiones.length && (
        <p className="vacio-motor">
          No hay cuestiones disponibles. Consulte el progreso del expediente.
        </p>
      )}
      {vista.cuestiones.map((q) => (
        <section className="cuestion-motor" key={q.cuestion_id} aria-label={q.pregunta}>
          <div>
            <h3>{q.pregunta}</h3>
            {q.fundamento && (
              <>
                <h4>Fundamento</h4>
                <Pasaje vista={vista} fuente={q.fundamento} />
              </>
            )}
          </div>
          {q.estado === "abstenida" ? (
            <div>
              <h4>Abstención</h4>
              <p>{q.motivo}</p>
            </div>
          ) : (
            <FechaJuridica
              key={q.fecha_juridica + "/" + q.estado + "/" + vista.progreso.huella_entrada}
              cuestion={q}
              decidir={decidir}
            />
          )}
        </section>
      ))}
    </section>
  );
}
