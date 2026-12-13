"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { ListTree } from "lucide-react";
import { elegirArticulo, rutaNorma, simplificar, type Entrada } from "../../lib/boe/articulo";

export function Indice({ id, indice, actual }: { id: string; indice: Entrada[]; actual?: string }) {
  const router = useRouter();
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
  const consulta = simplificar(buscar).replace(/^art\.?(?=\s|\d)\s*/, "articulo ");
  const exacta = elegirArticulo(indice, consulta.replace(/^articulo /, ""));
  const visibles = indice.filter((b) => simplificar(b.titulo).includes(consulta));
  function ir() {
    const entrada = exacta ?? (visibles.length === 1 ? visibles[0] : undefined);
    if (!entrada) return;
    cambiar("");
    router.push(rutaNorma(id, entrada.id) + "#articulo");
  }
  return (
    <nav className="indice" aria-label="Índice de la norma">
      <h2 className="linea">
        <ListTree size={19} />
        Índice
      </h2>
      <input
        type="search"
        aria-label="Filtrar el índice"
        placeholder="Número o apartado…"
        autoComplete="off"
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing && consulta) ir();
        }}
        value={buscar}
        onChange={(e) => cambiar(e.target.value)}
      />
      {!!consulta && (
        <p className="ayuda" role="status">
          {exacta ? "Intro para abrir " + exacta.titulo : visibles.length + " coincidencias"}
        </p>
      )}
      <div className="entradas" ref={entradas}>
        {visibles.map((b) => (
          <Link
            className="entrada"
            key={b.id}
            href={rutaNorma(id, b.id) + "#articulo"}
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
