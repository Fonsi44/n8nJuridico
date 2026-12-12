"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { CheckCheck, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { fecha } from "../lib/fecha";
import { rutaNorma } from "../lib/boe/articulo";
import type { EjemploReal } from "../lib/ejemplo";
import { Regla } from "./normas/Regla";
import { Avisos } from "./chat/Resultado";
import { Fuente } from "./Fuente";
import { Literal } from "./chat/Folios";

function CitaEjemplo({ datos, indice }: { datos: EjemploReal; indice: number }) {
  const texto = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const caja = texto.current;
    const marca = caja?.querySelector("mark");
    if (!caja || !marca) return;
    const alto = caja.clientHeight;
    const inicio = marca.getBoundingClientRect().top - caja.getBoundingClientRect().top;
    if (inicio + marca.clientHeight > alto - 32) caja.scrollTop += inicio - alto / 3;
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

export function Ejemplo({ datos }: { datos: EjemploReal }) {
  const [indice, elegir] = useState(Math.min(2, datos.frases.length - 1));
  const hoja = useRef<HTMLElement>(null);
  function ver(i: number) {
    elegir(i);
    if (matchMedia("(max-width: 820px)").matches) hoja.current?.scrollIntoView({ block: "start" });
  }
  return (
    <section className="ejemplo" aria-label="Ejemplo de cotejo" id="ejemplo">
      <div className="pareja">
        <div>
          <p className="linea grabacion">Respuesta grabada · {fecha(datos.refDate)}</p>
          <h2>¿Cinco años o siete?</h2>
          <p>
            En un alquiler de vivienda importa quién arrienda. Elija una afirmación para localizar la
            cita en la ley.
          </p>
          <div className="opciones-cita">
            {datos.frases.map((f, i) => (
              <button key={i} aria-pressed={i === indice} onClick={() => ver(i)}>
                <span>{f.afirmacion}</span>
                <span className="ref-folio">
                  F1
                  <ArrowDownRight size={14} />
                </span>
              </button>
            ))}
          </div>
        </div>
        <article className="prueba-papel" ref={hoja}>
          <header className="entre">
            <h3>Artículo 9 · Plazo mínimo</h3>
            <span className="numero-folio">F1</span>
          </header>
          <p className="ayuda">{datos.titulo}</p>
          <p className="ayuda">Redacción fijada por {datos.version.idNorma}</p>
          <Regla aplicada base={datos.version} versiones={datos.versiones} key={indice}>
            <div className="linea firma">
              <CheckCheck aria-hidden="true" size={17} />
              Cita literal comprobada
            </div>
            <CitaEjemplo datos={datos} indice={indice} />
          </Regla>
          <Link className="linea leer-norma" href={rutaNorma(datos.id, datos.bloque)}>
            Abrir la norma completa
            <ArrowUpRight size={17} />
          </Link>
          <Fuente sello={datos.sello} />
        </article>
      </div>
      <Avisos avisos={datos.avisos} />
    </section>
  );
}
