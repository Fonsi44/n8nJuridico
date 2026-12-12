import Link from "next/link";
import { z } from "zod";
import { ArrowUpRight, Search } from "lucide-react";
import { Publica } from "../../componentes/Publica";
import { fecha } from "../../lib/fecha";
import { buscar } from "../../lib/boe/normas";
import { indiceDeTexto } from "../../config/indice";
import { rutaNorma, termino } from "../../lib/boe/articulo";

export const metadata = { title: "Buscar normas" };
const consulta = z.object({
  q: termino,
  ambito: z.enum(["titulo", "texto"]).default("titulo"),
  p: z.coerce.number().int().min(1).max(1000).default(1),
});

async function Coincidencias({ q, p, ambito }: z.infer<typeof consulta>) {
  const proveedor = ambito === "texto" ? indiceDeTexto() : buscar;
  if (!proveedor)
    return <p role="alert">La búsqueda en el articulado no está disponible. Busque por título.</p>;
  const filas = await proveedor(q, p).catch(() => null);
  if (!filas)
    return (
      <p role="alert" className="error">
        La copia no responde. Vuelva a buscar en unos instantes.
      </p>
    );
  const ruta = (pagina: number) =>
    "/normas?q=" + encodeURIComponent(q) + "&ambito=" + ambito + "&p=" + pagina;
  return (
    <>
      <h2>
        {filas.length
          ? ambito === "texto"
            ? "Resultados en el articulado"
            : "Resultados por título"
          : "Sin coincidencias"}
      </h2>
      {!filas.length && <p>Pruebe con menos palabras o con el número y el año de la ley.</p>}
      {filas.slice(0, 20).map((n) => (
        <div key={n.id} className="resultado-norma">
          <Link href={rutaNorma(n.id)} prefetch={false}>
            {n.titulo}
            <ArrowUpRight size={18} />
          </Link>
          <p className="ayuda">
            {n.id} · Copia del {fecha(n.sello)}
          </p>
        </div>
      ))}
      <nav className="linea" aria-label="Páginas de resultados">
        {p > 1 && (
          <Link className="boton" href={ruta(p - 1)}>
            Página anterior
          </Link>
        )}
        {filas.length > 20 && p < 1000 && (
          <Link className="boton" href={ruta(p + 1)}>
            Página siguiente
          </Link>
        )}
      </nav>
    </>
  );
}

export default async function Buscar({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parametros = await searchParams;
  const datos = consulta.safeParse(parametros);
  return (
    <Publica>
      <div className="buscador">
        <h1>Buscar normas</h1>
        <p>Consulte por título la legislación estatal consolidada del BOE.</p>
        <form className="formulario-buscar" role="search" action="/normas" method="get">
          <input
            type="search"
            name="q"
            minLength={2}
            maxLength={170}
            placeholder="Ley 29/1994 o arrendamientos urbanos"
            aria-label="Título de la norma"
            defaultValue={datos.data?.q}
            required
          />
          {indiceDeTexto() && (
            <select name="ambito" aria-label="Buscar en" defaultValue={datos.data?.ambito}>
              <option value="titulo">Título</option>
              <option value="texto">Texto del articulado</option>
            </select>
          )}
          <button className="boton primario">
            <Search size={19} />
            Buscar
          </button>
        </form>
        {datos.success ? (
          <Coincidencias {...datos.data} />
        ) : (
          parametros.q !== undefined && <p role="alert">Escriba entre 2 y 170 caracteres para buscar.</p>
        )}
      </div>
    </Publica>
  );
}
