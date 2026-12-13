"use client";
import { useMemo, useState, useRef, useLayoutEffect, type KeyboardEvent, type ReactNode } from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";
import { ArrowLeftRight, BookOpen, Undo2 } from "lucide-react";
import { fecha, enlaceBOE } from "../../lib/fecha";
import type { Version } from "../../lib/chat/contrato";
import { indiceVersion } from "../../lib/boe/articulo";
import { cambios } from "../../lib/boe/diferencias";

type Datos = {
  versiones: Version[];
  base: Version;
  aplicada?: boolean;
  muestra?: boolean;
  conSelector?: boolean;
  pie?: ReactNode;
  children: ReactNode;
};
type Eje = {
  versiones: Version[];
  actual: number;
  referencia: number;
  aplicada: boolean;
  elegir: (i: number) => void;
  selector?: boolean;
};

function recorrer(e: KeyboardEvent<HTMLButtonElement>, i: number, n: number) {
  const siguiente: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: n - 1 };
  const posicion = siguiente[e.key];
  if (posicion === undefined) return;
  e.preventDefault();
  const botones = e.currentTarget.parentElement?.querySelectorAll("button");
  botones?.[Math.max(0, Math.min(n - 1, posicion))]?.focus();
}
function SelectorDeFecha({ versiones, actual, elegir }: Pick<Eje, "versiones" | "actual" | "elegir">) {
  return (
    <select
      aria-label="Elegir redacción"
      value={actual}
      onChange={(e) => elegir(Number(e.target.value))}
    >
      {versiones.map((v, i) => (
        <option key={i} value={i}>
          {fecha(v.fechaVigencia)}
        </option>
      ))}
    </select>
  );
}

function EjeVigencia({ versiones, actual, referencia, aplicada, elegir, selector }: Eje) {
  if (versiones.length === 1) {
    const { fechaVigencia } = versiones[0];
    return (
      <section className="regla" aria-label="Regla de vigencia">
        <p>
          Única redacción en la copia · <time dateTime={fechaVigencia}>{fecha(fechaVigencia)}</time>
        </p>
      </section>
    );
  }
  const nombre = aplicada ? "aplicada" : "referencia";
  return (
    <section className="regla" aria-label="Regla de vigencia">
      <div className="entre cabeza-regla">
        <h4>Regla de vigencia</h4>
        {selector && <SelectorDeFecha {...{ versiones, actual, elegir }} />}
        <span className={selector ? "solo-lector" : "ayuda"}>{versiones.length} redacciones</span>
      </div>
      <div className="eje">
        {versiones.map((v, i) => {
          const etiqueta = fecha(v.fechaVigencia) + (i === referencia ? ", " + nombre : "");
          return (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={etiqueta}
                  aria-pressed={i === actual}
                  data-base={i === referencia}
                  onKeyDown={(e) => recorrer(e, i, versiones.length)}
                  onClick={() => elegir(i)}
                >
                  <span aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{etiqueta}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      <div className="entre fechas-eje">
        <span aria-hidden="true">{versiones[0].fechaVigencia.slice(0, 4)}</span>
        <span>
          {aplicada ? "Aplicada" : "Referencia"} ·{" "}
          <time dateTime={versiones[referencia].fechaVigencia}>
            {fecha(versiones[referencia].fechaVigencia)}
          </time>
        </span>
        <span aria-hidden="true">{versiones.at(-1)?.fechaVigencia.slice(0, 4)}</span>
      </div>
    </section>
  );
}
function Diferencias({
  elegida,
  base,
  mostrar,
}: {
  elegida: Version;
  base: Version;
  mostrar?: boolean;
}) {
  const destino = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!mostrar || !destino.current) return;
    const regla = destino.current.closest(".prueba-papel")?.querySelector(".regla");
    if (
      regla &&
      (regla.getBoundingClientRect().top < 0 ||
        destino.current.getBoundingClientRect().bottom > innerHeight)
    )
      regla.scrollIntoView({ block: "start" });
  }, [mostrar]);
  const trozos = useMemo(() => cambios(elegida.text, base.text), [elegida, base]);
  return (
    <>
      <p className="leyenda-diff ayuda">
        {elegida.text === base.text ? (
          "Las dos redacciones coinciden."
        ) : (
          <>
            El tachado corresponde al texto del {fecha(elegida.fechaVigencia)}. El subrayado señala lo
            que figura en su lugar el {fecha(base.fechaVigencia)}.
          </>
        )}
      </p>
      <div
        ref={destino}
        className="texto-legal literal diferencias"
        tabIndex={0}
        role="region"
        aria-label="Cambios en la redacción"
      >
        {trozos.map((p, i) => {
          if (p.added) return <ins key={i}>{p.value}</ins>;
          if (p.removed) return <del key={i}>{p.value}</del>;
          return p.value;
        })}
      </div>
    </>
  );
}

function Comparacion({
  elegida,
  base,
  volver,
  aplicada,
  mostrar,
}: {
  elegida: Version;
  base: Version;
  volver: () => void;
  mostrar?: boolean;
  aplicada: boolean;
}) {
  const [leer, alternar] = useState(false);
  return (
    <>
      <div className="comparacion">
        <p role="status">
          {leer ? "Redacción del " : "Comparación con el "}
          {fecha(elegida.fechaVigencia)}
        </p>
        <p className="ayuda">
          Publicación del {fecha(elegida.fechaPublicacion)} ·{" "}
          <a href={enlaceBOE(elegida.idNorma)} target="_blank" rel="noreferrer">
            {elegida.idNorma}
          </a>
        </p>
        <div className="linea">
          <button className="accion" onClick={() => alternar(!leer)}>
            {leer ? (
              <>
                <ArrowLeftRight size={16} />
                Comparar
              </>
            ) : (
              <>
                <BookOpen size={16} />
                Leer esta redacción
              </>
            )}
          </button>
          <button className="accion" onClick={volver}>
            <Undo2 size={16} />
            {aplicada ? "Volver a la aplicada" : "Volver a la referencia"}
          </button>
        </div>
      </div>
      {leer ? (
        <div className="texto-legal literal" tabIndex={0} role="region" aria-label="Redacción elegida">
          {elegida.text}
        </div>
      ) : (
        <Diferencias elegida={elegida} base={base} mostrar={mostrar} />
      )}
    </>
  );
}

function AtajoComparacion({
  versiones,
  referencia,
  elegir,
}: Pick<Eje, "versiones" | "referencia" | "elegir">) {
  if (referencia <= 0) return null;
  return (
    <button className="accion comparar-primera" onClick={() => elegir(0)}>
      <ArrowLeftRight size={16} aria-hidden="true" />
      Comparar con {versiones[0].fechaVigencia.slice(0, 4)}
    </button>
  );
}

export function Regla({
  versiones,
  base,
  aplicada = false,
  muestra = false,
  conSelector,
  pie,
  children,
}: Datos) {
  const referencia = indiceVersion(versiones, base);
  const [actual, elegir] = useState(referencia);
  const mostrarCita = muestra && actual === referencia;
  const regreso = useRef<HTMLSpanElement>(null);
  const volverAlFolio = useRef(false);
  useLayoutEffect(() => {
    if (!volverAlFolio.current) return;
    volverAlFolio.current = false;
    const panel = regreso.current?.closest(".prueba-papel");
    panel?.querySelector<HTMLElement>(".eje [aria-pressed=true]")?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: "start" });
  }, [actual]);
  function volver() {
    volverAlFolio.current = muestra;
    elegir(referencia);
  }
  if (referencia < 0)
    return (
      <>
        <p className="ayuda">
          La copia no recoge esta misma redacción. No se puede comparar con seguridad.
        </p>
        {children}
        {pie}
      </>
    );
  return (
    <>
      {muestra && <span ref={regreso} hidden />}
      {mostrarCita && children}
      <EjeVigencia {...{ versiones, actual, referencia, aplicada, elegir, selector: conSelector }} />
      {mostrarCita && (
        <>
          <AtajoComparacion {...{ versiones, referencia, elegir }} />
          {pie}
        </>
      )}
      {actual === referencia ? (
        !muestra && children
      ) : (
        <Comparacion
          key={actual}
          mostrar={muestra}
          elegida={versiones[actual]}
          base={base}
          volver={volver}
          aplicada={aplicada}
        />
      )}
    </>
  );
}
