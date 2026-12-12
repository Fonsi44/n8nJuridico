import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
const activas = process.env.PRUEBA_CONEXIONES === "1";

test("documentos de la nube solo aparecen si están configurados y autorizados", async ({ page }) => {
  await conCuenta(page);
  const alta = await page.request.post("/api/expedientes", {
    data: { nombre: "Documentos de trabajo" },
  });
  const { id, acceso } = await alta.json();
  const ruta = "/expedientes/" + id;
  await page.goto(ruta);
  const abrir = page.getByRole("button", { name: "Importar de la nube" });
  if (!activas) await expect(abrir).toHaveCount(0);
  for (const servicio of ["google-drive", "onedrive"]) {
    const data = {
      ...(servicio === "google-drive"
        ? { archivo: randomUUID() }
        : { disco: randomUUID(), elemento: randomUUID() }),
      titulo: null,
      compartidoEsperado: false,
      accesoEsperado: acceso,
      usoAutorizado: true,
      sinTerceros: true,
    };
    const enviar = (exp: string, d: unknown) =>
      page.request
        .post("/api/expedientes/" + exp + "/importar/" + servicio, { data: d })
        .then((r) => r.status());
    expect(await enviar(id, { ...data, sinTerceros: false })).toBe(activas ? 400 : 404);
    expect(await enviar(randomUUID(), data)).toBe(404);
    expect(await enviar(id, { ...data, accesoEsperado: randomUUID() })).toBe(activas ? 409 : 404);
    expect(await enviar(id, data)).toBe(activas ? 409 : 404);
  }
  if (!activas) return;
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Importar de la nube" });
  const boton = d.getByRole("button", { name: /Elegir en/ });
  await expect(boton).toBeDisabled();
  await d.getByRole("radio", { name: /OneDrive/ }).check();
  await expect(d.getByText(/permiso de lectura/)).toBeVisible();
  await d.getByRole("checkbox", { name: /público o propio/ }).check();
  await expect(boton).toBeEnabled();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "nube-" + width);
  }
  await page.keyboard.press("Escape");
  await abrir.click();
  await expect(boton).toBeDisabled();
});
