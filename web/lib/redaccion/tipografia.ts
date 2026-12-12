import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create } from "fontkit";

function cargar(ruta: string) {
  const datos = readFileSync(join(process.cwd(), ruta));
  const fuente = create(datos);
  if (!("hasGlyphForCodePoint" in fuente)) throw Error("Falta la fuente de impresión.");
  return { datos, fuente };
}

// Las versiones estáticas permiten incrustar solo los glifos empleados en el PDF.
export const tipos = {
  lectura: cargar("node_modules/@fontsource/literata/files/literata-latin-400-normal.woff"),
  interfaz: cargar(
    "node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff",
  ),
  cabecera: cargar(
    "node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff",
  ),
  signos: cargar("node_modules/@fontsource/noto-sans-math/files/noto-sans-math-latin-400-normal.woff"),
};
export type Tipo = keyof typeof tipos;
