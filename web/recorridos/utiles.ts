import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export async function accesible(pagina: Page) {
  await pagina.evaluate(() => document.fonts.ready.then(() => true));
  const resultado = await new AxeBuilder({ page: pagina })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    resultado.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([]);
}

export async function captura(pagina: Page, nombre: string) {
  await pagina.evaluate(() => document.fonts.ready.then(() => true));
  await pagina.screenshot({
    path: "test-results/vistas/" + nombre + ".png",
    fullPage: true,
    animations: "disabled",
  });
  expect(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

export async function conCuenta(page: Page) {
  const datos = { correo: randomUUID() + "@ejemplo.test", clave: randomUUID() };
  const respuesta = await page.request.post("/api/cuenta", { data: datos });
  expect(respuesta.status()).toBe(201);
  return datos;
}
