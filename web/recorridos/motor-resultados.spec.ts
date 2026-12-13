import { test, expect, type Page } from "@playwright/test";
import { accesible, captura } from "./utiles";
import { montar, orden } from "./taller/componentes";
import { clavePrueba } from "../pruebas/ejemplo-motor";

async function abrir(page: Page, nombre: string) {
  await page
    .getByRole("navigation", { name: "Secciones del expediente" })
    .getByRole("button", { name: nombre, exact: true })
    .click();
}
for (const width of [1440, 1024, 390]) {
  test(
    "puedo seguir la cronología y comparar pasajes sin dar por válidos los retirados a " + width + " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await montar(page, "terminado");
      await abrir(page, "Hechos");
      const hechos = page.getByRole("list", { name: "Cronología" });
      await expect(hechos.getByRole("listitem")).toHaveCount(2);
      await expect(hechos.getByRole("listitem").first()).toContainText(
        "Firma del contrato de alquiler.",
      );
      await expect(hechos.getByRole("listitem").last()).toContainText("Fecha incierta");
      await expect(hechos.getByRole("listitem").last()).toContainText("renta de 900 euros al mes");
      await expect(hechos.getByRole("listitem").last()).toContainText("Página 2");
      await expect(hechos).not.toContainText("primer día");
      await expect(page.getByRole("region", { name: "Hechos retirados" })).toContainText(
        "El pasaje no fija día de pago.",
      );
      await accesible(page);
      await captura(page, "motor-hechos-" + width);
      await page.getByLabel("Tipo de hecho").selectOption("cuantia");
      await expect(hechos.getByRole("listitem")).toHaveCount(1);
      await abrir(page, "Contradicciones");
      const par = page.getByRole("region", { name: "Dos importes de renta mensual" });
      const textos = par.locator("blockquote");
      await expect(textos).toHaveText(["renta de 800 euros al mes", "renta de 900 euros al mes"]);
      await expect(par).toContainText("Página 1");
      await expect(par).toContainText("Página 2");
      const izq = await textos.first().boundingBox(),
        der = await textos.last().boundingBox();
      if (width > 600) expect(izq!.x + izq!.width).toBeLessThan(der!.x);
      else expect(izq!.y + izq!.height).toBeLessThan(der!.y);
      await accesible(page);
      await captura(page, "motor-contradicciones-" + width);
    },
  );
  test(
    "las cuestiones y el dictamen conservan la fecha, la fuente y el motivo de retirada a " +
      width +
      " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await montar(page, "terminado");
      await abrir(page, "Cuestiones");
      const abstenida = page.getByRole("region", { name: "¿Qué régimen corresponde a la prórroga?" });
      await expect(abstenida).toContainText("Hay varias fechas posibles para la prórroga.");
      await expect(abstenida.getByRole("button")).toHaveCount(0);
      await expect(abstenida.locator('input[type="date"]')).toHaveCount(0);
      const propuesta = page.getByRole("region", { name: "¿Cuándo se entregó la vivienda?" });
      await expect(propuesta.locator("blockquote")).toHaveText("14 de marzo de 2024");
      const campo = propuesta.getByLabel("Fecha jurídica");
      await expect(campo).toHaveValue("2024-03-14");
      await accesible(page);
      await captura(page, "motor-cuestiones-" + width);
      await campo.fill("2024-03-16");
      expect(await orden(page)).toBeUndefined();
      await propuesta.getByRole("button", { name: "Confirmar fecha" }).click();
      expect(await orden(page)).toMatchObject({
        accion: "confirmar_fecha",
        cuestion_id: clavePrueba(41),
        fecha_juridica: "2024-03-16",
        fundamento: { pagina: 1, cita: "14 de marzo de 2024" },
      });
      await expect(propuesta).toContainText("Fecha propuesta");
      await abrir(page, "Dictamen");
      const contenido = page.getByRole("main");
      await expect(contenido).toContainText("Contenido generado por IA");
      const aviso = page.getByText(
        "La IA puede equivocarse: coteje siempre las fuentes antes de usarlo",
        { exact: true },
      );
      await expect(aviso).toBeVisible();
      await expect(contenido).toContainText("Debe examinarse la duración pactada desde la entrega.");
      await expect(contenido).toContainText("Premisa 1");
      await expect(contenido).toContainText("entrega las llaves de la vivienda");
      await expect(contenido).toContainText(clavePrueba(2) + "/1/1");
      await expect(contenido).toContainText("Artículo 9");
      await expect(contenido).toContainText("6 de marzo de 2019");
      await expect(contenido).toContainText("BOE-A-2019-3108");
      await expect(contenido).toContainText("Fuente: Agencia Estatal Boletín Oficial del Estado");
      await expect(contenido).toContainText("Copia actualizada el 13 de noviembre de 2026");
      await expect(contenido).toContainText("14 de marzo de 2024");
      await expect(contenido).toContainText("modelo de prueba");
      await expect(contenido).toContainText("revisión de prueba 2");
      await expect(contenido).toContainText("Premisa 3");
      await expect(contenido).toContainText("El anexo y el contrato indican rentas distintas.");
      await expect(contenido).toContainText("Conclusión retirada");
      await expect(contenido).toContainText("La premisa 3 ha fallado.");
      await accesible(page);
      await captura(page, "motor-dictamen-" + width);
      await page.getByText("El anexo y el contrato indican rentas distintas.").scrollIntoViewIfNeeded();
      await expect(aviso).toBeInViewport();
      await page.getByLabel("Versión del dictamen").selectOption("1");
      await expect(contenido).toContainText("Versión anterior");
      await expect(contenido).toContainText("La duración requiere examinar el contrato.");
      await expect(contenido).not.toContainText("Debe examinarse la duración pactada desde la entrega.");
      await expect(aviso).toBeVisible();
    },
  );
}
test("un cambio de OCR deja los datos de análisis fuera de la vista hasta que se revalide el conjunto", async ({
  page,
}) => {
  await montar(page, "cambio");
  for (const seccion of ["Hechos", "Contradicciones", "Cuestiones", "Dictamen"]) {
    await abrir(page, seccion);
    await expect(page.getByRole("main")).toContainText("Revise y apruebe el conjunto");
    await expect(page.getByRole("main").locator("blockquote")).toHaveCount(0);
    await expect(page.getByRole("main")).not.toContainText(
      "Debe examinarse la duración pactada desde la entrega.",
    );
  }
});

test("la ley citada abre su redacción en la copia, sin filtrar una fecha del expediente en la URL", async ({
  page,
}) => {
  await montar(page, "terminado");
  await abrir(page, "Dictamen");
  const ruta = await page
    .getByRole("link", { name: /Artículo 9 · Ley de Arrendamientos/ })
    .getAttribute("href");
  expect(ruta).toBe(
    "/normas/BOE-A-1994-26003?bloque=a9&redaccion=2019-03-06&fijada=BOE-A-2019-3108#articulo",
  );
  await page.goto(ruta!);
  const articulo = page.locator("#articulo");
  await expect(articulo).toContainText("Redacción enlazada");
  await expect(articulo.getByRole("button", { name: "6 de marzo de 2019, referencia" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(articulo.locator(".literal")).toContainText(
    "La duración del arrendamiento será libremente pactada por las partes.",
  );
  const url = new URL(page.url());
  await page.context().grantPermissions([], { origin: url.origin });
  await articulo.getByRole("button", { name: "Copiar enlace al artículo" }).click();
  await expect(articulo.getByRole("textbox", { name: "Enlace al artículo" })).toHaveValue(
    url.origin + ruta,
  );
  await accesible(page);
  await page.goto(ruta!.replace("2019-03-06", "1995-01-01"));
  await expect(page.getByText(/No se puede identificar la redacción enlazada/)).toBeVisible();
  await expect(page.locator("#articulo .literal")).toHaveCount(0);
});
test("el contexto del pasaje procede de la revisión actual y no se adjunta a una conclusión histórica", async ({
  page,
}) => {
  await montar(page, "terminado");
  await abrir(page, "Dictamen");
  await page.locator("#premisa-1").getByRole("button", { name: "Leer pasaje" }).click();
  const d = page.getByRole("dialog");
  await expect(d).toContainText("La parte arrendataria declara una renta de 800 euros al mes");
  await expect(d).toContainText(clavePrueba(2) + "/1/1");
  await expect(d.locator("mark")).toHaveText("entrega las llaves de la vivienda");
  await accesible(page);
  await page.keyboard.press("Escape");
  await page.getByLabel("Versión del dictamen").selectOption("1");
  await expect(page.locator("#premisa-1").getByRole("button", { name: "Leer pasaje" })).toHaveCount(0);
});
