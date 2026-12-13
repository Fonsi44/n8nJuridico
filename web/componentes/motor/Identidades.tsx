import { useState } from "react";
import { Dialogo, useDialogo } from "../Dialogo";
import { nombreDocumento, candidatas } from "../../lib/motor/revision";
import type { DatosRevision } from "./Revision";
import type { Mencion, PaginaRevision, Revision } from "../../contratos/motor";

function Asociar({ m, p, r, vista, decidir }: DatosRevision & { m: Mencion; p: PaginaRevision }) {
  const [persona, elegir] = useState("");
  const opciones = candidatas(r, m);
  return (
    <section className="fila-motor">
      <div>
        <h4>{p.texto.slice(m.inicio, m.fin)}</h4>
        <p>
          {nombreDocumento(vista, p.documento_id)} · Página {p.pagina}
        </p>
        <p className="ayuda">Sin fusionar</p>
      </div>
      <div className="acciones-identidad">
        {!!opciones.length && (
          <>
            <select
              aria-label="Identidad confirmada"
              value={persona}
              onChange={(e) => elegir(e.target.value)}
            >
              <option value="">Elija una identidad</option>
              {opciones.map((i) => (
                <option value={i.identidad_id} key={i.identidad_id}>
                  {i.marcador}
                </option>
              ))}
            </select>
            <button
              className="boton"
              disabled={!persona}
              onClick={() =>
                decidir({ accion: "asignar_identidad", mencion_id: m.mencion_id, identidad_id: persona })
              }
            >
              Asignar
            </button>
          </>
        )}
        <button
          className="accion"
          onClick={() =>
            decidir({ accion: "asignar_identidad", mencion_id: m.mencion_id, identidad_id: null })
          }
        >
          Mantener separada
        </button>
      </div>
    </section>
  );
}
type Fusion = Revision["fusiones"][number];
function Propuesta({ f, r, decidir }: DatosRevision & { f: Fusion }) {
  const ventana = useDialogo();
  const marcador = (id: string) => r.identidades.find((i) => i.identidad_id === id)?.marcador;
  const nombres = marcador(f.origen) + " y " + marcador(f.destino);
  function resolver(confirmar: boolean) {
    decidir({ accion: "resolver_fusion", fusion_id: f.fusion_id, confirmar });
    ventana.cerrar();
  }
  return (
    <div className="fila-motor">
      <div>
        <h4>{nombres}</h4>
        <p>{f.motivo}</p>
      </div>
      <div>
        <button className="boton" onClick={ventana.abrir}>
          Revisar fusión
        </button>
      </div>
      <Dialogo titulo="Revisar fusión" clase="decision-motor" referencia={ventana.referencia}>
        <p>¿Corresponden {nombres} a la misma identidad?</p>
        <p>{f.motivo}</p>
        <button className="boton primario" onClick={() => resolver(true)}>
          Confirmar fusión
        </button>
        <button className="boton" onClick={() => resolver(false)}>
          Conservar identidades distintas
        </button>
      </Dialogo>
    </div>
  );
}
export function Identidades(datos: DatosRevision) {
  const { r } = datos;
  const ambiguas = r.paginas.flatMap((p) => p.menciones.filter((m) => m.ambigua).map((m) => ({ p, m })));
  return (
    <section className="decisiones">
      <h3>Menciones ambiguas</h3>
      {ambiguas.map(({ p, m }) => (
        <Asociar key={m.mencion_id} {...{ ...datos, p, m }} />
      ))}
      {!ambiguas.length && <p>No hay menciones ambiguas pendientes.</p>}
      <h3>Fusiones propuestas</h3>
      {r.fusiones.map((f) => (
        <Propuesta key={f.fusion_id} {...datos} f={f} />
      ))}
      {!r.fusiones.length && <p>No hay fusiones pendientes.</p>}
      <h3>Marcadores del expediente</h3>
      <ul className="identidades-motor">
        {r.identidades.map((i) => (
          <li key={i.identidad_id}>
            <strong>{i.marcador}</strong> · {i.confirmada ? "Identidad confirmada" : "Sin confirmar"}
          </li>
        ))}
      </ul>
    </section>
  );
}
const etiquetas = {
  fecha: "Fecha",
  cuantia: "Cuantía",
  profesion: "Profesión",
  organo: "Órgano",
  lugar: "Lugar",
  otro: "Otro dato",
};
const acciones = {
  pendiente: "Pendiente de decisión",
  generalizar: "Datos generalizados",
  conservar: "Se conserva la información",
};
export function Combinaciones({ r, vista, decidir }: DatosRevision) {
  return (
    <section className="decisiones">
      <h3>Cuasi-identificadores</h3>
      <p>{r.riesgo_residual}</p>
      {!r.grupos.length && <p>No se han señalado combinaciones.</p>}
      {r.grupos.map((g, n) => (
        <section className="fila-motor" key={g.grupo_id}>
          <div>
            <h4>
              Grupo {n + 1} · {acciones[g.decision]}
            </h4>
            <dl>
              {g.componentes.map(({ tipo, fuente: f }, i) => (
                <div key={i}>
                  <dt>{etiquetas[tipo]}</dt>
                  <dd>
                    {f.cita}{" "}
                    <span className="ayuda">
                      {nombreDocumento(vista, f.documento_id)} · Página&nbsp;{f.pagina}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h4>Generalización propuesta</h4>
            <blockquote className="texto-legal">{g.propuesta}</blockquote>
            <div className="linea">
              <button
                className="boton"
                onClick={() =>
                  decidir({ accion: "tratar_grupo", grupo_id: g.grupo_id, generalizar: true })
                }
              >
                Generalizar
              </button>
              <button
                className="accion"
                onClick={() =>
                  decidir({ accion: "tratar_grupo", grupo_id: g.grupo_id, generalizar: false })
                }
              >
                Conservar datos
              </button>
            </div>
          </div>
        </section>
      ))}
    </section>
  );
}
