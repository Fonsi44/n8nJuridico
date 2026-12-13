import { useState } from "react";
import { Info } from "lucide-react";
import { Fuente } from "../Fuente";
import { fecha } from "../../lib/fecha";
import { rutaRedaccion } from "../../lib/boe/articulo";
import { corresponde } from "../../lib/motor/resultados";
import type { Dictamen } from "../../contratos/motor";
import { Pasaje, type DatosAnalisis } from "./Hechos";

type Premisa = Dictamen["premisas"][number];
type Conclusion = Dictamen["conclusiones"][number];
const momento = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

function Ley({ c }: { c: Premisa["leyes"][number] }) {
  return (
    <figure className="pasaje-motor">
      <blockquote className="texto-legal">{c.cita}</blockquote>
      <figcaption>
        <a
          href={rutaRedaccion(c.norma_id, c.bloque_id, {
            redaccion: c.fecha_vigencia,
            fijada: c.version_id,
          })}
        >
          {c.articulo} · {c.norma}
        </a>
        <span>
          {c.norma_id} · Bloque {c.bloque_id}
        </span>
        <span>
          Redacción del {fecha(c.fecha_vigencia)} fijada por {c.version_id}
        </span>
        <span>Fecha jurídica del {fecha(c.fecha_juridica)}</span>
        <Fuente sello={c.fecha_copia} />
      </figcaption>
    </figure>
  );
}

function Fallo({ c }: { c: Conclusion }) {
  return (
    <div className="conclusion-motor">
      <h4>Conclusión retirada</h4>
      <p className="texto-legal">{c.texto}</p>
      <p className="error">{c.motivo}</p>
      <p className="ayuda">Premisas {c.premisas.join(", ")}</p>
    </div>
  );
}

function Conclusiones({ d }: { d: Dictamen }) {
  const publicadas = d.conclusiones.filter((c) => c.estado === "verificada");
  const retiradas = d.conclusiones.filter((c) => c.estado === "retirada");
  return (
    <section className="conclusiones-motor">
      <h3>{publicadas.length > 1 ? "Conclusiones" : "Conclusión"}</h3>
      {!publicadas.length && <p>No hay conclusiones que superen la verificación.</p>}
      {publicadas.map((c, i) => (
        <div className="conclusion-motor" key={i}>
          <p className="texto-legal">{c.texto}</p>
          <div className="linea">
            <strong>Se apoya en</strong>
            {c.premisas.map((n) => (
              <a href={"#premisa-" + n} key={n}>
                Premisa {n}
              </a>
            ))}
          </div>
        </div>
      ))}
      {!!retiradas.length && (
        <div className="retiradas-motor">
          {retiradas.map((c, i) => (
            <Fallo c={c} key={i} />
          ))}
        </div>
      )}
    </section>
  );
}

function Bases({ vista, d, historica }: DatosAnalisis & { d: Dictamen; historica: boolean }) {
  return (
    <section className="premisas-motor">
      <h3>Premisas y fuentes</h3>
      <ol>
        {d.premisas.map((p) => (
          <li id={"premisa-" + p.numero} tabIndex={-1} key={p.numero}>
            <div>
              <h4 className={p.estado === "fallida" ? "error" : undefined}>
                Premisa {p.numero}
                {p.estado === "fallida" ? " · Fallida" : ""}
              </h4>
              <p className="texto-legal">{p.texto}</p>
              {p.motivo && <p className="error">{p.motivo}</p>}
            </div>
            <div>
              {p.documentos.map((f, i) => (
                <Pasaje key={i} vista={vista} fuente={f} historica={historica} />
              ))}
              {p.leyes.map((c, i) => (
                <Ley c={c} key={i} />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Entradas({ d }: { d: Dictamen }) {
  return (
    <details className="huellas-motor">
      <summary>Datos de la versión</summary>
      <dl>
        <dt>Identificador</dt>
        <dd>{d.dictamen_id}</dd>
        <dt>Huella de entrada</dt>
        <dd>{d.entradas.huella_entrada}</dd>
        <dt>Marca de la copia</dt>
        <dd>{d.entradas.manifiesto.marca_copia}</dd>
        <dt>Huella del índice</dt>
        <dd>{d.entradas.manifiesto.huella_indice}</dd>
        <dt>Redacciones recuperadas</dt>
        <dd>{d.entradas.versiones_recuperadas.join(", ") || "Ninguna"}</dd>
      </dl>
    </details>
  );
}
export function Dictamenes({ vista }: DatosAnalisis) {
  const [numero, elegir] = useState<number>();
  const lista = [...vista.dictamenes].sort((a, b) => b.version - a.version);
  const d = lista.find((x) => x.version === numero) ?? lista[0];
  if (!d)
    return (
      <section>
        <h2>Dictamen</h2>
        <p className="vacio-motor">
          No hay versiones disponibles. Consulte las cuestiones y el progreso del expediente.
        </p>
      </section>
    );
  const historica = lista[0] !== d || !corresponde(vista, d);
  return (
    <section className="dictamen-motor">
      <h2>Dictamen</h2>
      <div className="aviso-dictamen">
        <Info size={20} aria-hidden="true" />
        <p>
          <strong>Contenido generado por IA</strong>
          <span>{d.aviso}</span>
        </p>
      </div>
      <div className="entre version-motor">
        <label>
          Versión del dictamen
          <select value={d.version} onChange={(e) => elegir(Number(e.target.value))}>
            {lista.map((x) => (
              <option value={x.version} key={x.version}>
                Versión {x.version}
              </option>
            ))}
          </select>
        </label>
        <div>
          <time dateTime={d.fecha}>{momento.format(new Date(d.fecha))} (Madrid)</time>
          <p className="ayuda">Modelo · {d.modelo}</p>
          <p className="ayuda">Motor · {d.motor}</p>
        </div>
      </div>
      {historica && (
        <p role="status" className="historica-motor">
          <strong>Versión anterior.</strong> Esta lectura conserva los datos y las fechas con los que se
          generó. Puede haber cambios en el expediente.
        </p>
      )}
      <article key={d.dictamen_id} aria-label={"Dictamen, versión " + d.version}>
        <Conclusiones d={d} />
        <Bases vista={vista} d={d} historica={historica} />
        <Entradas d={d} />
      </article>
    </section>
  );
}
