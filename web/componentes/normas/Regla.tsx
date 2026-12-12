"use client";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeftRight, BookOpen, Undo2 } from "lucide-react";
import { fecha, enlaceBOE } from "../../lib/fecha";
import type { Version } from "../../lib/chat/contrato";
import { indiceVersion } from "../../lib/boe/articulo";
import { cambios } from "../../lib/boe/diferencias";

type Datos = { versiones: Version[]; base: Version; aplicada?: boolean; children: ReactNode };
type Eje = {
  versiones: Version[];
  actual: number;
  referencia: number;
  aplicada: boolean;
  elegir: (i: number) => void;
};

function EjeVigencia({ versiones, actual, referencia, aplicada, elegir }: Eje) {
  const [indice, senalar] = useState<number>();
  const nombre = aplicada ? "aplicada" : "referencia";
  return (
    <section className="regla" aria-label="Regla de vigencia">
      <div className="entre">
        <h4>Regla de vigencia</h4>
        <span className="ayuda">
          {versiones.length === 1 ? "Una redacción" : versiones.length + " redacciones"}
        </span>
      </div>
      <div className="eje" onMouseLeave={() => senalar(undefined)}>
        {versiones.map((v, i) => {
          const etiqueta = fecha(v.fechaVigencia) + (i === referencia ? ", " + nombre : "");
          return (
            <button
              type="button"
              key={i}
              aria-label={etiqueta}
              title={etiqueta}
              aria-pressed={i === actual}
              data-base={i === referencia}
              onMouseEnter={() => senalar(i)}
              onFocus={() => senalar(i)}
              onBlur={() => senalar(undefined)}
              onClick={() => elegir(i)}
            >
              <span />
            </button>
          );
        })}
      </div>
      <div className="entre fechas-eje" aria-hidden="true">
        <span>{versiones[0].fechaVigencia.slice(0, 4)}</span>
        <span>{fecha(versiones[indice ?? actual].fechaVigencia)}</span>
        <span>{versiones.at(-1)?.fechaVigencia.slice(0, 4)}</span>
      </div>
      <p className="ayuda">
        ◆ {aplicada ? "Aplicada" : "Referencia"} · {fecha(versiones[referencia].fechaVigencia)}
      </p>
    </section>
  );
}

function Diferencias({ elegida, base }: { elegida: Version; base: Version }) {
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
}: {
  elegida: Version;
  base: Version;
  volver: () => void;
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
        <Diferencias elegida={elegida} base={base} />
      )}
    </>
  );
}

export function Regla({ versiones, base, aplicada = false, children }: Datos) {
  const referencia = indiceVersion(versiones, base);
  const [actual, elegir] = useState(referencia);
  if (referencia < 0)
    return (
      <>
        <p className="ayuda">
          La copia no recoge esta misma redacción. No se puede comparar con seguridad.
        </p>
        {children}
      </>
    );
  return (
    <>
      <EjeVigencia {...{ versiones, actual, referencia, aplicada, elegir }} />
      {actual === referencia ? (
        children
      ) : (
        <Comparacion
          key={actual}
          elegida={versiones[actual]}
          base={base}
          volver={() => elegir(referencia)}
          aplicada={aplicada}
        />
      )}
    </>
  );
}
