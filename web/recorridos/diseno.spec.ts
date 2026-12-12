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
