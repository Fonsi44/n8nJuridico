import sharp from "sharp";
import { test, expect } from "@playwright/test";
import { accesible, captura } from "./utiles";

const vistas = [1440, 1024, 390];

test("primera visita en papel claro incluso con el dispositivo oscuro y modo del sistema opcional", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const selector = page.getByLabel("Tema de la interfaz");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
  await expect(selector).toHaveValue("claro");
  await selector.selectOption("sistema");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.reload();
  await expect(selector).toHaveValue("sistema");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

for (const width of vistas) {
  test(
    "la portada da espacio a las letras y permite cambiar el tema a " + width + " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const recursos: string[] = [];
      page.on("request", (r) => {
        if (r.resourceType() === "font") recursos.push(r.url());
      });
      await page.goto("/");
      await captura(page, "base-" + width);
      const espacio = await page.locator("h1").evaluate((h) => {
        const css = getComputedStyle(h);
        return (parseFloat(css.letterSpacing) || 0) / parseFloat(css.fontSize);
      });
      expect(espacio).toBeGreaterThanOrEqual(-0.02);
      expect(recursos.length).toBeGreaterThan(0);
      expect(recursos.every((url) => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
      await expect(page.getByLabel("Tema de la interfaz")).toBeInViewport();
      await accesible(page);
    },
  );
}

for (const width of vistas) {
  test("cotejo en la primera pantalla a " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
    await page.goto("/");
    const ejemplo = page.getByRole("region", { name: "Ejemplo de cotejo" });
    const seleccion = ejemplo.getByRole("button", { name: /Si el arrendador es persona jurídica/ });
    const regla = ejemplo.getByRole("region", { name: "Regla de vigencia" });
    const fechas = regla.getByRole("button");
    await expect(fechas).toHaveCount(9);
    await expect(seleccion).toBeInViewport({ ratio: 0.9 });
    await expect(seleccion).toContainText("F1");
    if (width === 390) await seleccion.click();
    await expect(ejemplo.locator("mark")).toBeInViewport({ ratio: 0.7 });
    await expect(fechas.first()).toBeInViewport();
    await expect(fechas.last()).toBeInViewport();
    await expect(regla.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await captura(page, "portada-" + width);
    await fechas.last().focus();
    await fechas.last().press("ArrowLeft");
    await expect(fechas.nth(7)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(fechas.first()).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(ejemplo.getByRole("region", { name: "Cambios en la redacción" })).toBeVisible();
    await expect(ejemplo.locator("ins").first()).toBeVisible();
    await captura(page, "cambio-" + width);
    await accesible(page);
  });
}

test("al comparar se retira la conexión con la cita y repetir F1 recupera el pasaje", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  const f1 = page.getByRole("button", { name: /Si el arrendador es persona jurídica/ });
  await expect(f1).toBeInViewport({ ratio: 1 });
  await expect(page.getByText("Cita literal comprobada")).toBeInViewport();
  await page.getByRole("button", { name: /1 de enero de 1995/ }).click();
  await expect(page.getByRole("region", { name: "Cambios en la redacción" })).toBeVisible();
  await expect(page.locator("svg.correspondencia path")).not.toBeVisible();
  await f1.click();
  await expect(page.locator("mark")).toHaveText(
    "o de siete años si el arrendador fuese persona jurídica",
  );
  await expect(page.locator("svg.correspondencia path")).toBeVisible();
});

test("desde la portada se llega a los resultados por título con Intro", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Título de la norma" }).fill("Ley 29/1994");
  await page.getByRole("searchbox").press("Enter");
  await expect(page.getByRole("link", { name: /^Ley 29.1994, de 24/ })).toBeVisible();
});

for (const width of [1440, 390])
  test(
    "fotografía de apertura y prueba completa visibles desde el inicio a " + width + " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 800 });
      await page.goto("/");
      const imagen = page.getByRole("img", { name: /biblioteca/i }).first();
      await expect(imagen).toBeInViewport();
      await imagen.evaluate((n) => (n as HTMLImageElement).decode());
      expect(await imagen.evaluate((n) => (n as HTMLImageElement).naturalWidth)).toBeGreaterThanOrEqual(
        360,
      );
      expect(await imagen.evaluate((n) => new URL((n as HTMLImageElement).currentSrc).origin)).toBe(
        new URL(page.url()).origin,
      );
      await expect(page.locator("mark")).toBeInViewport({ ratio: 1 });
      await expect(
        page.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ }),
      ).toBeInViewport();
      await expect(page.getByRole("link", { name: /Créditos fotográficos/ })).toBeVisible();
      await page.getByRole("button", { name: "Comparar con 1995" }).click();
      await expect(page.getByRole("region", { name: "Cambios en la redacción" })).toBeVisible();
      await expect(
        page.getByRole("region", { name: "Cambios en la redacción" }).locator("ins").first(),
      ).toBeInViewport();
    },
  );

test("la portada sirve sus fotos sin excepciones en la política de seguridad", async ({ page }) => {
  const errores: string[] = [];
  page.on("console", (mensaje) => {
    if (mensaje.type() === "error") errores.push(mensaje.text());
  });
  await page.goto("/");
  await page.getByRole("img", { name: /Congreso/ }).scrollIntoViewIfNeeded();
  await page.getByRole("img", { name: /Congreso/ }).evaluate((n) => (n as HTMLImageElement).decode());
  expect(errores).toEqual([]);
});

test("la captura de página completa mantiene legible F1 y el salto se muestra al usar el teclado", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const saltar = page.getByRole("link", { name: "Saltar al contenido" });
  await page.keyboard.press("Tab");
  await expect(saltar).toBeFocused();
  await expect(saltar).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contenido$/);
  const frase = page.getByRole("button", { name: /Si el arrendador es persona jurídica/ });
  await frase.click();
  await expect(page.getByRole("region", { name: "Ejemplo de cotejo" }).locator("mark")).toBeInViewport();
  await expect(saltar).not.toBeFocused();
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // En la captura completa se pintan también los elementos fijos desplazados por encima del visor.
  // Se compara solo la frase con F1 para que las imágenes de carga diferida no afecten al resultado.
  const zona = await frase.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return {
      left: Math.floor(rect.left + window.scrollX),
      top: Math.floor(rect.top + window.scrollY),
      width: Math.ceil(rect.width),
      height: Math.ceil(rect.height),
    };
  });
  async function tomar() {
    const captura = await page.screenshot({ fullPage: true, animations: "disabled", scale: "css" });
    return sharp(captura).extract(zona).raw().toBuffer();
  }
  const conEnlace = await tomar();
  await saltar.evaluate((el) => el.setAttribute("hidden", ""));
  const sinEnlace = await tomar();
  // El suavizado de la esquina de F1 varía unos pocos niveles entre capturas en Chrome.
  // Se controla la diferencia máxima de cualquier canal para detectar incluso un trazo superpuesto.
  expect(conEnlace.length).toBe(sinEnlace.length);
  const cambio = conEnlace.reduce((maximo, v, i) => Math.max(maximo, Math.abs(v - sinEnlace[i])), 0);
  expect(cambio).toBeLessThan(8);
});

test("la marca y las palabras de la cabecera se leen enteras en tabletas estrechas", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const cabecera = page.getByRole("banner");
  for (const width of [820, 821, 840, 900, 959, 960, 1024]) {
    await page.setViewportSize({ width, height: 820 });
    const partidos = await cabecera.getByRole("link").evaluateAll((enlaces) =>
      enlaces.flatMap((e) => {
        const trozos = Array.from(e.childNodes).filter(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
        );
        return trozos
          .filter((n) => {
            const rango = document.createRange();
            rango.selectNodeContents(n);
            return rango.getClientRects().length > 1;
          })
          .map((n) => n.textContent);
      }),
    );
    expect.soft(partidos, "Cabecera a " + width + " px").toEqual([]);
    await expect(cabecera.getByRole("link", { name: "Abrir la mesa" })).toBeInViewport();
  }
  await page.setViewportSize({ width: 821, height: 820 });
  await cabecera.getByRole("button", { name: "Abrir navegación" }).click();
  const nav = page.getByRole("dialog", { name: "Navegación" });
  await expect(nav.getByRole("link")).toHaveText(["Expedientes", "Normas", "Cómo verificamos"]);
  await page.keyboard.press("Escape");
  await expect(nav).toBeHidden();
});

test("los cuatro temas del cotejo se reparten en filas completas sin cortar etiquetas", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const temas = page.getByRole("group", { name: "Frases de la grabación" }).getByRole("button");
  for (const width of [320, 360, 370, 375, 390, 820, 821, 840, 900, 930, 960, 1024]) {
    await page.setViewportSize({ width, height: 820 });
    const filas = await temas.evaluateAll((lista) =>
      lista.map((n) => ({ y: n.getBoundingClientRect().top, cabe: n.scrollWidth <= n.clientWidth + 1 })),
    );
    const tamaños = [...new Set(filas.map((f) => f.y))].map(
      (y) => filas.filter((f) => f.y === y).length,
    );
    expect.soft(tamaños, "Filas a " + width + " px").toEqual(tamaños.length === 1 ? [4] : [2, 2]);
    expect
      .soft(
        filas.every((f) => f.cabe),
        "Etiquetas a " + width + " px",
      )
      .toBe(true);
  }
});
