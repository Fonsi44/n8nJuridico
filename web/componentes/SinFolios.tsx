import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { Fotografia } from "./Fotografia";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";

export function SinFolios() {
  return (
    <div className="sin-folios">
      <section>
        <h3>Consulte una norma</h3>
        <form action="/normas" method="get" role="search" className="buscar-en-mesa">
          <input
            type="search"
            name="q"
            aria-label="Buscar una norma desde los folios"
            placeholder="Título, número o año…"
            minLength={2}
            maxLength={170}
            autoComplete="off"
            required
          />
          <Button type="submit" variant="ghost" size="icon" aria-label="Buscar por título">
            <Search size={18} />
          </Button>
        </form>
        <p className="ayuda">Busca por título en la legislación estatal consolidada del BOE.</p>
      </section>
      <Separator />
      <section className="guia-folio">
        <Fotografia
          src="/fotos/sala.jpg"
          alt="Sala de la antigua biblioteca de la Universidad de Salamanca"
          width={1920}
          height={1280}
          sizes="(max-width:760px) 90vw, 32vw"
        />
        <h3>De la cita al artículo</h3>
        <p>
          Al elegir un folio en la respuesta, aquí podrá leer el pasaje y comparar las redacciones de la
          ley.
        </p>
        <Link className="linea" href="/#ejemplo">
          Ver el ejemplo de alquiler <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
