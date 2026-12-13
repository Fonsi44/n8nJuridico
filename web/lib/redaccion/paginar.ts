import type { Estilo, Tipografo } from "./lineas";
import { ErrorDeImpresion, type Parrafo } from "./impresion";

export const margen = 64;
export const fondo = 762;
const inicio = 53;
const huecoPie = 24;
export const altoNota = 12.8;
export const nota: Estilo = { nombre: "interfaz", puntos: 9.5 };
type Formato = Estilo & { alto: number; antes: number; sangria: number };
const estilos: Record<Parrafo["tipo"], Formato> = {
  titulo: { nombre: "lectura", puntos: 21, alto: 30, antes: 0, sangria: 0 },
  apartado: { nombre: "cabecera", puntos: 14, alto: 22, antes: 15, sangria: 0 },
  texto: { nombre: "lectura", puntos: 11.5, alto: 18.4, antes: 5, sangria: 0 },
  cita: { nombre: "lectura", puntos: 11, alto: 17.6, antes: 7, sangria: 18 },
};
type Linea = { texto: string; formato: Formato; base: number; numero?: number };
type Pagina = { lineas: Linea[]; notas: string[]; cursor: number };

function medir(parrafo: Parrafo, t: Tipografo, ancho: number) {
  const formato = estilos[parrafo.tipo];
  const lineas = t.ajustar(parrafo.texto, formato, ancho - 2 * formato.sangria);
  const pie = parrafo.nota;
  const notas = pie ? t.ajustar(pie.numero + ". " + pie.referencia, nota, ancho) : [];
  return { formato, lineas, notas, numero: pie?.numero, tipo: parrafo.tipo };
}
type Bloque = ReturnType<typeof medir>;
function reserva(n: number) {
  return n > 0 ? huecoPie + n * altoNota : 0;
}
function pagina(): Pagina {
  return { lineas: [], notas: [], cursor: inicio };
}
function altoMinimo(b: Bloque) {
  const n = b.tipo === "texto" ? Math.min(b.lineas.length, 2) : b.lineas.length;
  return n * b.formato.alto + reserva(b.notas.length);
}
// Cuando un epígrafe precede una cita, ambos se trasladan juntos a la página siguiente.
function anticipar(b: Bloque, siguiente?: Bloque) {
  if (b.tipo !== "apartado" || !siguiente) return 0;
  return siguiente.formato.antes + altoMinimo(siguiente);
}
function cabe(p: Pagina, b: Bloque, siguiente?: Bloque) {
  const antes = p.lineas.length ? b.formato.antes : 0;
  const altura = p.cursor + antes + altoMinimo(b) + anticipar(b, siguiente);
  return altura + reserva(p.notas.length) <= fondo;
}
function volcar(p: Pagina, b: Bloque, desde: number, hasta: number) {
  for (let i = desde; i < hasta; i++) {
    const base = p.cursor + b.formato.puntos + 1;
    p.lineas.push({
      base,
      formato: b.formato,
      texto: b.lineas[i],
      numero: i === b.lineas.length - 1 ? b.numero : undefined,
    });
    p.cursor += b.formato.alto;
  }
}

export function paginar(parrafos: Parrafo[], t: Tipografo, ancho: number) {
  const paginas: Pagina[] = [pagina()];
  const bloques = parrafos.map((p) => medir(p, t, ancho));
  function nueva() {
    if (paginas.length >= 120)
      throw new ErrorDeImpresion("El PDF supera las 120 páginas. Descargue el escrito en Word.");
    const hoja = pagina();
    paginas.push(hoja);
    return hoja;
  }
  for (const [i, b] of bloques.entries()) {
    let hoja = paginas.at(-1)!;
    if (hoja.lineas.length && !cabe(hoja, b, bloques[i + 1])) hoja = nueva();
    if (!cabe(hoja, b))
      throw new ErrorDeImpresion(
        "Una cita y su referencia no caben juntas en una página. Descargue el escrito en Word.",
      );
    if (hoja.lineas.length) hoja.cursor += b.formato.antes;
    hoja.notas.push(...b.notas);
    let desde = 0;
    while (desde < b.lineas.length) {
      const quedan = b.lineas.length - desde;
      const disponibles = Math.floor(
        (fondo - reserva(hoja.notas.length) - hoja.cursor) / b.formato.alto,
      );
      const llevar = quedan === disponibles + 1 && disponibles > 2 ? 1 : 0;
      const hasta = desde + Math.min(disponibles - llevar, quedan);
      volcar(hoja, b, desde, hasta);
      desde = hasta;
      if (desde < b.lineas.length) hoja = nueva();
    }
  }
  return paginas;
}
