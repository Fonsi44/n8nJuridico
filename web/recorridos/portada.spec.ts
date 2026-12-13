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
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  await expect(page.getByRole("link", { name: "Ver un cotejo real" })).toBeInViewport();
  await expect(page.locator('img[src^="/proveedores/"]')).toHaveCount(0);
  await captura(page, "portada-movil");
  await accesible(page);
  for (const texto of ["Aviso legal", "Privacidad", "Condiciones"]) {
    await page.getByRole("link", { name: texto, exact: true }).click();
    await expect(page.getByText(/pendiente de revisión del propietario/)).toBeVisible();
    if (texto === "Aviso legal") {
      await expect(page.getByRole("heading", { name: "Marcas de los proveedores" })).toBeVisible();
      await expect(page.getByText(/marcas de Google LLC/)).toBeVisible();
      await expect(page.getByText(/marcas del grupo de empresas Microsoft/)).toBeVisible();
      await captura(page, "marcas-aviso-360");
      await accesible(page);
    }
    await page.goBack();
  }
});

test("desde el móvil puedo leer F1 y volver a la frase seleccionada sin perderme", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 765 });
  await page.goto("/");
  await page.getByRole("link", { name: "Ver un cotejo real" }).click();
  const frase = page.getByRole("button", { name: /El arrendatario puede evitar/ });
  await frase.click();
  const volver = page.getByRole("button", { name: "Volver a la frase" });
  await expect(volver).toBeInViewport();
  await expect(page.locator("mark")).toBeInViewport();
  await expect(page.getByText("Fecha de referencia · 12 de diciembre de 2026")).toBeVisible();
  await volver.click();
  await expect(frase).toBeFocused();
  await expect(frase).toBeInViewport();
});

test("se puede preparar una cita del ejemplo con el literal, la norma y las fechas", async ({
  page,
}) => {
  await page.goto("/#ejemplo");
  await page.getByRole("button", { name: /Si el arrendador es persona jurídica/ }).click();
  await page.getByRole("button", { name: "Preparar cita" }).click();
  const cita = page.getByRole("textbox", { name: "Cita y referencia" });
  const valor = await cita.inputValue();
  expect(valor).toContain("«o de siete años si el arrendador fuese persona jurídica»");
  for (const detalle of [
    "Artículo 9",
    "Ley 29/1994",
    "BOE-A-1994-26003",
    "BOE-A-2026-20823",
    "8 de octubre de 2026",
    "12 de diciembre de 2026",
  ])
    expect(valor).toContain(detalle);
  await expect(cita).toBeFocused();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(page.getByRole("button", { name: "Preparar cita" })).toHaveCount(0);
});

test("una segunda grabación explica una abstención y ofrece la candidata sin enviar datos", async ({
  page,
}) => {
  const envios: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") envios.push(r.url());
  });
  await page.goto("/");
  await expect(page.getByText(/Sin registro/).first()).toBeInViewport();
  await page.getByRole("button", { name: "Ver una abstención" }).click();
  const panel = page.getByRole("region", { name: "Ejemplo de cotejo" });
  await expect(panel).toContainText("La evidencia verificada no basta para respaldar la respuesta.");
  await expect(panel).toContainText("La herramienta no sustituye el asesoramiento profesional.");
  await expect(panel.getByText(/desistimiento del arrendatario preaviso/)).toBeVisible();
  const candidata = panel.getByRole("link", { name: /Ley 29\/1994/ });
  await expect(candidata).toHaveAttribute("href", "/normas/BOE-A-1994-26003");
  await expect(panel.getByRole("link", { name: "Cómo verificamos" })).toBeVisible();
  await captura(page, "portada-limites");
  await accesible(page);
  await panel.getByRole("button", { name: "Ver el cotejo" }).click();
  await expect(panel.locator("mark")).toBeVisible();
  expect(envios).toEqual([]);
});
