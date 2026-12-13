import { test, expect } from "@playwright/test";
import { captura, accesible, conCuenta } from "./utiles";
import { montar, orden } from "./taller/componentes";
import { clavePrueba, ejemploMotor } from "../pruebas/ejemplo-motor";

test("la aplicación sin motor no ofrece el análisis ni publica los ejemplos de prueba", async ({
  page,
}) => {
  await conCuenta(page);
  const nuevo = await page.request.post("/api/expedientes", { data: { nombre: "Revisión inicial" } });
  const ruta = "/expedientes/" + (await nuevo.json()).id;
  await page.goto(ruta);
  await expect(page.getByRole("link", { name: /Revisión de datos|Motor de expedientes/ })).toHaveCount(
    0,
  );
  await expect(page.getByText("Sr. Robles")).toHaveCount(0);
  const respuesta = await page.request.get(ruta + "/motor");
  expect(respuesta.status()).toBe(404);
  for (const respuesta of [
    await page.request.get("/api" + ruta + "/motor"),
    await page.request.patch("/api" + ruta + "/motor", { data: {} }),
  ]) {
    expect(respuesta.status()).toBe(404);
    expect(respuesta.headers()["cache-control"]).toContain("no-store");
    expect(await respuesta.json()).toEqual({
      message: "El análisis del expediente no está disponible.",
    });
  }
});
for (const width of [1440, 1024, 390]) {
  test("puedo revisar el avance y las menciones de la página a " + width + " px", async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await montar(page, "progreso");
    await page.getByRole("button", { name: "Progreso", exact: true }).click();
    await expect(page.getByText("3 de 8 páginas")).toBeVisible();
    await expect(page.getByText("En cuarentena", { exact: true })).toBeVisible();
    await expect(page.getByText("No se pudo completar la lectura.")).toBeVisible();
    await accesible(page);
    await captura(page, "motor-progreso-" + width);
    await montar(page);
    await page.getByRole("button", { name: "Revisión", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Revisión de datos personales" })).toBeVisible();
    const pagina = page.getByRole("region", { name: "Texto de la página" });
    await expect(pagina.locator("mark")).toHaveCount(2);
    await expect(pagina.locator("mark").last()).toHaveText("Sr. Robles");
    await expect(page.getByRole("button", { name: "Aprobar", exact: true })).toBeDisabled();
    await accesible(page);
    await captura(page, "motor-revision-" + width);
    await page.getByRole("button", { name: "Página siguiente" }).click();
    await expect(pagina).toContainText("renta de 900 euros");
    await expect(pagina.locator("mark")).toHaveCount(0);
    await page.getByRole("button", { name: "Identidades", exact: true }).click();
    await accesible(page);
    await captura(page, "motor-identidades-" + width);
    await page.getByRole("button", { name: "Combinaciones", exact: true }).click();
    await accesible(page);
    await captura(page, "motor-combinaciones-" + width);
  });
}
test("puedo añadir una selección, corregirla o quitar una mención con la referencia a la revisión", async ({
  page,
}) => {
  await montar(page);
  await page.getByRole("button", { name: "Revisión", exact: true }).click();
  const texto = page.getByRole("region", { name: "Texto de la página" });
  await texto.evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = walker.nextNode())) {
      const j = t.textContent?.indexOf("enseres") ?? -1;
      if (j < 0) continue;
      const r = new Range();
      r.setStart(t, j);
      r.setEnd(t, j + 7);
      document.getSelection()!.removeAllRanges();
      document.getSelection()!.addRange(r);
      break;
    }
  });
  await page.getByRole("button", { name: "Añadir mención" }).click();
  const editor = page.getByRole("dialog");
  await editor.getByLabel("Tipo de mención").selectOption("otro");
  await editor.getByRole("button", { name: "Guardar mención" }).click();
  const inicio = ejemploMotor().revision!.paginas[0].texto.indexOf("enseres");
  expect(await orden(page)).toEqual({
    accion: "anadir_mencion",
    tipo: "otro",
    inicio,
    fin: inicio + 7,
    pagina: 1,
    documento_id: clavePrueba(2),
  });
  await page.getByRole("button", { name: "Corregir Liria" }).click();
  await editor.getByLabel("Tipo de mención").selectOption("entidad");
  await editor.getByRole("button", { name: "Guardar mención" }).click();
  expect(await orden(page)).toMatchObject({
    accion: "corregir_mencion",
    tipo: "entidad",
    mencion_id: clavePrueba(11),
  });
  await page.getByRole("button", { name: "Quitar Liria" }).click();
  await editor.getByRole("button", { name: "Quitar mención" }).click();
  expect(await orden(page)).toEqual({ accion: "quitar_mencion", mencion_id: clavePrueba(11) });
  await page.getByRole("button", { name: "Marcar página revisada" }).click();
  expect(await orden(page)).toMatchObject({ accion: "revisar_pagina", pagina: 1 });
});
test("la identidad ambigua sigue separada, se decide la fusión y se puede generalizar un grupo", async ({
  page,
}) => {
  await montar(page);
  await page.getByRole("button", { name: "Revisión", exact: true }).click();
  await page.getByRole("button", { name: "Identidades", exact: true }).click();
  await expect(page.getByText("Sin fusionar", { exact: true })).toBeVisible();
  const opciones = page.getByLabel("Identidad confirmada").getByRole("option");
  await expect(opciones).toHaveText(["Elija una identidad", "[PERSONA_1]"]);
  await accesible(page);
  expect(await orden(page)).toBeUndefined();
  await page.getByRole("button", { name: "Mantener separada" }).click();
  expect(await orden(page)).toEqual({
    accion: "asignar_identidad",
    mencion_id: clavePrueba(12),
    identidad_id: null,
  });
  await page.getByRole("button", { name: "Revisar fusión" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar fusión" }).click();
  expect(await orden(page)).toEqual({
    accion: "resolver_fusion",
    fusion_id: clavePrueba(20),
    confirmar: true,
  });
  await page.getByRole("button", { name: "Combinaciones", exact: true }).click();
  await expect(page.getByText("800 euros", { exact: false }).first()).toBeVisible();

  await page.getByRole("button", { name: "Generalizar" }).click();
  expect(await orden(page)).toEqual({
    accion: "tratar_grupo",
    grupo_id: clavePrueba(21),
    generalizar: true,
  });
  await accesible(page);
});
test("tras un cambio de OCR se avisa de la anulación y aprobar requiere confirmar el conjunto", async ({
  page,
}) => {
  await montar(page, "cambio");
  await page.getByRole("button", { name: "Revisión", exact: true }).click();
  await expect(page.getByText(/aprobación anterior ya no es válida/i)).toBeVisible();
  await page.getByRole("button", { name: "Aprobar", exact: true }).click();
  const d = page.getByRole("dialog");
  await expect(d).toContainText(/nuevo OCR/);
  await expect(d).toContainText(/documento nuevo/);
  await expect(d).toContainText(/corrección/);
  expect(await orden(page)).toBeUndefined();
  await d.getByRole("checkbox").check();
  await d.getByRole("button", { name: "Confirmar aprobación" }).click();
  expect(await orden(page)).toMatchObject({
    accion: "aprobar",
    revalidar_conjunto: true,
    huellas: { ocr: "a".repeat(64) },
  });
  await expect(page.getByText("Aprobación vigente", { exact: true })).toHaveCount(0);
});
