"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { ListTree } from "lucide-react";
import { rutaNorma, simplificar, type Entrada } from "../../lib/boe/articulo";

export function Indice({ id, indice, actual }: { id: string; indice: Entrada[]; actual?: string }) {
  const [buscar, cambiar] = useState("");
  const entradas = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const caja = entradas.current;
    const activo = caja?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!caja || !activo) return;
    const limite = caja.getBoundingClientRect(),
      item = activo.getBoundingClientRect();
    caja.scrollBy({
      left: item.left - limite.left - (limite.width - item.width) / 2,
      top: item.top - limite.top - (limite.height - item.height) / 2,
    });
  }, [actual, buscar]);
  const consulta = simplificar(buscar);
  const visibles = indice.filter((b) => simplificar(b.titulo).includes(consulta));
  return (
    <nav className="indice" aria-label="Índice de la norma">
      <h2 className="linea">
        <ListTree size={19} />
        Índice
      </h2>
      <input
        type="search"
        aria-label="Filtrar el índice"
        placeholder="Artículo o apartado"
        value={buscar}
        onChange={(e) => cambiar(e.target.value)}
      />
      <div className="entradas" ref={entradas}>
        {visibles.map((b) => (
          <Link
            className="entrada"
            key={b.id}
            href={rutaNorma(id, b.id)}
            prefetch={false}
            aria-current={actual === b.id ? "page" : undefined}
          >
            {b.titulo || "Texto inicial"}
          </Link>
        ))}
        {!visibles.length && <p>No hay apartados con ese título. Pruebe otra palabra.</p>}
      </div>
    </nav>
  );
}
