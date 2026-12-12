import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Publica } from "../componentes/Publica";

export default function Portada() {
  return (
    <Publica>
      <div className="portada">
        <section>
          <h1>La respuesta jurídica, con el artículo a la vista</h1>
          <p>
            Consulte legislación estatal y contraste las citas de la respuesta con el texto del BOE y la
            redacción aplicada.
          </p>
          <div className="linea">
            <Link className="boton primario" href="/mesa">
              Plantear una consulta
              <ArrowRight size={18} />
            </Link>
            <Link className="accion" href="/metodo">
              Cómo verificamos
            </Link>
          </div>
        </section>
        <div className="legajo" aria-hidden="true">
          <div className="hoja-portada">
            <div className="entre">
              <span>Folio de cotejo</span>
              <span>¶</span>
            </div>
            <strong>§</strong>
            <span>Texto de la norma</span>
            <div className="renglones">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="entre">
              <span>Redacción aplicada</span>
              <span>Fecha</span>
            </div>
          </div>
        </div>
      </div>
    </Publica>
  );
}
