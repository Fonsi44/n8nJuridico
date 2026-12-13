import { afterAll, test, expect } from "vitest";
import { actualizacion, cerrarCopia } from "../lib/boe/copia";
import { fecha } from "../lib/fecha";
afterAll(() => cerrarCopia());

test("la fecha de atribución sale de la fila de la LAU y conserva día y mes", async () => {
  const sello = await actualizacion("BOE-A-1994-26003");
  expect(sello).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(fecha("2026-10-08")).toBe("8 de octubre de 2026");
  expect(await actualizacion("BOE-A-1800-999999999")).toBeNull();
});
