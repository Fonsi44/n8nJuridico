import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create } from "fontkit";

function cargar(datos: Buffer) {
  const fuente = create(datos);
  if (!("hasGlyphForCodePoint" in fuente)) throw Error("Falta la fuente de impresión.");
  return { datos, fuente };
}

// Rutas literales para que Next localice las cuatro fuentes sin incluir otros ficheros del proyecto.
export const tipos = {
  lectura: cargar(
    readFileSync(
      join(process.cwd(), "node_modules/@fontsource/literata/files/literata-latin-400-normal.woff"),
    ),
  ),
  interfaz: cargar(
    readFileSync(
      join(
        process.cwd(),
        "node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff",
      ),
    ),
  ),
  cabecera: cargar(
    readFileSync(
      join(
        process.cwd(),
        "node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff",
      ),
    ),
  ),
  signos: cargar(
    readFileSync(
      join(
        process.cwd(),
        "node_modules/@fontsource/noto-sans-math/files/noto-sans-math-latin-400-normal.woff",
      ),
    ),
  ),
};
export type Tipo = keyof typeof tipos;
