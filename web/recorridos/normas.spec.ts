import { test, expect } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

test("del título al índice y del artículo al cambio de redacción", async ({ page }) => {
  await page.goto("/mesa");
  await page.getByRole("link", { name: "Buscar normas" }).click();
  await expect(page.getByRole("heading", { name: "Buscar normas", level: 1 })).toBeVisible();
  await page
    .getByRole("searchbox", { name: "Título de la norma" })
    .fill("Ley 29/1994 Arrendamientos Urbanos");
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await page.getByRole("heading", { name: "Resultados por título" }).waitFor();
  await captura(page, "busqueda");
  await accesible(page);
  await page.getByRole("link", { name: /^Ley 29.1994, de 24/ }).click();
  await page.getByRole("link", { name: "Artículo 9", exact: true }).click();
  await expect(page.getByText("Artículo 9. Plazo mínimo.", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /1 de enero de 1995/ })).toBeVisible();
  await page.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(page.locator("ins").filter({ hasText: "siete" }).first()).toBeVisible();
  await expect(page.locator("del").first()).toBeVisible();
  await expect(
    page.getByText("Fuente: Agencia Estatal Boletín Oficial del Estado", { exact: false }).first(),
  ).toBeVisible();
  await captura(page, "visor");
  await accesible(page);
  await page.getByRole("button", { name: "Leer esta redacción" }).click();
  await expect(page.locator("ins")).toHaveCount(0);
  await page.getByRole("button", { name: "Volver a la referencia" }).click();
  await expect(
    page
      .getByRole("region", { name: "Regla de vigencia" })
      .getByRole("time")
      .filter({ hasText: "8 de octubre de 2026" }),
  ).toBeVisible();
});

test("la regla del folio conserva cuál se aplicó al comparar con otra", async ({ page }) => {
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const panel = page.getByRole("complementary", { name: "Folios" });
  await panel.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(panel.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ })).toBeVisible();
  await expect(panel.locator("ins").first()).toBeVisible();
  await captura(page, "cotejo");
  await accesible(page);
  await panel.getByRole("button", { name: "Volver a la aplicada" }).click();
  await expect(panel.locator("ins")).toHaveCount(0);
});

test("la candidata de la abstención abre el visor propio", async ({ page }) => {
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("textbox", { name: "Consulta jurídica" }).fill("Desistimiento del arrendatario");
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const candidata = page.getByRole("link", { name: /Arrendamientos Urbanos/ });
  await expect(candidata).toHaveAttribute("href", "/normas/BOE-A-1994-26003");
  await candidata.click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ley 29/1994");
});

test("el índice móvil permite saltar al artículo sin escribir el id de bloque", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/normas/BOE-A-2018-16673?articulo=12");
  await expect(page.getByRole("heading", { name: "Artículo 12", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Artículo 12", exact: true })).toBeInViewport();
  await captura(page, "norma-movil");
  await accesible(page);
});

test("pedir el texto sin índice no confunde el articulado con una coincidencia de título", async ({
  page,
}) => {
  await page.goto("/normas?q=arrendamientos&ambito=texto");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Busque por título");
  await expect(page.getByRole("heading", { name: "Resultados por título" })).toHaveCount(0);
  await expect(page.getByRole("option", { name: "Texto del articulado" })).toHaveCount(0);
});
