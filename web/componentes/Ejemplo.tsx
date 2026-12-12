"use client";
import { useState, useRef, useLayoutEffect, type RefObject } from "react";
import Link from "next/link";
import {
  CheckCheck,
  ArrowUpRight,
  ArrowUp,
  ArrowLeftRight,
  Search,
  FolderOpen,
  ChevronDown,
} from "lucide-react";
import { Button } from "./ui/button";
import { Correspondencia } from "./arte/Correspondencia";
import { fecha, enlaceBOE } from "../lib/fecha";
import { rutaNorma } from "../lib/boe/articulo";
import type { EjemploReal } from "../lib/ejemplo";
import { Regla } from "./normas/Regla";
import { Avisos } from "./chat/Resultado";
import { Fuente } from "./Fuente";

import { PrepararCita } from "./chat/PrepararCita";

type Muestra = { datos: EjemploReal; indice: number };
type Elegir = (indice: number, origen: HTMLButtonElement, seguir?: boolean) => void;

function Contexto({ datos, indice, ampliar }: Muestra & { ampliar: boolean }) {
  const [completo, mostrar] = useState(ampliar);
  const { antes, cita, despues } = datos.frases[indice];
  const previo = antes.split(" ").slice(-7).join(" ");
  const posterior = despues.split(" ").slice(0, 6).join(" ");
  return (
    <>
      <blockquote aria-label="Cita del artículo" className="extracto texto-legal" aria-live="polite">
        {completo || antes === previo ? antes : "… " + previo}
        <mark>{cita}</mark>
        {completo || despues === posterior ? despues : posterior + "…"}
      </blockquote>
      <div className="entre acciones-cita">
        <span className="linea firma">
          <CheckCheck aria-hidden="true" size={18} />
          Cita literal comprobada
        </span>
        <PrepararCita cita={cita} referencia={datos.referencia} />
      </div>
      <button className="abrir-parrafo" aria-expanded={completo} onClick={() => mostrar(!completo)}>
        {completo ? "Ver fragmento" : "Ver párrafo completo"}{" "}
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      <Correspondencia seleccion={indice} />
    </>
  );
}

function PieAplicado({ datos }: { datos: EjemploReal }) {
  return (
    <>
      <details className="contexto-publico">
        <summary>
          Leer el artículo completo <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div
          className="texto-legal texto-completo"
          role="region"
          aria-label="Texto del artículo"
          tabIndex={0}
        >
          {datos.version.text}
        </div>
      </details>
      <div className="datos-copia ayuda">
        <p>
          Redacción fijada por{" "}
          <a href={enlaceBOE(datos.version.idNorma)} target="_blank" rel="noreferrer">
            {datos.version.idNorma}
          </a>
        </p>
        <p>Publicada el {fecha(datos.version.fechaPublicacion)}</p>
      </div>
    </>
  );
}

function FolioPublico({
  datos,
  indice,
  hoja,
  volver,
  revision,
  ampliar,
}: Muestra & {
  revision: number;
  ampliar: boolean;
  hoja: RefObject<HTMLElement | null>;
  volver: () => void;
}) {
  return (
    <article className="prueba-papel" ref={hoja} tabIndex={-1} aria-label="Folio F1">
      {revision > 0 && (
        <button className="accion volver-frase" onClick={volver}>
          <ArrowUp size={15} />
          Volver a la frase
        </button>
      )}
      <header className="linea cabecera-prueba">
        <span className="numero-folio">F1</span>
        <h3>{datos.epigrafe}</h3>
      </header>
      <p className="ley-ejemplo">{datos.titulo}</p>
      <Regla
        aplicada
        muestra
        conSelector
        base={datos.version}
        versiones={datos.versiones}
        key={revision}
        pie={<PieAplicado datos={datos} />}
      >
        <Contexto {...{ datos, indice, ampliar }} />
      </Regla>
      <div className="linea enlaces-norma">
        <Link className="linea" href={rutaNorma(datos.id, datos.bloque)}>
          Abrir la norma completa <ArrowUpRight size={17} />
        </Link>
        <a className="linea" href={enlaceBOE(datos.id)} target="_blank" rel="noreferrer">
          Ver en el BOE <ArrowUpRight size={16} />
        </a>
      </div>
      <Fuente sello={datos.sello} />
    </article>
  );
}

function RespuestaGrabada({ datos, indice, ver }: Muestra & { ver: Elegir }) {
  const elegida = datos.frases[indice];
  return (
    <div className="prueba-respuesta">
      <h2>¿Cinco años o siete?</h2>
      <p>Prórroga del alquiler de una vivienda</p>
      <div className="opciones-cita" role="group" aria-label="Frases de la grabación">
        {datos.frases.map((f, i) => (
          <button
            key={f.tema}
            aria-pressed={i === indice}
            aria-label={indice === i ? f.tema : f.tema + ". " + f.afirmacion}
            onClick={(e) => ver(i, e.currentTarget)}
          >
            {f.tema}
          </button>
        ))}
      </div>
      <button
        className="frase-elegida"
        aria-label={elegida.afirmacion + " F1"}
        onClick={(e) => ver(indice, e.currentTarget, true)}
      >
        <span>{elegida.afirmacion}.</span>
        <span className="ref-folio">F1</span>
      </button>
      <details className="respuesta-integra">
        <summary>
          Ver la respuesta completa <ChevronDown size={16} aria-hidden="true" />
        </summary>
        {datos.frases.map(({ original }, i) => (
          <p className="texto-legal" key={i}>
            {original}{" "}
            <button
              className="ref-folio"
              onClick={(e) => ver(i, e.currentTarget, true)}
              aria-label={"Cotejar la frase " + (i + 1)}
            >
              F1
            </button>
          </p>
        ))}
      </details>
      <div className="pista">
        <p>
          La grabación resume el artículo. Revise las condiciones de la prórroga en el apartado 1 y las
          excepciones de los apartados 3 y 4.
        </p>
        <p className="ayuda">Fecha de referencia · {fecha(datos.refDate)}</p>
        <p className="ayuda">Consolidación del BOE · {fecha(datos.consolidacion)}</p>
      </div>
    </div>
  );
}

function mostrarFolio(hoja: HTMLElement, movil: boolean) {
  if (movil) hoja.focus({ preventScroll: true });
  const literal = hoja.querySelector("mark")?.getBoundingClientRect();
  if (movil || (literal && (literal.top < 0 || literal.bottom > innerHeight)))
    hoja.scrollIntoView({ block: "start" });
}

function Cotejo({ datos, indice, elegir }: Muestra & { elegir: (i: number) => void }) {
  const hoja = useRef<HTMLElement>(null);
  const origen = useRef<HTMLButtonElement>(null);
  const [{ revision, ampliar }, reabrir] = useState({ revision: 0, ampliar: false });
  const seguirFolio = useRef(false);
  const ver: Elegir = (i, boton, seguir = false) => {
    origen.current = boton;
    seguirFolio.current = seguir;
    elegir(i);
    const completo = seguir && matchMedia("(min-width: 821px)").matches;
    reabrir((n) => ({ revision: n.revision + 1, ampliar: completo }));
  };
  useLayoutEffect(() => {
    if (!revision || !hoja.current) return;
    const movil = matchMedia("(max-width: 820px)").matches;
    if (!seguirFolio.current) {
      if (movil) origen.current?.closest(".opciones-cita")?.scrollIntoView({ block: "start" });
      return;
    }
    mostrarFolio(hoja.current, movil);
  }, [revision]);
  function volver() {
    const boton =
      origen.current
        ?.closest(".opciones-cita")
        ?.parentElement?.querySelector<HTMLButtonElement>(".frase-elegida") ?? origen.current;
    boton?.focus({ preventScroll: true });
    boton?.scrollIntoView({ block: "center" });
  }
  return (
    <>
      <div className="pareja">
        <RespuestaGrabada {...{ datos, indice, ver }} />
        <FolioPublico {...{ datos, indice, hoja, volver, revision, ampliar }} />
      </div>
      <Avisos avisos={datos.avisos} />
    </>
  );
}

function Limite({ datos }: { datos: NonNullable<EjemploReal["abstencion"]> }) {
  return (
    <>
      <div className="pareja limite">
        <div className="prueba-respuesta">
          <h2>¿Por qué se abstuvo?</h2>
          <p>
            En otra consulta, sobre desistimiento del alquiler, el asistente encontró una ley
            relacionada. La respuesta no superó el cotejo.
          </p>
          <blockquote className="mensaje-limite texto-legal">{datos.mensaje}</blockquote>
          <p>Puede abrir la norma candidata y revisar si se aplica al caso.</p>
        </div>
        <article className="prueba-papel">
          <h3 className="linea">
            <Search size={20} /> Qué se buscó
          </h3>
          <ol className="intentos-publicos">
            {datos.intentos.map((i, n) => (
              <li key={n}>{i}</li>
            ))}
          </ol>
          {!!datos.candidatas.length && <h3>Normas candidatas</h3>}
          {datos.candidatas.map((n) => (
            <div key={n.id}>
              <Link className="linea leer-norma" href={rutaNorma(n.id)}>
                {n.titulo} <ArrowUpRight size={17} />
              </Link>
              <Fuente sello={n.sello} />
            </div>
          ))}
        </article>
      </div>
      <Avisos avisos={datos.avisos} />
    </>
  );
}

export function Ejemplo({ datos }: { datos: EjemploReal }) {
  const [indice, elegir] = useState(Math.min(2, datos.frases.length - 1));
  const [limite, alternar] = useState(false);
  const segunda = limite && datos.abstencion;
  return (
    <section className="ejemplo" aria-label="Ejemplo de cotejo" id="ejemplo" tabIndex={-1}>
      <div className="entre grabacion">
        <div className="linea pestana-ejemplo">
          <FolderOpen size={17} aria-hidden="true" />
          <span role="status">{segunda ? "Abstención grabada" : "Respuesta grabada"}</span>
        </div>
        <span className="ayuda sin-registro">Arrendamientos urbanos</span>
        {datos.abstencion && (
          <Button variant="ghost" size="sm" onClick={() => alternar(!limite)}>
            <ArrowLeftRight size={16} aria-hidden="true" />
            {segunda ? "Ver el cotejo" : "Ver una abstención"}
          </Button>
        )}
      </div>
      {segunda ? <Limite datos={segunda} /> : <Cotejo {...{ datos, indice, elegir }} />}
      <div className="linea enlace-explicacion">
        <p>La coincidencia literal no confirma que la interpretación sea correcta.</p>
        <Link href="/metodo" className="linea">
          Cómo verificamos <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}
