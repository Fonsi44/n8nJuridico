import {
  advertencia,
  credito,
  fechasInforme,
  sinRuta,
  sinSello,
  textoInforme,
  type CasoAlquiler,
} from "../lib/caso-alquiler";
import { fecha } from "../lib/fecha";

type Propiedades = { caso: CasoAlquiler };

export function AvanceAlquiler({ caso }: Propiedades) {
  return (
    <figure className="avance-alquiler">
      <figcaption>Alquiler de vivienda · Respuesta grabada</figcaption>
      <blockquote>«{caso.cita}»</blockquote>
      <div>
        <span>{caso.fuente}</span>{" "}
        <span>
          Referencia del <time dateTime={caso.referencia}>{fecha(caso.referencia)}</time>
        </span>
      </div>
    </figure>
  );
}

export function InformeAlquiler({ caso }: Propiedades) {
  return (
    <section className="informe-alquiler" aria-labelledby="asunto-024">
      <h2 id="asunto-024">{caso.titulo}</h2>
      <div className="contraste-alquiler">
        <div>
          <h3>Borrador</h3>
          <p>«{caso.borrador}»</p>
        </div>
        <div>
          <h3>Cita literal</h3>
          <blockquote>«{caso.cita}»</blockquote>
        </div>
      </div>
      <p className="limite-alquiler">{caso.limite}</p>
      <div className="detalle-alquiler">
        <div>
          <h3>Procedencia y fechas</h3>
          <p>{caso.fuente}</p>
          <p>Disposición de la redacción · {caso.disposicion}</p>
          {fechasInforme(caso).map(([rotulo, iso]) => (
            <p key={rotulo}>
              {iso ? (
                <>
                  {rotulo} · <time dateTime={iso}>{fecha(iso)}</time>
                </>
              ) : (
                sinSello
              )}
            </p>
          ))}
          <p>{credito}</p>
          <p>
            <a href={caso.enlaceBOE}>Consultar el artículo en el BOE</a>
          </p>
          {caso.rutaFijada ? (
            <>
              <p>
                <a href={caso.rutaFijada}>Abrir esta redacción en la copia</a>
              </p>
              <p className="ayuda">{advertencia}</p>
            </>
          ) : (
            <p>{sinRuta}</p>
          )}
        </div>
        <div>
          <h3>Preguntas pendientes</h3>
          <ul>
            {caso.pendientes.map((pregunta) => (
              <li key={pregunta}>{pregunta}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="descarga-alquiler">
        <a
          className="boton primario"
          download="asunto-024-alquiler.txt"
          href={"data:text/plain;charset=utf-8," + encodeURIComponent(textoInforme(caso))}
        >
          Descargar informe de muestra (TXT)
        </a>
        <p>
          Ejemplo fijo de la grabación. El informe se mantiene al explorar otras frases, versiones o la
          abstención.
        </p>
      </div>
    </section>
  );
}
