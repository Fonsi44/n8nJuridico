import { Publica } from "../../componentes/Publica";
import { Lupa } from "../../componentes/arte/Lupa";
import { Metricas } from "../../componentes/Metricas";
export const metadata = { title: "Cómo verificamos" };
export default function Metodo() {
  return (
    <Publica>
      <article className="articulo">
        <div className="entre cabecera-metodo">
          <h1>Cómo verificamos</h1>
          <Lupa />
        </div>
        <p>
          El asistente busca en la legislación consolidada estatal del BOE. Puede abstenerse si no
          encuentra respaldo suficiente.
        </p>
        <h2>Qué texto se utiliza</h2>
        <p>
          La búsqueda reúne los artículos relacionados con la pregunta. La fecha de referencia determina
          qué redacción se usa. Si falta una fecha necesaria, el asistente puede pedir que la precise.
        </p>
        <h2>Qué significa una cita comprobada</h2>
        <p>
          El sistema comprueba que la cita aparece en el texto de la versión elegida y retira frases que
          no pasan los controles. Abra el folio para leer el artículo en su contexto.
        </p>
        <h2>Qué queda fuera</h2>
        <p>
          La comprobación literal no acredita que la interpretación sea correcta o que se ajuste a su
          caso. La búsqueda no incluye jurisprudencia.
        </p>
        <p>
          El texto consolidado tiene carácter informativo. Para comprobar los efectos jurídicos, consulte
          la publicación oficial y sus modificaciones.
        </p>
        <Metricas />
      </article>
    </Publica>
  );
}
