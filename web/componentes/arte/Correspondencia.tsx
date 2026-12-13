"use client";
import { useLayoutEffect, useRef } from "react";

// Se traza en el margen, sin tapar palabras. Se oculta si el lector se aleja del literal.
function trazar(svg: SVGSVGElement, origen: HTMLElement, destino: HTMLElement) {
  const zona = svg.getBoundingClientRect();
  const contenedor = destino.getBoundingClientRect();
  const texto = destino.querySelector("mark")?.getClientRects()[0];
  const inicio = origen.getBoundingClientRect();
  const linea = svg.querySelector("path");
  if (!linea || !texto || !zona.width) return;
  const meta = texto.top + texto.height / 2;
  if (meta < contenedor.top || meta > contenedor.bottom) {
    linea.removeAttribute("d");
    return;
  }
  const x = inicio.right - zona.left + 3;
  const y = inicio.top + inicio.height / 2 - zona.top;
  const fin = contenedor.left - zona.left - 6;
  const alto = meta - zona.top;
  const medio = (x + fin) / 2;
  linea.setAttribute(
    "d",
    `M${x},${y} C${medio + 6},${y} ${medio - 6},${alto} ${fin},${alto} m-4,-4 4,4 -4,4`,
  );
}

export function Correspondencia({ seleccion }: { seleccion: number }) {
  const referencia = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = referencia.current;
    const zona = svg?.closest(".pareja");
    const frase = zona?.querySelector<HTMLElement>(".frase-elegida .ref-folio");
    const literal = zona?.querySelector<HTMLElement>(".extracto");
    if (!svg || !zona || !frase || !literal) return;
    const dibujar = () => trazar(svg, frase, literal);
    const tamano = new ResizeObserver(dibujar);
    for (const nodo of [zona, literal, frase]) tamano.observe(nodo);
    literal.addEventListener("scroll", dibujar, { passive: true });
    const llegada = zona.querySelector(".prueba-papel");
    llegada?.addEventListener("animationend", dibujar);
    dibujar();
    return () => {
      tamano.disconnect();
      literal.removeEventListener("scroll", dibujar);
      llegada?.removeEventListener("animationend", dibujar);
    };
  }, [seleccion]);
  return (
    <svg
      ref={referencia}
      aria-hidden="true"
      className="correspondencia"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path />
    </svg>
  );
}
