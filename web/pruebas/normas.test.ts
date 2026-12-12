import { afterAll, expect, test } from "vitest";
import { cerrarCopia } from "../lib/boe/copia";
import { buscar, indiceDe, leerBloque } from "../lib/boe/normas";
import { elegirArticulo, indiceVersion } from "../lib/boe/articulo";
import { cambios } from "../lib/boe/diferencias";

afterAll(() => cerrarCopia());
const lau = "BOE-A-1994-26003";

test("la búsqueda por título encuentra la LAU y trata comodines como texto", async () => {
  const normas = await buscar("Ley 29/1994 Arrendamientos Urbanos");
  expect(normas.map((n) => n.id)).toContain(lau);
  expect(await buscar("%%%___")).toEqual([]);
});
test("el índice distingue el 9 del 9 bis y conserva el orden de la copia", async () => {
  const datos = await indiceDe(lau);
  if (!datos) throw Error("Falta la LAU");
  expect(datos.indice.slice(12, 15).map((a) => a.id)).toEqual(["cii", "a9", "a9-2"]);
  expect(elegirArticulo(datos.indice, "9")?.id).toBe("a9");
  expect(elegirArticulo(datos.indice, "9 bis")?.id).toBe("a9-2");
  expect(elegirArticulo(datos.indice, "99999")).toBeUndefined();
});

test("el artículo 12 de la LOPDGDD se abre por título con identificador a1-4", async () => {
  const norma = await indiceDe("BOE-A-2018-16673");
  expect(elegirArticulo(norma?.indice ?? [], "12")?.id).toBe("a1-4");
});

test("el diff permite reconstruir sin pérdida ambas redacciones y no confunde versiones", async () => {
  const datos = await leerBloque(lau, "a9");
  if (!datos) throw Error("Falta el artículo 9");
  const primera = datos.versiones[0];
  const aplicada = datos.versiones.find((v) => v.fechaVigencia === "2026-10-08");
  if (!aplicada) throw Error("Falta la aplicada");
  expect(primera.fechaVigencia).toBe("1995-01-01");
  expect(indiceVersion(datos.versiones, aplicada)).toBe(8);
  expect(indiceVersion(datos.versiones, { ...aplicada, text: primera.text })).toBe(-1);
  const partes = cambios(primera.text, aplicada.text);
  expect(
    partes
      .filter((p) => !p.added)
      .map((p) => p.value)
      .join(""),
  ).toBe(primera.text);
  expect(
    partes
      .filter((p) => !p.removed)
      .map((p) => p.value)
      .join(""),
  ).toBe(aplicada.text);
  expect(partes.some((p) => p.added && p.value.includes("siete"))).toBe(true);
});
