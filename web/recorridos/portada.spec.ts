import { test, expect } from "@playwright/test";
import { accesible, captura } from "./utiles";

test("la portada lleva a los límites del método y a la mesa", async ({ page }) => {
  await page.goto("/");
  await captura(page, "portada");
  await accesible(page);
  await page.getByRole("link", { name: "Cómo verificamos" }).first().click();
  await expect(page.getByText(/jurisprudencia/)).toBeVisible();
  await expect(page.getByText(/informativo/)).toBeVisible();
  await accesible(page);
  await page.getByRole("link", { name: "Abrir la mesa" }).first().click();
  await expect(page.getByRole("textbox", { name: "Consulta jurídica" })).toBeVisible();
});
