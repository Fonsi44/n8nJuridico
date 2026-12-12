import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Marca } from "./Marca";
import { SelectorTema } from "./Tema";

export function Publica({ children }: { children: ReactNode }) {
  return (
    <div className="publica">
      <header className="entre cabecera-publica">
        <Marca />
        <nav className="linea" aria-label="Navegación principal">
          <Link href="/metodo" className="accion enlace-metodo">
            Cómo verificamos
          </Link>
          <SelectorTema />
          <Link href="/mesa" className="boton primario">
            Abrir la mesa
            <ArrowUpRight size={17} />
          </Link>
        </nav>
      </header>
      <main id="contenido" tabIndex={-1}>
        {children}
      </main>
      <footer className="pie-publico entre">
        <span>Legislación consolidada estatal del BOE</span>
        <Link href="/metodo">Cómo verificamos</Link>
      </footer>
    </div>
  );
}
