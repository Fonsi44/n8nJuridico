import { test, expect } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
test.beforeEach(async ({ page }) => {
  await conCuenta(page);
});

test("la consulta enseña progreso, citas comprobadas y un folio con versión y fecha de referencia", async ({
  page,
}) => {
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await page.keyboard.press("/");
  await expect(campo).toBeFocused();
  await campo.fill("¿Qué duración mínima tiene el alquiler de vivienda?");
  await campo.press("Shift+Enter");
  await expect(campo).toHaveValue(/\n$/);
  await campo.press("Enter");
  await expect(page.getByRole("status").filter({ hasText: /Comprobando/ })).toBeVisible();
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(4);
  const botones = page.getByRole("button", { name: /Consultar folio F1/ });
  await expect(botones).toHaveCount(4);
  await botones.nth(1).click();
  const panel = page.getByRole("complementary", { name: "Folios" });
  await expect(panel).toContainText("Artículo 9. Plazo mínimo.");
  await expect(panel).toContainText("BOE-A-2026-20823");
  await expect(panel).toContainText("8 de octubre de 2026");
  await expect(panel).toContainText("12 de diciembre de 2026");
  await expect(panel.locator("mark").first()).toContainText("prorrogará obligatoriamente");
  await expect(panel.getByRole("link", { name: /norma en el BOE/ })).toHaveAttribute(
    "href",
    /boe.es.*BOE-A-1994-26003/,
  );
  await expect(
    page.getByText("Texto consolidado del BOE actualizado a 20261113T084105Z"),
  ).toBeAttached();
  await expect(panel).toContainText("Fuente: Agencia Estatal Boletín Oficial del Estado");
  await expect(panel).toContainText("13 de noviembre de 2026");
  await captura(page, "respuesta");
  await accesible(page);
});

for (const [pregunta, mensaje, titulo] of [
  [
    "¿Cómo reclamo el décimo cuarto salario en Honduras?",
    "La evidencia encontrada no responde a la pregunta",
    "Doble Nacionalidad",
  ],
  [
    "¿Cómo funciona el desistimiento del arrendatario?",
    "La evidencia verificada no basta para respaldar la respuesta.",
    "Arrendamientos Urbanos",
  ],
]) {
  test("abstención con opción de reformular por " + titulo, async ({ page }) => {
    await page.goto("/mesa");
    const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
    await campo.fill(pregunta);
    await page.getByRole("button", { name: "Enviar consulta" }).click();
    await expect(page.getByText(mensaje, { exact: true })).toBeVisible();
    await expect(page.getByText("Qué se buscó")).toBeVisible();
    await expect(page.getByRole("link", { name: new RegExp(titulo) })).toBeVisible();
    await expect(
      page.getByText("La herramienta no sustituye el asesoramiento profesional."),
    ).toBeVisible();
    await expect(page.getByText("Cita literal comprobada")).toHaveCount(0);
    await captura(page, "abstencion-" + titulo.split(" ")[0]);
    await accesible(page);
    await page.getByRole("button", { name: "Reformular" }).click();
    await expect(campo).toHaveValue(pregunta);
    await expect(campo).toBeFocused();
  });
}

test("desde el móvil se llega a la cita sin enviar de nuevo la pregunta", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/mesa");
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const enlace = page.getByRole("button", { name: /Consultar folio F1/ }).first();
  await enlace.click();
  const folios = page.getByRole("dialog", { name: "Folios" });
  await expect(folios.locator("mark")).toHaveText(
    "La duración del arrendamiento será libremente pactada por las partes",
  );
  await expect(folios.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ })).toBeAttached();
  await expect(folios.locator("mark")).toBeInViewport();
  await captura(page, "folio-movil");
  await accesible(page);
  await page.keyboard.press("Escape");
  await expect(enlace).toBeFocused();
});
