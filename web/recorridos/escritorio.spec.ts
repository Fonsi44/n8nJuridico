import { test, expect } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

test("puedo plegar el carril y ajustar los folios con teclado o ratón sin perder mi pregunta", async ({
  page,
}) => {
  const errores: string[] = [];
  page.on("response", (r) => {
    if (r.status() >= 400) errores.push(r.status() + " " + new URL(r.url()).pathname);
  });
  page.on("console", (m) => {
    if (m.type() === "error") errores.push(m.text());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("¿Admite prórroga el contrato?");
  const principal = page.getByRole("main");
  const ancho = () => principal.evaluate((n) => n.clientWidth);
  const origen = await ancho();
  const panel = page.getByRole("navigation", { name: "Expedientes" });
  await page.getByRole("button", { name: "Ocultar expedientes" }).click();
  await expect(panel).not.toBeVisible();
  await expect.poll(ancho).toBeGreaterThan(origen + 50);
  await page.getByRole("button", { name: "Mostrar expedientes" }).click();
  await expect(panel).toBeVisible();
  const divisor = page.getByRole("separator", { name: "Ajustar ancho de folios" });
  const previo = await ancho();
  await divisor.focus();
  await page.keyboard.press("ArrowLeft");
  await expect.poll(ancho).toBeLessThan(previo - 1);
  const caja = await divisor.boundingBox();
  if (!caja) throw Error("Falta el tirador");
  const actual = await ancho();
  const x = caja.x + caja.width / 2,
    y = caja.y + caja.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 72, y, { steps: 10 });
  await page.mouse.up();
  await expect.poll(ancho).toBeGreaterThan(actual + 15);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Abrir folios" }).click();
  await expect(page.getByRole("dialog", { name: "Folios" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1024, height: 850 });
  await expect(campo).toHaveValue("¿Admite prórroga el contrato?");
  expect(errores).toEqual([]);
  await accesible(page);
});

test("la paleta permite buscar sin acentos y recorrer las órdenes sin mover el borrador", async ({
  page,
}) => {
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("Mi borrador");
  await page.keyboard.press("Control+k");
  const filtro = page.getByRole("textbox", { name: "Buscar una orden" });
  await filtro.fill("como verif");
  const metodo = page.getByRole("button", { name: "Cómo verificamos" });
  await expect(metodo).toBeVisible();
  await filtro.fill("");
  await filtro.press("ArrowDown");
  const lista = page.getByRole("dialog", { name: "Órdenes" });
  await expect(lista.getByRole("button", { name: "Nueva consulta" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(lista.getByRole("button", { name: "Buscar normas" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(campo).toHaveValue("Mi borrador");
});

test("se puede consultar una norma desde la columna de folios sin enviar la pregunta", async ({
  page,
}) => {
  await page.goto("/mesa");
  const panel = page.getByRole("complementary", { name: "Folios" });
  await panel.getByRole("searchbox", { name: "Buscar una norma desde los folios" }).fill("Ley 29/1994");
  await panel.getByRole("button", { name: "Buscar por título" }).click();
  await expect(page.getByRole("link", { name: /^Ley 29.1994, de 24/ })).toBeVisible();
});

for (const width of [1440, 1024, 390]) {
  test("la consulta empieza en el editor y conserva el literal a " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await conCuenta(page);
    await page.goto("/mesa");
    const pregunta = page.getByRole("textbox", { name: "Consulta jurídica" });
    const ejemplo = page.getByRole("button", { name: "Alquiler de vivienda" });
    await expect(pregunta).toBeInViewport();
    await expect(ejemplo).toBeInViewport();
    const caja = await pregunta.boundingBox(),
      fila = await ejemplo.boundingBox();
    expect(caja!.y + caja!.height).toBeLessThan(fila!.y);
    if (width > 900) await expect(page.getByRole("complementary", { name: "Folios" })).toBeVisible();
    await captura(page, "escritorio-" + width);
    await accesible(page);
    await ejemplo.click();
    await pregunta.press("Enter");
    await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(4);
    if (width > 900) {
      const panel = page.getByRole("complementary", { name: "Folios" });
      await expect(panel.locator("mark")).toHaveText(
        "La duración del arrendamiento será libremente pactada por las partes",
      );
      await expect(panel.locator("mark")).toBeInViewport();
      await expect(panel.getByRole("button", { name: "Preparar cita" })).toBeInViewport();
    }
    await captura(page, "cotejo-mesa-" + width);
    await accesible(page);
  });
}

test("se distingue la frase activa aunque las cuatro remitan a F1 y se puede desplegar el literal", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  const botones = page.getByRole("button", { name: /Consultar folio F1/ });
  const panel = page.getByRole("complementary", { name: "Folios" });
  await expect(panel.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ })).toBeInViewport({
    ratio: 1,
    timeout: 2500,
  });
  await expect(botones.first()).toHaveAttribute("aria-current", "true");
  await botones.nth(2).click();
  await expect(botones.first()).not.toHaveAttribute("aria-current", "true");
  await expect(botones.nth(2)).toHaveAttribute("aria-current", "true");
  await botones.nth(2).hover();
  await accesible(page);
  await expect(panel.locator("mark")).toHaveText(
    "o de siete años si el arrendador fuese persona jurídica",
  );
  const centro = page.getByRole("main");
  const cita = centro
    .getByRole("blockquote")
    .filter({ hasText: "o de siete años si el arrendador fuese persona jurídica" });
  await expect(cita).toBeHidden();
  await centro.getByText("Cita literal comprobada", { exact: true }).nth(2).click();
  await expect(cita).toBeVisible();
  await captura(page, "fragmento-elegido");
  await accesible(page);
});
