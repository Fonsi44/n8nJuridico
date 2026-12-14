import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { accesible, captura } from "./utiles";

const literal = "«o de siete años si el arrendador fuese persona jurídica»";
const titulo = "Asunto ficticio 024 · Alquiler de vivienda";
const nombre = "Descargar informe de muestra (TXT)";
const enlace = (page: Page) => page.getByRole("link", { name: nombre });

const incidencias = new WeakMap<Page, string[]>();

test.afterEach(({ page }) => {
  expect(incidencias.get(page)).toEqual([]);
});

test.beforeEach(async ({ page, baseURL }) => {
  const ajenas: string[] = [];
  incidencias.set(page, ajenas);
  await page.context().route("**/*", (ruta) => {
    const solicitud = ruta.request();
    const url = new URL(solicitud.url());
    if (
      url.origin !== new URL(baseURL!).origin ||
      solicitud.method() !== "GET" ||
      url.pathname.startsWith("/api/chat")
    ) {
      ajenas.push(solicitud.method() + " " + url.pathname);
      return ruta.abort();
    }
    return ruta.continue();
  });
  page.on("popup", () => ajenas.push("ventana"));
  await page.goto("/");
});

async function primeraPantalla(page: Page) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const apertura = page.locator("main header.apertura");
  const cita = apertura.getByText(literal, { exact: true });
  const fecha = apertura.locator('time[datetime="2026-12-12"]');
  await expect(fecha).toHaveText("12 de diciembre de 2026");
  for (const elemento of [
    cita,
    fecha,
    apertura.getByText("Artículo 9 de la Ley 29/1994 · BOE"),
    apertura.getByText("Alquiler de vivienda · Respuesta grabada"),
    apertura.getByText("Sin registro"),
    apertura.getByRole("link", { name: "Ver un cotejo real" }),
  ]) {
    await expect(elemento).toBeVisible();
    await expect(elemento).toBeInViewport({ ratio: 1 });
  }
  expect(await page.evaluate(() => scrollY)).toBe(0);
  expect(await cita.evaluate((n) => getComputedStyle(n).userSelect)).not.toBe("none");
  await cita.selectText();
  expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe(literal);
}

async function muestra(page: Page) {
  const ficha = page.getByRole("region", { name: titulo });
  await expect(ficha.getByText(literal, { exact: true })).toBeVisible();
  await expect(ficha.getByText("«El contrato dura siempre siete años»")).toBeVisible();
  await expect(ficha.getByRole("link", { name: "Consultar el artículo en el BOE" })).toHaveAttribute(
    "href",
    "https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9",
  );
  await expect(ficha.getByRole("link", { name: "Abrir esta redacción en la copia" })).toHaveAttribute(
    "href",
    "/normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo",
  );
  const href = await enlace(page).getAttribute("href");
  const prefijo = "data:text/plain;charset=utf-8,";
  expect(href?.startsWith(prefijo)).toBe(true);
  const texto = decodeURIComponent(href!.slice(prefijo.length));
  expect(texto).toContain(
    titulo + "\n\nBorrador\n«El contrato dura siempre siete años»\n\nCita literal\n" + literal,
  );
  expect(texto).toContain("Referencia de la grabación · 12 de diciembre de 2026");
  expect(texto.endsWith("- ¿Hay alguna regla transitoria aplicable?\n")).toBe(true);
  return Buffer.from(texto);
}

async function descargar(page: Page, bytes: Buffer) {
  const recibo = page.waitForEvent("download");
  await enlace(page).press("Enter");
  const fichero = await recibo;
  expect(fichero.suggestedFilename()).toBe("asunto-024-alquiler.txt");
  expect(await readFile(await fichero.path())).toEqual(bytes);
}

for (const movil of [false, true]) {
  const vista = movil ? "móvil" : "escritorio";
  test.describe(vista, () => {
    test.use({
      viewport: movil ? { width: 360, height: 800 } : { width: 1440, height: 800 },
      reducedMotion: "reduce",
      colorScheme: movil ? "dark" : "light",
    });
    test("el avance y la descarga se mantienen al explorar el visor", async ({ page }) => {
      if (movil) await page.getByLabel("Tema de la interfaz").selectOption("sistema");
      await expect(page.locator("html")).toHaveCSS("color-scheme", movil ? "dark" : "light");
      await primeraPantalla(page);
      await captura(page, "alquiler-" + vista);
      await accesible(page);
      const bytes = await muestra(page);
      const accion = page.getByRole("link", { name: "Ver un cotejo real" });
      await accion.focus();
      await page.keyboard.press("Enter");
      const visor = page.getByRole("region", { name: "Ejemplo de cotejo" });
      await expect(visor).toBeFocused();
      await visor.getByRole("button", { name: /^Preaviso/ }).click();
      await expect(visor.locator("mark")).toContainText("treinta días");
      await descargar(page, bytes);
      await visor.getByRole("button", { name: /1 de enero de 1995/ }).click();
      await expect(visor.locator("ins").first()).toBeVisible();
      await descargar(page, bytes);
      await visor.getByRole("button", { name: "Ver una abstención" }).click();
      await expect(visor).toContainText("Abstención grabada");
      await page.getByRole("link", { name: "Abrir esta redacción en la copia" }).focus();
      await page.keyboard.press("Tab");
      await expect(enlace(page)).toBeFocused();
      await expect(enlace(page)).not.toHaveCSS("outline-style", "none");
      await descargar(page, bytes);
      await captura(page, "informe-" + vista);
      await accesible(page);
    });
  });
}

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  test("basta el HTML para leer y descargar la ficha", async ({ page }) => {
    await primeraPantalla(page);
    const bytes = await muestra(page);
    await descargar(page, bytes);
    await captura(page, "alquiler-sin-js");
  });
});
