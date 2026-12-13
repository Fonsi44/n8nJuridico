import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { conCuenta, accesible, captura } from "./utiles";

const visible = process.env.PRUEBA_CONEXIONES === "1";
test("el buzón solo se consulta por identificador con autorización y permiso de lectura separado", async ({
  page,
}) => {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Revisión del mensaje" } })
  ).json();
  const api = "/api/expedientes/" + id + "/correos/importar";
  const mensaje = "<" + randomUUID() + "@ejemplo.test>";
  const datos = {
    titulo: null,
    compartidoEsperado: false,
    accesoEsperado: acceso,
    sinTerceros: true,
    usoAutorizado: true,
    mensaje,
  };
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Importar correo" }).click();
  const modal = page.getByRole("dialog", { name: "Importar correo" });
  const aceptar = modal.getByRole("checkbox");
  const alta = modal.getByRole("button", { name: "Incorporar al expediente" });
  for (const [servicio, nombre] of [
    ["gmail", "Gmail"],
    ["outlook", "Outlook"],
  ]) {
    const radio = modal.getByRole("radio", { name: nombre, exact: true });
    const post = async (d: Record<string, unknown> = {}) =>
      page.request.post(api, { data: { ...datos, servicio, ...d } });
    if (!visible) {
      await expect(radio).toHaveCount(0);
      expect((await post()).status()).toBe(404);
      continue;
    }
    await radio.check();
    await expect(modal).toContainText("todo el buzón");
    await expect(modal.getByRole("link", { name: /Conexiones/ })).toHaveAttribute(
      "href",
      "/integraciones#servicio-" + servicio,
    );
    const campo = modal.getByLabel("Identificador del mensaje");
    await expect(campo).toHaveValue("");
    await campo.fill("una consulta");
    await expect(aceptar).toBeDisabled();
    await campo.fill(mensaje);
    await aceptar.check();
    await expect(alta).toBeEnabled();
    await campo.fill("<otra-referencia@ejemplo.test>");
    await expect(aceptar).not.toBeChecked();
    await expect(alta).toBeDisabled();
    await aceptar.check();
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await accesible(page);
      await captura(page, servicio + "-" + width);
    }
    await alta.click();
    await expect(modal.getByRole("alert")).toContainText("Conexiones");
    await expect(page).toHaveURL(new RegExp("/expedientes/" + id + "$"));
    expect((await post({ sinTerceros: false })).status()).toBe(400);
    expect((await post({ mensaje: "from:uno OR newer:2025" })).status()).toBe(400);
    expect((await post({ idExterno: "uno" })).status()).toBe(400);
    expect((await post({ accesoEsperado: randomUUID() })).status()).toBe(409);
    expect((await post()).status()).toBe(409);
  }
  expect(await (await page.request.get("/api/expedientes/" + id + "/correos")).json()).toEqual([]);
  await page.keyboard.press("Escape");
  await page.goto("/integraciones");
  for (const nombre of ["Gmail", "Correo de Outlook"]) {
    await expect(page.getByRole("heading", { name: nombre, exact: true })).toHaveCount(visible ? 1 : 0);
  }
  await accesible(page);
});
