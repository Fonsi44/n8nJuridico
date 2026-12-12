import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Marca } from "./Marca";
import { SelectorTema } from "./Tema";

import { actualizacion } from "../lib/boe/copia";
import { preciosVisibles } from "../config/planes";
import { Fuente } from "./Fuente";
export async function Publica({ children, sello: fechaNorma }: { children: ReactNode; sello?: string }) {
  const sello = fechaNorma ?? (await actualizacion().catch(() => null));
  return (
    <div className="publica">
      <header className="entre cabecera-publica">
        <Marca />
        <nav className="linea" aria-label="Navegación principal">
          <Link href="/#expedientes" className="accion enlace-metodo">
            Expedientes
          </Link>
          <Link href="/normas" className="accion enlace-metodo">
            Normas
          </Link>
          <Link href="/metodo" className="accion enlace-metodo">
            Cómo verificamos
          </Link>
          {preciosVisibles() && (
            <Link className="accion" href="/precios">
              Precios
            </Link>
          )}
          <Separator orientation="vertical" />
          <SelectorTema />
          <Button asChild>
            <Link href="/mesa">Abrir la mesa</Link>
          </Button>
        </nav>
      </header>
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <footer className="pie-publico entre">
        <Fuente sello={sello} />
        <nav aria-label="Información legal" className="linea">
          <Link href="/metodo">Cómo verificamos</Link>
          <Link href="/legal/aviso">Aviso legal</Link>
          <Link href="/legal/privacidad">Privacidad</Link>
          <Link href="/legal/condiciones">Condiciones</Link>
          <Link href="/creditos">Créditos fotográficos</Link>
        </nav>
      </footer>
    </div>
  );
}
