import { Publica } from "../../componentes/Publica";
import "./creditos.css";

export const metadata = { title: "Créditos fotográficos · Cotejo" };

const fotografias = [
  {
    titulo: "Biblioteca de la Universidad de Salamanca",
    autor: "Carlos Reusser Monsalvez",
    descripcion: "Las estanterías de madera y la mesa con dos globos terráqueos, en color.",
    fuente:
      "https://commons.wikimedia.org/wiki/File:Biblioteca_de_la_Universidad_de_Salamanca_(30041998444).jpg",
    licencia: "CC BY 2.0",
    url: "https://creativecommons.org/licenses/by/2.0/",
  },
  {
    titulo: "Antigua Librería de la Universidad de Salamanca (s. XIII)",
    autor: "Carlos Reusser Monsalvez",
    descripcion: "Sala de lectura bajo los arcos de la biblioteca, en blanco y negro.",
    fuente:
      "https://commons.wikimedia.org/wiki/File:Antigua_Librer%C3%ADa_de_la_Universidad_de_Salamanca_(s._XIII)_(30183859623).jpg",
    licencia: "CC0 1.0 Universal",
    url: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
  {
    titulo: "Biblioteca Nacional de España",
    autor: "Emilio J. Rodríguez Posada (Emijrp)",
    descripcion:
      "Fachada de la Biblioteca Nacional en Madrid. El encuadre y los cambios de tamaño y compresión de esta fotografía se distribuyen bajo la misma licencia CC BY-SA 2.0.",
    fuente:
      "https://commons.wikimedia.org/wiki/File:Biblioteca_Nacional_de_Espa%C3%B1a_(25764730141).jpg",
    licencia: "CC BY-SA 2.0",
    url: "https://creativecommons.org/licenses/by-sa/2.0/",
  },
  {
    titulo: "Columnas y fachada del Congreso de los Diputados de España",
    autor: "Dilema",
    descripcion: "Detalle del pórtico del Palacio de las Cortes, en Madrid.",
    fuente:
      "https://commons.wikimedia.org/wiki/File:Columnas_y_fachada_del_Congreso_de_los_Diputados_de_Espa%C3%B1a.JPG",
    licencia: "CC BY 3.0",
    url: "https://creativecommons.org/licenses/by/3.0/",
  },
];

export default function Creditos() {
  return (
    <Publica>
      <article className="creditos-fotograficos">
        <header>
          <h1>Créditos fotográficos</h1>
          <p>
            El encuadre, el tamaño y la compresión de estas fotografías de Wikimedia Commons se adaptan a
            la pantalla. La imagen de portada incorpora una sombra para facilitar la lectura.
          </p>
        </header>
        {fotografias.map((foto) => (
          <section key={foto.fuente}>
            <div>
              <h2>{foto.titulo}</h2>
              <p>{foto.descripcion}</p>
            </div>
            <div>
              <p>
                Fotografía de <strong>{foto.autor}</strong>
              </p>
              <a href={foto.fuente} aria-label={"Ficha en Wikimedia Commons de " + foto.titulo}>
                Ficha en Wikimedia Commons
              </a>
              <p>{foto.licencia}</p>
              <a href={foto.url}>{foto.url}</a>
            </div>
          </section>
        ))}
      </article>
    </Publica>
  );
}
