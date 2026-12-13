import { test, expect } from "@playwright/test";
import { accesible, captura } from "./utiles";

test("la mesa permite recorrer expedientes, consulta y folios con el teclado", async ({ page }) => {
  const respuesta = await page.goto("/mesa");
  expect(respuesta?.headers()["content-security-policy"]).toMatch(/script-src [^;]*'nonce-/);
  await expect(page.getByRole("navigation", { name: "Expedientes" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Folios" })).toBeVisible();
  await page.keyboard.press("Control+k");
  const paleta = page.getByRole("dialog", { name: "Órdenes" });
  await expect(paleta).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(paleta).not.toBeVisible();
  await captura(page, "mesa");
  await accesible(page);
});

test("la preferencia se aplica antes de hidratar y respeta el sistema", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/mesa");
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.getByLabel("Tema de la interfaz").selectOption("claro");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  const respuesta = await page.reload();
  expect(await respuesta?.text()).toContain('data-tema="claro"');
  await page.getByLabel("Tema de la interfaz").selectOption("oscuro");
  await captura(page, "mesa-oscura");
  await accesible(page);
});

test("en móvil ambos laterales se abren y cierran sin perder el contexto", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/mesa");
  for (const panel of ["expedientes", "folios"]) {
    const abrir = page.getByRole("button", { name: "Abrir " + panel });
    await abrir.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(abrir).toBeFocused();
  }
  await captura(page, "mesa-movil");
  await accesible(page);
});
