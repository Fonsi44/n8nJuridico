import { test, expect, type Locator } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

async function lineaMasLarga(zona: Locator) {
  await zona.first().waitFor();
  return zona.evaluateAll(async (elementos) => {
    await document.fonts.ready;
    let mayor = 0;
    const rango = document.createRange();
    for (const elemento of elementos) {
      const lineas = new Map<number, number>();
      const recorrido = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT);
      for (let nodo = recorrido.nextNode(); nodo; nodo = recorrido.nextNode()) {
        const texto = nodo.textContent ?? "";
        for (let i = 0; i < texto.length; i++) {
          rango.setStart(nodo, i);
          rango.setEnd(nodo, i + 1);
          const caja = rango.getBoundingClientRect();
          if (!caja.width) continue;
          const fila = Math.round(caja.top);
          const numero = 1 + (lineas.get(fila) ?? 0);
          lineas.set(fila, numero);
          mayor = Math.max(numero, mayor);
        }
      }
    }
    return mayor;
  });
}

test("la orden de ver folios deja el foco visible en el panel", async ({ page }) => {
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Órdenes Ctrl K" }).focus();
  await page.keyboard.press("Meta+k");
  const filtro = page.getByRole("textbox", { name: "Buscar una orden" });
  await expect(filtro).toBeFocused();
  await accesible(page);
  await filtro.fill("ver folios");
  await filtro.press("Enter");
  const panel = page.getByRole("complementary", { name: "Folios" });
  await expect(panel).toBeFocused();
  await expect(panel).not.toHaveCSS("outline-style", "none");
});

test("el artículo y la respuesta grabada se leen en líneas de menos de 75 caracteres", async ({
  page,
}) => {
  await page.goto("/normas/BOE-A-1994-26003?articulo=9");
  await page.getByRole("button", { name: /8 de octubre de 2026.*referencia/ }).waitFor();
  expect.soft(await lineaMasLarga(page.locator("article .literal")), "artículo").toBeLessThan(75);
  await page.goto("/mesa");
  await conCuenta(page);
  await page.reload();
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  expect.soft(await lineaMasLarga(page.locator("article .frase p")), "respuesta").toBeLessThan(75);
  expect.soft(await lineaMasLarga(page.locator("article .avisos p")), "avisos").toBeLessThan(75);
});

test("una segunda respuesta al mismo artículo abre su texto aplicado y cierra la comparación anterior", async ({
  page,
}) => {
  await page.goto("/mesa");
  await conCuenta(page);
  await page.reload();
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const panel = page.getByRole("complementary", { name: "Folios" });
  await panel.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(panel.locator("ins").first()).toBeVisible();
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("¿Qué duración mínima tiene el alquiler de vivienda?");
  await campo.press("Enter");
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(8);
  await expect(panel.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(panel.locator("ins")).toHaveCount(0);
});

test("se vuelve a la cita al elegir de nuevo F1 y la fuente permanece junto al turno", async ({
  page,
}) => {
  await page.goto("/mesa");
  await conCuenta(page);
  await page.reload();
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const turno = page.getByRole("main").getByRole("article").first();
  const folio = turno.getByRole("button", { name: /Consultar folio F1/ }).nth(1);
  await folio.click();
  const panel = page.getByRole("complementary", { name: "Folios" });
  await panel.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(panel.locator("ins").first()).toBeVisible();
  await folio.click();
  await expect
    .soft(panel.locator("mark").first())
    .toContainText("prorrogará obligatoriamente", { timeout: 1500 });
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(turno).toContainText("Fuente: Agencia Estatal Boletín Oficial del Estado", {
    timeout: 1500,
  });
  await expect(turno).toContainText("13 de noviembre de 2026");
  await accesible(page);
});

test("la paleta sin selección protege el borrador y permite desactivar la barra", async ({ page }) => {
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("¿Cuál es la duración del alquiler?");
  await page.keyboard.press("Control+k");
  const filtro = page.getByRole("textbox", { name: "Buscar una orden" });
  await filtro.press("Enter");
  await expect.soft(campo).toHaveValue("¿Cuál es la duración del alquiler?", { timeout: 800 });
  await expect(filtro).toBeFocused({ timeout: 800 });
  await page.getByRole("button", { name: "Desactivar el atajo /" }).click();
  await page.reload();
  const boton = page.getByRole("button", { name: "Órdenes Ctrl K" });
  await boton.focus();
  await page.keyboard.press("/");
  await expect(boton).toBeFocused();
  await boton.click();
  await page.getByRole("button", { name: "Activar el atajo /", exact: true }).click();
  await page.keyboard.press("/");
  await expect(campo).toBeFocused();
});

test("la leyenda del atajo mantiene contraste al pasar el puntero", async ({ page }) => {
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Órdenes Ctrl K" }).hover();
  await accesible(page);
});

test("la acción de buscar se lee sin partir la palabra", async ({ page }) => {
  await page.goto("/normas");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const accion = page.getByRole("button", { name: "Buscar", exact: true });
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const lineas = await accion.evaluate((nodo) => {
      const texto = document.createRange();
      texto.selectNodeContents(nodo.lastChild!);
      return texto.getClientRects().length;
    });
    expect(lineas).toBe(1);
  }
});

test("en móvil la primera cita y la cabecera de F1 se ven juntas al terminar de cargar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("/mesa");
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  await conCuenta(page);
  await page.reload();
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  await page
    .getByRole("button", { name: /Consultar folio F1/ })
    .first()
    .click();
  const panel = page.getByRole("dialog", { name: "Folios" });
  await panel.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ }).waitFor();
  await expect(panel).toContainText("13 de noviembre de 2026");
  await captura(page, "cabecera-movil");
  await expect(panel.locator("mark")).toBeInViewport({ ratio: 0.99 });
  await expect(panel.getByRole("heading", { name: "Artículo 9", exact: true })).toBeInViewport({
    ratio: 0.99,
    timeout: 1400,
  });
});
