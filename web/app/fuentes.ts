import fuenteLocal from "next/font/local";

// Subconjunto latino. La composición en papel y la interfaz se sirven desde el propio origen.
export const interfaz = fuenteLocal({
  src: [
    {
      path: "../node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource/atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--letra-controles",
  display: "swap",
});
export const lectura = fuenteLocal({
  src: "../node_modules/@fontsource-variable/literata/files/literata-latin-standard-normal.woff2",
  weight: "200 900",
  variable: "--letra-lectura",
  display: "swap",
});
