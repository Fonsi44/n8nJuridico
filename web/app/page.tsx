import Link from "next/link";
import { ArrowDown, ArrowRight, CheckCheck } from "lucide-react";
import { Publica } from "../componentes/Publica";
import { Legajo } from "../componentes/arte/Legajo";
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
            Consulte la legislación estatal del BOE con IA. Vaya de la respuesta al párrafo exacto y
            compare qué cambió en la ley.
          </p>
          <div className="linea">
            {datos ? (
              <a className="boton primario" href="#ejemplo">
                Ver un cotejo real
                <ArrowDown size={18} />
              </a>
            ) : (
              <Link className="boton primario" href="/normas">
                Buscar normas <ArrowRight size={18} />
              </Link>
            )}
            <Link className="accion" href="/metodo">
              Cómo verificamos
            </Link>
          </div>
          {datos && (
            <span className="nota-portada">Sin registro · Ejemplo grabado, sin enviar una consulta</span>
          )}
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
        <figure>
          <Legajo />
        </figure>
        <div>
          <h2>¿Ya sabe qué ley busca?</h2>
          <p>
            Abra el índice de la norma y compare el texto de un artículo en dos fechas. La búsqueda por
            título está abierta, sin cuenta.
          </p>
          <div className="linea">
            <Link href="/normas" className="boton primario">
              Buscar por título <ArrowRight size={18} />
            </Link>
            <Link href="/mesa" className="accion">
              Plantear una consulta <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    </Publica>
  );
}
