import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Publica } from "../../componentes/Publica";
import { Fotografia } from "../../componentes/Fotografia";
import { Metricas } from "../../componentes/Metricas";
import { Button } from "../../componentes/ui/button";
import "./metodo.css";

export const metadata = {
  title: "Cómo verificamos",
  description:
    "Qué contrasta Cotejo con la legislación consolidada del BOE disponible en la copia local, cuándo se abstiene y qué exige revisión profesional.",
};

const pasos = [
  [
    "La pregunta y su fecha",
    "El asistente busca artículos relacionados con la pregunta en la legislación consolidada del BOE disponible en la copia local. La fecha del caso determina qué redacción se consulta. Si falta una fecha necesaria, puede pedir que la precise.",
  ],
  [
    "La cita en su contexto",
    "El asistente contrasta el fragmento citado con el texto de la redacción elegida. En la respuesta, pulse F1 para leer el artículo con el pasaje señalado. Puede comparar esa redacción con otra fecha en la regla de vigencia.",
  ],
  [
    "Cuando falta respaldo",
    "El asistente retira las frases que no pasan los controles y permite ver el motivo. Si la evidencia resulta insuficiente, puede abstenerse. La consulta muestra qué buscó y las normas candidatas que haya encontrado.",
  ],
];

export default function Metodo() {
  return (
    <Publica>
      <article className="metodo">
        <header>
          <div>
            <h1>Cómo verificamos</h1>
            <p>
              Una cita literal permite localizar las palabras de la ley. Decidir si esa ley se aplica a
              su caso exige revisar los hechos y la fecha.
            </p>
            <Button asChild>
              <Link href="/#ejemplo">
                Ver el cotejo del alquiler <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <Fotografia
            src="/fotos/portico.jpg"
            alt="Fachada de la Biblioteca Nacional de España en Madrid"
            width={1920}
            height={1280}
            sizes="(max-width:760px) 94vw, 46vw"
            principal
          />
        </header>
        <div className="pasos-metodo">
          {pasos.map(([titulo, texto]) => (
            <section key={titulo}>
              <h2>{titulo}</h2>
              <p>{texto}</p>
            </section>
          ))}
        </div>
        <section className="alcance">
          <h2>Qué queda fuera</h2>
          <div>
            <p>
              Legislación consolidada del BOE disponible en la copia local. No incluye jurisprudencia.
              La marca más reciente de la copia no demuestra que todas las normas estén actualizadas.
            </p>
            <p>
              La coincidencia literal no acredita que la interpretación sea correcta. Aplicar la norma
              al caso exige revisión profesional.
            </p>
            <p>
              El texto consolidado es informativo. Para comprobar los efectos jurídicos, consulte la
              publicación oficial y sus modificaciones. La consolidación puede tardar en incorporar
              cambios.
            </p>
            <Link className="linea" href="/normas">
              Consultar una norma <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </section>
        <Metricas />
      </article>
    </Publica>
  );
}
