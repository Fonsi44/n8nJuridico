import Link from "next/link";
import { ArrowDown, ArrowRight, CheckCheck } from "lucide-react";
import { Publica } from "../componentes/Publica";
import { Tribunal } from "../componentes/arte/Tribunal";
import { Ejemplo } from "../componentes/Ejemplo";
import { leerEjemplo } from "../lib/ejemplo";

export const metadata = {
  title: "Cotejo · Asistente jurídico con citas del BOE",
  description:
    "Pregunte sobre legislación estatal, revise el fragmento citado por la IA y compare las redacciones de un artículo del BOE.",
};

export default async function Portada() {
  const datos = await leerEjemplo().catch(() => undefined);
  return (
    <Publica>
      <div className="portada">
        <section>
          <h1>Antes de citar, coteje.</h1>
          <p>
            Consulte la legislación estatal con IA. Abra el artículo del BOE junto a la respuesta y
            compruebe qué redacción se utilizó.
          </p>
          <div className="linea">
            <Link className="boton primario" href="/mesa">
              Plantear una consulta
              <ArrowRight size={18} />
            </Link>
            {datos ? (
              <a className="accion" href="#ejemplo">
                Ver un cotejo real
                <ArrowDown size={17} />
              </a>
            ) : (
              <Link className="accion" href="/normas">
                Buscar normas
              </Link>
            )}
          </div>
        </section>
        <figure className="ilustracion">
          <Tribunal />
          {datos && (
            <figcaption>
              <a className="acuse" href="#ejemplo">
                <span className="numero-folio">F1</span>
                <span>
                  <strong>Artículo 9 · Arrendamientos urbanos</strong>
                  <span className="linea firma">
                    <CheckCheck size={17} />
                    Cita literal comprobada
                  </span>
                </span>
              </a>
            </figcaption>
          )}
        </figure>
      </div>
      {datos && <Ejemplo datos={datos} />}
      <section className="acceso-publico">
        <div>
          <h2>¿Ya sabe qué ley busca?</h2>
          <p>Vaya al índice de la norma y compare el texto de un artículo en dos fechas.</p>
        </div>
        <Link href="/normas" className="boton">
          Buscar por título
          <ArrowRight size={18} />
        </Link>
      </section>
    </Publica>
  );
}
