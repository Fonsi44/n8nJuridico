import { tipos, type Tipo } from "./tipografia";
import { ErrorDeImpresion } from "./impresion";

type Fragmento = { nombre: Tipo; texto: string };
function elegir(origen: Tipo, letra: string) {
  const codigo = letra.codePointAt(0)!;
  const opciones: Tipo[] = [origen, "lectura", "interfaz", "signos"];
  const nombre = opciones.find((k) => tipos[k].fuente.hasGlyphForCodePoint(codigo));
  if (!nombre)
    throw new ErrorDeImpresion(
      "El PDF no puede imprimir uno de los caracteres. Descargue el escrito en Word para conservarlo.",
    );
  return nombre;
}
function fragmentos(texto: string, nombre: Tipo) {
  const partes: Fragmento[] = [];
  for (const letra of texto) {
    const familia = elegir(nombre, letra);
    const ultimo = partes.at(-1);
    if (ultimo?.nombre === familia) ultimo.texto += letra;
    else partes.push({ nombre: familia, texto: letra });
  }
  return partes;
}

export type Estilo = { nombre: Tipo; puntos: number };
export function tipografo(doc: PDFKit.PDFDocument) {
  for (const [clave, tipo] of Object.entries(tipos)) doc.registerFont(clave, tipo.datos);
  // Medir e imprimir los mismos fragmentos impide que un símbolo cambie el salto de línea.
  function componer(texto: string, estilo: Estilo, x = 0, base?: number) {
    for (const f of fragmentos(texto, estilo.nombre)) {
      doc.font(f.nombre, estilo.puntos);
      if (base !== undefined) doc.text(f.texto, x, base, { lineBreak: false, baseline: "alphabetic" });
      x += doc.widthOfString(f.texto);
    }
    return x;
  }
  function ajustar(texto: string, estilo: Estilo, ancho: number) {
    const lineas: string[] = [];
    const medir = (t: string) => componer(t, estilo);
    for (const parrafo of texto.normalize("NFC").split(/\r\n?|\n/u)) {
      let linea = "";
      // Se acota también el trabajo para cadenas largas sin espacios (por ejemplo, un identificador).
      const piezas = parrafo.match(/\s+|\S+/gu) ?? [];
      for (const pieza of piezas) {
        if (pieza.length < 220 && medir(linea + pieza) <= ancho) {
          linea += pieza;
          continue;
        }
        if (linea.trim()) lineas.push(linea.trimEnd());
        linea = "";
        if (pieza.trim()) linea = partir(pieza, lineas, ancho, medir);
      }
      lineas.push(linea.trimEnd());
    }
    return lineas;
  }
  return { ajustar, imprimir: componer };
}
export type Tipografo = ReturnType<typeof tipografo>;

function partir(texto: string, lineas: string[], ancho: number, medir: (t: string) => number) {
  const letras = Array.from(texto);
  let inicio = 0;
  while (inicio < letras.length) {
    const extremo = Math.min(inicio + 220, letras.length);
    const trozo = letras.slice(inicio, extremo).join("");
    if (extremo === letras.length && medir(trozo) <= ancho) return trozo;
    let a = inicio,
      b = extremo + 1;
    while (b - a > 1) {
      const mitad = Math.floor((b + a) / 2);
      if (medir(letras.slice(inicio, mitad).join("")) <= ancho) a = mitad;
      else b = mitad;
    }
    if (a === inicio)
      throw new ErrorDeImpresion("La línea es demasiado ancha. Descargue el escrito en Word.");
    lineas.push(letras.slice(inicio, a).join(""));
    inicio = a;
  }
  return "";
}
