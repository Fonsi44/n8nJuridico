import type { Metadata } from "next";
import Link from "next/link";
import { Publica } from "../../../componentes/Publica";
import { fichaConfianza } from "../../../lib/metodo/confianza";
import estilos from "./confianza.module.css";

export const metadata: Metadata = {
  title: fichaConfianza.titulo,
  description:
    "Borrador para despachos sobre el segundo factor comprobado en local y los controles pendientes de verificación o aprobación.",
  robots: { index: false, follow: false },
};

export default function Confianza() {
  const { titulo, aviso, fecha, apartados } = fichaConfianza;
  return (
    <Publica>
      <article className={`articulo ${estilos.ficha}`}>
        <header>
          <h1>{titulo}</h1>
          <p>
            <strong>{aviso}</strong>
          </p>
          <p>
            Fecha de corte de la ficha · <time dateTime={fecha}>{fecha}</time>
          </p>
          <a
            className={estilos.descarga}
            href="/metodo/confianza/comite"
            download="cotejo-confianza.txt"
          >
            Descargar ficha para el comité (TXT)
          </a>
        </header>
        {apartados.map(({ id, titulo, estado, detalle }) => (
          <section key={id} id={id} aria-labelledby={`titulo-${id}`}>
            <h2 id={`titulo-${id}`}>{titulo}</h2>
            <p>
              <strong>{estado}</strong>
            </p>
            <p>{detalle}</p>
          </section>
        ))}
        <nav aria-label="Método y borradores legales">
          <Link prefetch={false} href="/metodo">
            Cómo verificamos
          </Link>
          <Link prefetch={false} href="/legal/aviso">
            Aviso legal (borrador)
          </Link>
          <Link prefetch={false} href="/legal/privacidad">
            Privacidad (borrador)
          </Link>
          <Link prefetch={false} href="/legal/condiciones">
            Condiciones (borrador)
          </Link>
        </nav>
      </article>
    </Publica>
  );
}
