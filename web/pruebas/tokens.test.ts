import { globSync, readFileSync } from "node:fs";
import colores from "color-name";
import postcss from "postcss";
import { expect, test } from "vitest";

const color = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab|color)\(/i;
const familia =
  /(?:Literata|Atkinson Hyperlegible|sans-serif|\bserif\b|monospace|system-ui|Arial|Helvetica|Times New Roman)/i;
const nombres = new RegExp("\\b(" + Object.keys(colores).join("|") + ")\\b", "i");

function revisarCSS(css: string) {
  const fallos: string[] = [];
  postcss.parse(css).walkDecls(({ prop, value }) => {
    const plano = value.replace(/var\(--[\w-]+\)/g, "");
    if (color.test(value) || nombres.test(plano) || familia.test(value)) fallos.push(value);
    if (prop === "font" && !/(?:^inherit|var\(--[\w-]+\))$/.test(value)) fallos.push(value);
    if (prop === "font-family" && !/^(?:inherit|var\(--[\w-]+\))$/.test(value)) fallos.push(value);
  });
  return fallos;
}

function revisarCodigo(texto: string) {
  const fallos =
    texto.match(
      /["'\x60](?:#[\da-f]{3,8}\b|(?:rgba?|hsla?|hwb|oklch|oklab|lab|lch|color)\(|(?:Atkinson Hyperlegible|Literata|Arial|Helvetica|Times New Roman|sans-serif|serif|monospace))/gi,
    ) ?? [];
  const atributos = texto.matchAll(
    /(?:[cC]olor|fill|stroke|fontFamily|background)\s*[:=]\s*\{?["']([^"']+)/g,
  );
  return [
    ...fallos,
    ...[...texto.matchAll(/\bfont(?:Family|[-]family)?\s*[:=]\s*\{?["'`]+([^"'`]+)/g)]
      .map((a) => a[1])
      .filter((x) => !/(?:^inherit|var\(--[\w-]+\))$/.test(x)),
    ...[...atributos].map((a) => a[1]).filter((x) => nombres.test(x) || familia.test(x)),
  ];
}

test("la guarda detecta colores y familias fuera de la definición central", () => {
  expect(revisarCSS("p{background: #eee; font-family: Futura; color: red}")).toHaveLength(3);
  expect(revisarCodigo('const estilo = { color: "red", fontFamily: "Literata" }')).not.toHaveLength(0);
  expect(revisarCSS("p{color: var(--tinta);font-family: var(--legal)}")).toEqual([]);
});

test("la interfaz dispone de papel, tinta y tipografías locales y usa solo tokens", () => {
  const ficheros = globSync([
    "app/**/*.{tsx,ts,css}",
    "componentes/**/*.{tsx,ts,css}",
    "lib/**/*.{tsx,ts,css}",
    "public/**/*.svg",
  ]);
  expect(ficheros).toContain("app/tokens.css");
  const leer = (nombre: string) => readFileSync(nombre, "utf8");
  const tokens = leer("app/tokens.css");
  for (const marca of [
    "--papel",
    "--tinta",
    "--grafito",
    "--cotejo",
    "--lacre",
    "--carpetilla",
    "Atkinson Hyperlegible",
    "Literata",
  ]) {
    expect(tokens).toContain(marca);
  }
  for (const fichero of ficheros.filter((f) => f !== "app/tokens.css")) {
    const revisar = fichero.endsWith(".css") ? revisarCSS : revisarCodigo;
    expect(revisar(leer(fichero)), fichero).toEqual([]);
  }
});

test("se detectan las familias literales incluso en abreviaturas y atributos sin color", () => {
  expect.soft(revisarCSS("p{font: 1rem Futura}")).not.toHaveLength(0);
  expect.soft(revisarCodigo('const estilo = { fontFamily: "Futura" }')).not.toHaveLength(0);
  expect.soft(revisarCodigo('<text fontFamily="Futura">')).not.toHaveLength(0);
  expect.soft(revisarCSS("p{font: 650 1.2rem/1.45 var(--legal)}")).toEqual([]);
});
