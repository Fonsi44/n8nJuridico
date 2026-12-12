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

test("el ejemplo público permite seguir la cita hasta el artículo sin enviar una consulta", async ({
  page,
}) => {
  const consultas: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/chat")) consultas.push(r.url());
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Ver un cotejo real" }).click();
  const ejemplo = page.getByRole("region", { name: "Ejemplo de cotejo" });
  await expect(ejemplo).toContainText("Respuesta grabada");
  await ejemplo.getByRole("button", { name: /El arrendatario puede evitar/ }).click();
  await expect(ejemplo.locator("mark")).toHaveText(
    "salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo",
  );
  await expect(ejemplo).toContainText("Texto consolidado del BOE actualizado a 20261113T084105Z");
  await ejemplo.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(ejemplo.locator("ins").first()).toBeVisible();
  expect(consultas).toEqual([]);
  await expect(page.getByRole("link", { name: "Precios" })).toHaveCount(0);
  await accesible(page);
});

test("la portada conserva sus acciones y sus avisos en móvil y modo oscuro", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Ver un cotejo real" })).toBeInViewport();
  await captura(page, "portada-movil");
  await accesible(page);
  for (const texto of ["Aviso legal", "Privacidad", "Condiciones"]) {
    await page.getByRole("link", { name: texto, exact: true }).click();
    await expect(page.getByText(/pendiente de revisión del propietario/)).toBeVisible();
    await page.goBack();
  }
});
