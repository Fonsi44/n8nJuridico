import { test, expect } from "@playwright/test";
import { accesible, captura } from "./utiles";

test("los cuatro temas conservan su lugar y cada fragmento se lee en su párrafo original", async ({
  page,
}) => {
  await page.goto("/#ejemplo");
  const opciones = page.getByRole("group", { name: "Frases de la grabación" });
  const temas = opciones.getByRole("button");
  const literales = [
    "La duración del arrendamiento será libremente pactada por las partes",
    "este se prorrogará obligatoriamente por plazos anuales hasta que el arrendamiento alcance una duración mínima de cinco años",
    "o de siete años si el arrendador fuese persona jurídica",
    "salvo que el arrendatario manifieste al arrendador, con treinta días de antelación como mínimo",
  ];
  await expect(temas).toHaveText(["Pacto inicial", "Prórroga", "Persona jurídica", "Preaviso"]);
  const inicial = await temas.evaluateAll((lista) =>
    lista.map((n) => [n.getBoundingClientRect().x, n.getBoundingClientRect().y, n.clientWidth]),
  );
  const pasaje = page.getByRole("blockquote", { name: "Cita del artículo" });
  await expect(pasaje).toContainText("cinco años, o de siete años");
  for (const [i, texto] of literales.entries()) {
    await temas.nth(i).click();
    await expect(temas.nth(i)).toHaveAttribute("aria-pressed", "true");
    await expect(pasaje.locator("mark")).toHaveText(texto);
    expect(
      await temas.evaluateAll((lista) =>
        lista.map((n) => [n.getBoundingClientRect().x, n.getBoundingClientRect().y, n.clientWidth]),
      ),
    ).toEqual(inicial);
    await page.getByRole("button", { name: "Ver párrafo completo" }).click();
    await expect(pasaje).toContainText("1. La duración del arrendamiento");
    await expect(pasaje).toContainText("su voluntad de no renovarlo.");
    await expect(pasaje.locator("mark")).toHaveText(texto);
    await page.getByRole("button", { name: "Ver fragmento" }).click();
  }
  await captura(page, "pasaje");
});

test("en 1995 no se mezcla el texto completo de 2026 ni la norma que lo fijó", async ({ page }) => {
  await page.goto("/#ejemplo");
  const folio = page.getByRole("article", { name: "Folio F1" });
  await folio.getByText(/Leer el artículo completo/).click();
  await expect(folio.getByRole("region", { name: "Texto del artículo" })).toContainText(
    "artículo 9 bis",
  );
  await folio.getByRole("button", { name: "Comparar con 1995" }).click();
  await expect(folio.getByText(/Leer el artículo completo/)).toBeHidden();
  await expect(folio.getByRole("link", { name: "BOE-A-2026-20823" })).toBeHidden();
  await expect(folio.getByRole("button", { name: /1 de enero de 1995/ })).toBeInViewport();
  await folio.getByRole("button", { name: "Leer esta redacción" }).click();
  const lectura = folio.getByRole("region", { name: "Redacción elegida" });
  await expect(lectura).not.toContainText("artículo 9 bis");
  await expect(lectura).toContainText("cinco años");
  await folio.getByRole("button", { name: "Volver a la aplicada" }).click();
  await expect(folio.locator("mark")).toBeInViewport({ ratio: 1 });
  await expect(folio.getByRole("link", { name: "BOE-A-2026-20823" })).toBeVisible();
  await expect(folio.getByRole("region", { name: "Texto del artículo" })).toBeHidden();
});

test("la fecha exacta se puede elegir sin pasar el puntero y distingue cambios de texto idéntico", async ({
  page,
}) => {
  await page.goto("/#ejemplo");
  const fechas = page.getByRole("combobox", { name: "Elegir redacción" });
  await expect(fechas.getByRole("option")).toHaveCount(9);
  await fechas.selectOption({ label: "1 de octubre de 2026" });
  await expect(page.getByText("Las dos redacciones coinciden.")).toBeVisible();
  await fechas.selectOption({ label: "1 de enero de 1995" });
  await expect(
    page.getByRole("region", { name: "Cambios en la redacción" }).locator("ins").first(),
  ).toBeInViewport();
  await accesible(page);
});

test("en móvil se vuelve al F1 que se pulsó en la respuesta completa", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#ejemplo");
  await page.getByText("Ver la respuesta completa").click();
  const inicio = page.getByRole("button", { name: "Cotejar la frase 4" });
  await inicio.click();
  await expect(page.locator("mark")).toContainText("treinta días");
  await page.getByRole("button", { name: "Volver a la frase" }).click();
  await expect(inicio).toBeFocused();
  await expect(inicio).toBeInViewport();
});

test("a 1440 × 900 se ve la regla y F1 abre el pasaje con su contexto", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const aplicada = page.getByRole("button", { name: /8 de octubre de 2026.*aplicada/ });
  await expect.soft(aplicada).toBeInViewport({ ratio: 1, timeout: 1400 });
  await page.getByRole("button", { name: /Si el arrendador es persona jurídica/ }).click();
  await expect(page.getByRole("blockquote", { name: "Cita del artículo" })).toContainText(
    "su voluntad de no renovarlo.",
    { timeout: 1400 },
  );
  await expect(page.locator("mark")).toBeInViewport({ ratio: 1 });
});
