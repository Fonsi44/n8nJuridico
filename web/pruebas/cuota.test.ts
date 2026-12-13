import { test, expect } from "vitest";
import { cuotaDiaria } from "../lib/chat/historial";

test("la cuota normal es veinte y una configuración incorrecta bloquea el gasto", () => {
  expect(cuotaDiaria("")).toBe(20);
  expect(cuotaDiaria("5")).toBe(5);
  for (const valor of ["0", "-1", "1.5", "3 días", "5000000000"]) expect(cuotaDiaria(valor)).toBe(0);
});
