import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Publica } from "../../../componentes/Publica";
import { Enlace } from "../../../componentes/normas/Enlace";
import { Regla } from "../../../componentes/normas/Regla";
import { Indice } from "../../../componentes/normas/Indice";
import { identificador, bloqueId } from "../../../lib/chat/contrato";
import {
  elegirArticulo,
  numeroArticulo,
  rutaNorma,
  type Entrada,
  type Redaccion,
  referenciaVersion,
  type Contenido,
} from "../../../lib/boe/articulo";
import { indiceDe, leerBloque } from "../../../lib/boe/normas";
import { enlaceBOE, fecha } from "../../../lib/fecha";

export const metadata = { title: "Visor de normas" };
const consulta = z
  .object({
    bloque: bloqueId.optional(),
    articulo: numeroArticulo.optional(),
    redaccion: z.iso.date().optional(),
    fijada: identificador.optional(),
  })
  .refine((p) => Boolean(p.fijada) === Boolean(p.redaccion) && (!p.redaccion || !!p.bloque))
  .refine((p) => !(p.bloque && p.articulo));
function origen({ redaccion, fijada }: z.infer<typeof consulta>) {
  if (redaccion && fijada) return { redaccion, fijada };
}
type Parametros = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function Navegacion({ id, indice, actual }: { id: string; indice: Entrada[]; actual: string }) {
  const pos = indice.findIndex((b) => b.id === actual);
  const anterior = indice[pos - 1],
    siguiente = indice[pos + 1];
  return (
    <nav className="entre secuencia" aria-label="Recorrer el articulado">
      {anterior && (
        <Link className="accion" href={rutaNorma(id, anterior.id) + "#articulo"}>
          <ChevronLeft size={18} />
          {anterior.titulo || "Texto inicial"}
        </Link>
      )}
      {siguiente && (
        <Link className="accion" href={rutaNorma(id, siguiente.id) + "#articulo"}>
          {siguiente.titulo || "Siguiente"}
          <ChevronRight size={18} />
        </Link>
      )}
    </nav>
  );
}

function Articulado({ id, bloque, edicion }: { id: string; bloque: Contenido; edicion?: Redaccion }) {
  const base = referenciaVersion(bloque.versiones, edicion);
  if (edicion && !base)
    return (
      <article id="articulo" className="articulado" tabIndex={-1}>
        <h2>{bloque.titulo}</h2>
        <p role="status">
          No se puede identificar la redacción enlazada en la copia. Revise las fechas de la referencia.
        </p>
        <Link href={rutaNorma(id, bloque.id)}>Consultar la última redacción de la copia</Link>
      </article>
    );
  if (!base) return <p>No hay redacciones de este apartado en la copia.</p>;
  return (
    <article className="articulado" id="articulo" tabIndex={-1}>
      <div className="entre encabezado-articulo">
        <h2>{bloque.titulo || "Texto inicial"}</h2>
        <Enlace
          id={id}
          bloque={bloque.id}
          key={bloque.id + base.fechaVigencia + base.idNorma}
          edicion={edicion}
        />
      </div>
      <p className="ayuda">
        Referencia de lectura · {edicion ? "Redacción enlazada" : "Última redacción de la copia"}
      </p>
      <p className="ayuda">
        <a href={enlaceBOE(base.idNorma)} target="_blank" rel="noreferrer">
          {base.idNorma}
        </a>{" "}
        · Publicación del {fecha(base.fechaPublicacion)}
      </p>
      <Regla
        conSelector
        versiones={bloque.versiones}
        base={base}
        key={bloque.id + base.fechaVigencia + base.idNorma}
      >
        <div className="texto-legal literal">{base.text || "Esta redacción no contiene texto."}</div>
      </Regla>
    </article>
  );
}

function aviso() {
  return (
    <Publica>
      <div className="articulo">
        <h1>La copia no está disponible</h1>
        <p>No se pudo leer esta norma. Inténtelo de nuevo en unos instantes.</p>
        <Link href="/normas">Volver a buscar normas</Link>
      </div>
    </Publica>
  );
}

function apartado(indice: Entrada[], datos: z.infer<typeof consulta>) {
  if (datos.articulo) return elegirArticulo(indice, datos.articulo);
  if (datos.bloque) return indice.find((b) => b.id === datos.bloque);
  return indice[0];
}

export default async function Visor({ params, searchParams }: Parametros) {
  const ruta = identificador.safeParse((await params).id);
  const datos = consulta.safeParse(await searchParams);
  if (!ruta.success || !datos.success) notFound();
  const id = ruta.data;
  const norma = await indiceDe(id).catch(() => null);
  if (norma === null) return aviso();
  if (!norma) notFound();
  const actual = apartado(norma.indice, datos.data);
  const bloque = actual ? await leerBloque(id, actual.id).catch(() => null) : undefined;
  if (bloque === null) return aviso();
  return (
    <Publica sello={norma.sello}>
      <div className="visor">
        <header className="titulo-norma">
          <Link href="/normas">Buscar otra norma</Link>
          <h1>{norma.titulo}</h1>
          <a className="linea" href={enlaceBOE(id)} target="_blank" rel="noreferrer">
            {id} · Abrir en el BOE <ExternalLink size={16} />
          </a>
        </header>
        <Indice id={id} indice={norma.indice} actual={actual?.id} />
        <div className="bloque">
          {bloque ? (
            <>
              <Articulado id={id} bloque={bloque} edicion={origen(datos.data)} />
              <Navegacion id={id} indice={norma.indice} actual={bloque.id} />
            </>
          ) : (
            <p role="status">
              No se ha podido identificar ese apartado. Elija uno en el índice de la norma.
            </p>
          )}
        </div>
      </div>
    </Publica>
  );
}
