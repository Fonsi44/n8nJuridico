"use client";
import { useState, useRef, useEffect, type RefObject } from "react";
import Link from "next/link";
import { CheckCheck, ArrowUpRight, ArrowDownRight, ArrowUp, ArrowLeftRight, Search } from "lucide-react";
import { fecha, enlaceBOE } from "../lib/fecha";
import { rutaNorma } from "../lib/boe/articulo";
import type { EjemploReal } from "../lib/ejemplo";
import { Regla } from "./normas/Regla";
import { Avisos } from "./chat/Resultado";
import { Fuente } from "./Fuente";
import { Literal } from "./chat/Folios";
import { PrepararCita } from "./chat/PrepararCita";

type Muestra = { datos: EjemploReal; indice: number };
function CitaEjemplo({ datos, indice }: Muestra) {
  const texto = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const caja = texto.current;
    const marca = caja?.querySelector("mark");
    if (!caja || !marca) return;
    const { top, bottom } = marca.getBoundingClientRect();
    const marco = caja.getBoundingClientRect();
    if (top < marco.top || bottom > marco.bottom - 32)
      caja.scrollTop += top - marco.top - caja.clientHeight / 3;
  }, [indice]);
  return (
    <div
      ref={texto}
      className="extracto texto-legal"
      tabIndex={0}
      role="region"
      aria-label="Texto del artículo"
    >
      <Literal texto={datos.version.text} cita={datos.frases[indice].cita} />
    </div>
  );
}

function FolioPublico({
  datos,
  indice,
  hoja,
  volver,
}: Muestra & { hoja: RefObject<HTMLElement | null>; volver: () => void }) {
  return (
    <article className="prueba-papel" ref={hoja} tabIndex={-1} aria-label="Folio F1">
      <button className="accion volver-frase" onClick={volver}>
        <ArrowUp size={15} />
        Volver a la frase
      </button>
      <header className="entre">
        <h3>Artículo 9 · Plazo mínimo</h3>
        <span className="numero-folio">F1</span>
      </header>
      <p className="ayuda">{datos.titulo}</p>
      <p className="ayuda">Fecha de referencia · {fecha(datos.refDate)}</p>
      <p className="ayuda">
        Redacción fijada por{" "}
        <a href={enlaceBOE(datos.version.idNorma)} target="_blank" rel="noreferrer">
          {datos.version.idNorma}
        </a>
      </p>
      <Regla aplicada base={datos.version} versiones={datos.versiones} key={indice}>
        <div className="entre acciones-cita">
          <span className="linea firma">
            <CheckCheck aria-hidden="true" size={17} /> Cita literal comprobada
          </span>
          <PrepararCita cita={datos.frases[indice].cita} referencia={datos.referencia} />
        </div>
        <CitaEjemplo datos={datos} indice={indice} />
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

function Cotejo({ datos, indice, elegir }: Muestra & { elegir: (i: number) => void }) {
  const hoja = useRef<HTMLElement>(null);
  const listado = useRef<HTMLDivElement>(null);
  function ver(i: number) {
    elegir(i);
    if (!matchMedia("(max-width: 820px)").matches) return;
    hoja.current?.focus({ preventScroll: true });
    hoja.current?.scrollIntoView({ block: "start" });
  }
  function volver() {
    const actual = listado.current?.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
    actual?.focus({ preventScroll: true });
    actual?.scrollIntoView({ block: "center" });
  }
  return (
    <>
      <div className="pareja">
        <div>
          <h2>¿Cinco años o siete?</h2>
          <p>
            En un alquiler de vivienda importa quién arrienda. Pulse una frase para leer su cita en el
            artículo.
          </p>
          <div className="opciones-cita" ref={listado}>
            {datos.frases.map((f, i) => (
              <button key={i} aria-pressed={i === indice} onClick={() => ver(i)}>
                <span>{f.afirmacion}</span>
                <span className="ref-folio">
                  F1 <ArrowDownRight size={14} />
                </span>
              </button>
            ))}
          </div>
          <p className="pista ayuda">
            Elija otra fecha en la regla de vigencia para ver qué cambió respecto a la redacción de la
            respuesta.
          </p>
        </div>
        <FolioPublico {...{ datos, indice, hoja, volver }} />
      </div>
      <Avisos avisos={datos.avisos} />
    </>
  );
}

function Limite({ datos }: { datos: NonNullable<EjemploReal["abstencion"]> }) {
  return (
    <>
      <div className="pareja">
        <div>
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
        <p role="status">{segunda ? "Abstención grabada" : "Respuesta grabada"}</p>
        {datos.abstencion && (
          <button className="boton" onClick={() => alternar(!limite)}>
            <ArrowLeftRight size={17} />
            {segunda ? "Ver el cotejo" : "Ver una abstención"}
          </button>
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
