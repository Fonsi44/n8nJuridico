import { test, expect } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

for (const width of [1440, 1024, 390]) {
  test("método, selección de normas e índice legal accesibles a " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("/metodo");
    await expect(page.getByRole("img", { name: /Biblioteca Nacional de España/ })).toBeInViewport();
    await expect(page.getByText(/jurisprudencia/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Ver el cotejo del alquiler/ })).toHaveAttribute(
      "href",
      "/#ejemplo",
    );
    await captura(page, "metodo-" + width);
    await accesible(page);
    if (width === 390) await page.getByRole("button", { name: "Abrir navegación" }).click();
    await page.getByRole("link", { name: "Normas", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Buscar normas");
    const directos = page.getByRole("navigation", { name: "Acceso directo a artículos" });
    await expect(directos.getByRole("link")).toHaveCount(3);
    await captura(page, "normas-" + width);
    await accesible(page);
    await directos.getByRole("link", { name: /Vacaciones anuales/ }).click();
    await expect(
      page.getByRole("heading", { level: 2, name: "Artículo 38", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toContainText("Vacaciones anuales");
    const indice = page.getByRole("navigation", { name: "Índice de la norma" });
    await expect(indice.getByRole("link", { name: "Artículo 38", exact: true })).toBeInViewport();
    await expect(page.getByRole("combobox", { name: "Elegir redacción" })).toHaveCount(0);
    await expect(page.getByText("Única redacción en la copia · 13 de noviembre de 2015")).toBeVisible();
    await captura(page, "estatuto-" + width);
    await accesible(page);
    await page.getByRole("link", { name: "Privacidad", exact: true }).click();
    const legal = page.getByRole("navigation", { name: "Documentos legales" });
    await expect(legal.getByRole("link", { name: "Privacidad" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByText(/pendiente de revisión del propietario/)).toBeVisible();
    await captura(page, "privacidad-" + width);
    await accesible(page);
  });
}

test("el índice distingue 9 y 9 bis al escribir el número e ir al artículo con Intro", async ({
  page,
}) => {
  await page.goto("/normas/BOE-A-1994-26003");
  const campo = page.getByRole("searchbox", { name: "Filtrar el índice" });
  await campo.fill("9 bis");
  await campo.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Artículo 9 bis", level: 2, exact: true }),
  ).toBeVisible();
  await campo.fill("9");
  await campo.press("Enter");
  await expect(page.getByRole("heading", { name: "Artículo 9", level: 2, exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copiar enlace al artículo" })).toBeVisible();
  const menu = page.getByRole("combobox", { name: "Elegir redacción" });
  await menu.selectOption({ label: "1 de enero de 1995" });
  await expect(page.getByRole("region", { name: "Cambios en la redacción" })).toContainText(
    "siete años",
  );
  await accesible(page);
});

test("sin permiso de portapapeles deja seleccionada la URL exacta del apartado", async ({ page }) => {
  await page.goto("/normas/BOE-A-1994-26003?articulo=9+bis");
  const url = new URL(page.url());
  await page.context().grantPermissions([], { origin: url.origin });
  await page.getByRole("button", { name: "Copiar enlace al artículo" }).click();
  const enlace = page.getByRole("textbox", { name: "Enlace al artículo" });
  await expect(enlace).toBeFocused();
  await expect(enlace).toHaveValue(url.origin + url.pathname + "?bloque=a9-2");
  expect(await enlace.evaluate((e: HTMLInputElement) => [e.selectionStart, e.selectionEnd])).toEqual([
    0,
    (await enlace.inputValue()).length,
  ]);
  await page.goto(await enlace.inputValue());
  await expect(
    page.getByRole("heading", { name: "Artículo 9 bis", level: 2, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Enlace al artículo" })).toHaveCount(0);
});

test("desde el índice del expediente se llega a las notas y a la actividad", async ({ page }) => {
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Nuevo expediente", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Nuevo expediente" });
  await d.getByLabel("Nombre del expediente").fill("Revisión del contrato");
  await d.getByRole("button", { name: "Crear expediente" }).click();
  const indice = page.getByRole("navigation", { name: "Índice del expediente" });
  await indice.getByRole("link", { name: /Notas/ }).click();
  await expect(page.getByRole("heading", { name: "Notas", exact: true })).toBeInViewport();
  await indice.getByRole("link", { name: /Actividad/ }).click();
  await expect(page.getByRole("main").getByRole("list")).toBeVisible();
  await accesible(page);
});
