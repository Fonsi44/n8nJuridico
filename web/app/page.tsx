import Link from "next/link";
import { Fotografia } from "../componentes/Fotografia";
import { ArrowDown, ArrowUpRight, Search } from "lucide-react";
import { Publica } from "../componentes/Publica";
import { AvanceAlquiler, InformeAlquiler } from "../componentes/CasoAlquiler";
import { casoAlquiler } from "../lib/caso-alquiler";
import { Ejemplo } from "../componentes/Ejemplo";
import { Button } from "../componentes/ui/button";
import { leerEjemplo } from "../lib/ejemplo";

export const metadata = {
  title: "Cotejo · Asistente jurídico con citas del BOE",
  description:
    "Consulte la legislación consolidada disponible en la copia del BOE y compare redacciones de un artículo",
};

function Busqueda() {
  return (
    <section className="acceso-publico">
      <Fotografia
        src="/fotos/congreso.jpg"
        width={1920}
        height={1440}
        sizes="(max-width:820px) 100vw, 45vw"
        alt="Columnas de la fachada del Congreso de los Diputados en Madrid"
      />
      <div>
        <h2>¿Qué norma necesita?</h2>
        <p>
          La copia incluye normas estatales y autonómicas. Su cobertura es parcial. Busque por título,
          número o año.
        </p>
        <form role="search" action="/normas" method="get" className="buscar-portada">
          <input
            type="search"
            aria-label="Título de la norma"
            name="q"
            placeholder="Ley 29/1994 o arrendamientos urbanos…"
            minLength={2}
            maxLength={170}
            autoComplete="off"
            required
          />
          <Button type="submit">
            <Search size={17} aria-hidden="true" />
            Buscar
          </Button>
        </form>
      </div>
    </section>
  );
}

const presentacion = "Consulte una norma y compare sus redacciones en la copia del BOE";

function BaseJuridica() {
  return (
    <section className="continuar base-juridica">
      <h2>Cotejo y su base jurídica</h2>
      <div>
        <p>
          Aquí puede leer un pasaje y comparar redacciones. La cobertura de la copia es parcial.
          Contraste la interpretación con otras fuentes, incluida la jurisprudencia.
        </p>
        <div className="linea">
          <Link href="/metodo" prefetch={false}>
            Límites de la demostración
          </Link>
          <Link href="/legal/privacidad" prefetch={false}>
            Leer el borrador de privacidad
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function Portada() {
  const datos = await leerEjemplo().catch(() => undefined);
  const caso = datos && casoAlquiler(datos);
  return (
    <Publica sello={datos ? (datos.sello ?? "") : undefined}>
      <div className="presentacion">
        <header className="apertura">
          <Fotografia
            className="imagen-apertura"
            src="/fotos/biblioteca.jpg"
            width={1920}
            height={1280}
            sizes="126vw"
            principal
            alt="Estanterías de madera y globos terráqueos en la Biblioteca de la Universidad de Salamanca"
          />
          <div className="titular">
            <h1>¿Dónde lo dice la ley?</h1>
            {caso ? <AvanceAlquiler caso={caso} /> : <p>{presentacion}</p>}
            <div className="linea">
              <Button asChild size="lg">
                {datos ? (
                  <a href="#ejemplo">
                    Ver un cotejo real <ArrowDown size={17} aria-hidden="true" />
                  </a>
                ) : (
                  <Link href="/normas">Buscar normas</Link>
                )}
              </Button>
              <span>Sin registro</span>
            </div>
          </div>
        </header>
        {datos ? (
          <>
            <Ejemplo datos={datos} />
            {caso ? (
              <InformeAlquiler caso={caso} />
            ) : (
              <p className="sin-ejemplo" role="status">
                El informe de muestra no está disponible.
              </p>
            )}
          </>
        ) : (
          <p className="sin-ejemplo" role="status">
            No se pudo cargar el ejemplo. Puede buscar una norma o volver a intentarlo en unos instantes.
          </p>
        )}
        <BaseJuridica />
        <section className="continuar" id="expedientes">
          <h2>De la consulta al expediente.</h2>
          <div>
            <p>
              Guarde una respuesta con sus fuentes, anote lo que queda por revisar y asigne fecha a las
              tareas. Usted decide qué asuntos comparte con su despacho.
            </p>
            <Button asChild>
              <Link href="/mesa">
                Abrir la mesa <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </Button>
          </div>
        </section>
        <Busqueda />
      </div>
    </Publica>
  );
}
