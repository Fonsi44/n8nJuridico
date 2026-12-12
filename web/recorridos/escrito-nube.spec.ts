import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { conCuenta, accesible, captura } from "./utiles";

test("Google Docs y Word en OneDrive requieren el último borrador y la aprobación del motor", async ({
  page,
}) => {
  const visible = process.env.PRUEBA_CONEXIONES === "1";
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Notas propias" } })
  ).json();
  await page.goto("/expedientes/" + id + "/redaccion");
  const campo = page.getByRole("textbox", { name: "Análisis", exact: true });
  await campo.fill("Comprobar el plazo de duración del contrato.");
  const abrir = page.getByRole("button", { name: "Exportar", exact: true });
  await abrir.click();
  const ventana = page.getByRole("dialog", { name: "Exportar escrito" });
  const docs = ventana.getByRole("radio", { name: "Google Docs" });
  const word = ventana.getByRole("radio", { name: "Word en OneDrive" });
  const api = "/api/expedientes/" + id + "/escrito";
  const orden = {
    nombre: "Escrito",
    version: randomUUID(),
    accesoEsperado: acceso,
    compartidoEsperado: false,
    accion: "revisar",
    huella_vista: "a".repeat(64),
  };
  for (const servicio of ["docs", "word"]) {
    expect((await page.request.post(api, { data: { ...orden, servicio } })).status()).toBe(
      visible ? 503 : 404,
    );
    const proveedor = servicio === "docs" ? "google" : "microsoft";
    expect((await page.request.post("/api/integraciones/" + proveedor + "/" + servicio)).status()).toBe(
      404,
    );
  }
  await expect(ventana.getByRole("button", { name: /Exportar a Word/ })).toBeEnabled();
  if (!visible) {
    await expect(docs).toHaveCount(0);
    await expect(word).toHaveCount(0);
    return;
  }
  await docs.check();
  await expect(ventana).toContainText("Guarde el borrador");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Guardar borrador" }).click();
  await expect(page.getByText("Borrador guardado", { exact: true })).toBeVisible();
  await abrir.click();
  await docs.check();
  const nombre = ventana.getByLabel("Nombre de la copia");
  await nombre.fill("Informe de consulta");
  await expect(ventana).toContainText("Comprobar el plazo de duración del contrato.");
  await expect(ventana).toContainText("puerta de salida");
  await expect(ventana.getByRole("button", { name: "Revisar con el motor" })).toBeDisabled();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "escrito-docs-" + width);
  }
  await word.check();
  await expect(ventana).toContainText("carpeta de la aplicación");
  await expect(ventana).toContainText("Informe de consulta.docx");
  await nombre.fill("../otro");
  await expect(ventana.getByRole("alert")).toBeVisible();
  await nombre.fill("Alegaciones");
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "escrito-word-" + width);
  }
  await page.keyboard.press("Escape");
  await campo.fill("Versión aún sin guardar");
  await abrir.click();
  await expect(ventana.getByRole("radio", { name: "Descargar" })).toBeChecked();
  await word.check();
  await expect(ventana).toContainText("Guarde el borrador");
  await expect(ventana.getByRole("button", { name: "Revisar con el motor" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  expect(
    (
      await page.request.post(api, { data: { ...orden, servicio: "word", contenido: "cambio" } })
    ).status(),
  ).toBe(400);
  expect(
    (
      await page.request.post(api, { data: { ...orden, servicio: "docs", nombre: "../carpeta" } })
    ).status(),
  ).toBe(400);
});
