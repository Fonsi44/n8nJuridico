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

// Subconjunto de Google Sans Medium para la etiqueta de acceso. Su licencia
// acompaña al archivo y la mesa solo lo necesita si se muestra esta opción.
export const accesoGoogle = fuenteLocal({
  src: "../public/proveedores/google-sans-medio.ttf",
  weight: "500",
  variable: "--letra-google",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
