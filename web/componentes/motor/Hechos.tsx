import { useState } from "react";
import { CalendarDays, Columns2 } from "lucide-react";
import { nombreDocumento } from "../../lib/motor/revision";
import type { VistaMotor, ReferenciaPasaje } from "../../contratos/motor";
import { Dialogo, useDialogo } from "../Dialogo";
import { fecha } from "../../lib/fecha";

export type DatosAnalisis = { vista: VistaMotor };
type Hecho = VistaMotor["hechos"][number];
const tipos = { hecho: "Hecho", parte: "Parte", cuantia: "Cuantía", plazo: "Plazo mencionado" };
type DatosPasaje = DatosAnalisis & { fuente: ReferenciaPasaje; historica?: boolean };
function origenPasaje({ vista, fuente: f, historica }: DatosPasaje) {
  if (historica) return;
  const pagina = vista.revision?.paginas.find(
    (p) => p.documento_id === f.documento_id && p.pagina === f.pagina,
  );
  const tramo = pagina?.pasajes.find((p) => p.pasaje_id === f.pasaje_id);
  if (pagina && tramo) return { pagina, tramo };
}
function Contexto({ datos }: { datos: DatosPasaje }) {
  const origen = origenPasaje(datos);
  if (!origen) return null;
  const { pagina, tramo } = origen;
  const literal = pagina.texto.slice(tramo.inicio, tramo.fin);
  const cita = datos.fuente.cita;
  const pos = literal.indexOf(cita);
  const unica = pos >= 0 && pos === literal.lastIndexOf(cita);
  return (
    <div className="texto-legal">
      {unica ? (
        <>
          {literal.slice(0, pos)}
          <mark>{cita}</mark>
          {literal.slice(pos + cita.length)}
        </>
      ) : (
        literal
      )}
    </div>
  );
}

export function Pasaje(datos: DatosPasaje) {
  const { vista, fuente: f } = datos;
  const ventana = useDialogo();
  const [abierto, mostrar] = useState(false);
  const procedencia = nombreDocumento(vista, f.documento_id) + " · Página " + f.pagina;
  const identificador = (
    <span className="ayuda">
      Pasaje <bdi>{f.pasaje_id}</bdi>
    </span>
  );
  return (
    <figure className="pasaje-motor">
      <blockquote className="texto-legal">{f.cita}</blockquote>
      <figcaption>
        {procedencia}
        {origenPasaje(datos) ? (
          <>
            <button
              className="leer-pasaje"
              onClick={() => {
                mostrar(true);
                ventana.abrir();
              }}
            >
              Leer pasaje
            </button>
            <Dialogo
              titulo={procedencia}
              referencia={ventana.referencia}
              clase="contexto-pasaje"
              alCerrar={() => mostrar(false)}
            >
              {abierto && <Contexto datos={datos} />}
              {identificador}
            </Dialogo>
          </>
        ) : (
          identificador
        )}
      </figcaption>
    </figure>
  );
}

function FilaHecho({ vista, h }: DatosAnalisis & { h: Hecho }) {
  return (
    <li>
      <div className="fecha-motor">
        <strong>{h.fecha ? <time dateTime={h.fecha}>{fecha(h.fecha)}</time> : "Sin fecha"}</strong>
        <span>{tipos[h.tipo]}</span>
        {h.incierta && <em>Fecha incierta</em>}
      </div>
      <div>
        <h3>{h.texto}</h3>
        {h.motivo && <p className="error">{h.motivo}</p>}
        <Pasaje vista={vista} fuente={h.fuente} />
      </div>
    </li>
  );
}
function porFecha(a: Hecho, b: Hecho) {
  if (!a.fecha) return b.fecha ? 1 : 0;
  if (!b.fecha) return -1;
  return a.fecha.localeCompare(b.fecha);
}
export function Hechos({ vista }: DatosAnalisis) {
  const [tipo, filtrar] = useState("");
  const lista = vista.hechos.filter((h) => !tipo || tipo === h.tipo);
  const activos = lista.filter((h) => h.estado === "verificado").sort(porFecha);
  const retirados = lista.filter((h) => h.estado === "retirado");
  return (
    <section>
      <h2>Hechos y cronología</h2>
      <p className="bajada-motor">
        Coteje las fechas con el pasaje de origen. Los plazos se muestran tal como aparecen en el
        documento, sin calcular vencimientos.
      </p>
      <div className="entre filtro-motor">
        <strong className="linea">
          <CalendarDays size={18} />
          <span role="status">
            {activos.length === 1 ? "1 anotación" : activos.length + " anotaciones"}
          </span>
        </strong>
        <select aria-label="Tipo de hecho" value={tipo} onChange={(e) => filtrar(e.target.value)}>
          <option value="">Todos los tipos</option>
          <option value="hecho">Hechos</option>
          <option value="parte">Partes</option>
          <option value="cuantia">Cuantías</option>
          <option value="plazo">Plazos mencionados</option>
        </select>
      </div>
      <ol aria-label="Cronología" className="cronologia-motor">
        {activos.map((h) => (
          <FilaHecho key={h.hecho_id} h={h} vista={vista} />
        ))}
      </ol>
      {!activos.length && (
        <p className="vacio-motor">
          {tipo
            ? "No hay anotaciones de este tipo. Pruebe con otro filtro."
            : "Todavía no hay hechos verificados. Consulte el progreso del expediente."}
        </p>
      )}
      {!!retirados.length && (
        <section aria-label="Hechos retirados" className="retiradas-motor">
          <h3>Hechos retirados</h3>
          <ol className="cronologia-motor">
            {retirados.map((h) => (
              <FilaHecho key={h.hecho_id} h={h} vista={vista} />
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}
export function Contradicciones({ vista }: DatosAnalisis) {
  return (
    <section>
      <h2>Contradicciones</h2>
      <p className="bajada-motor">Compare los dos pasajes y compruebe el contexto de la discrepancia.</p>
      {!vista.contradicciones.length && (
        <p className="vacio-motor">
          El motor no ha devuelto contradicciones verificadas. Revise las fuentes antes de concluir.
        </p>
      )}
      {vista.contradicciones.map((c) => (
        <section className="contradiccion-motor" aria-label={c.descripcion} key={c.contradiccion_id}>
          <h3 className="linea">
            <Columns2 size={20} />
            {c.descripcion}
          </h3>
          <p className="ayuda">
            {c.origen === "determinista" ? "Comparación de datos" : "Propuesta del modelo"} · Relación
            verificada
          </p>
          <div>
            <Pasaje vista={vista} fuente={c.izquierda} />
            <Pasaje vista={vista} fuente={c.derecha} />
          </div>
        </section>
      ))}
    </section>
  );
}
