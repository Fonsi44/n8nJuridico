import { test, expect } from "@playwright/test";
import { conCuenta, accesible, captura } from "./utiles";

test("puedo revisar la fecha y el título de Calendar y Outlook sin que la web pueda autorizar el envío", async ({
  page,
}) => {
  const activas = process.env.PRUEBA_CONEXIONES === "1";
  await conCuenta(page);
  const a = await page.request.post("/api/expedientes", { data: { nombre: "Agenda privada" } });
  const { id, acceso } = await a.json();
  const api = "/api/expedientes/" + id;
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const alta = await page.request.patch(api, {
    data: { accion: "tarea", titulo: "Revisar documentación", fecha: "2028-02-29", ...alcance },
  });
  expect(alta.status()).toBe(200);
  const {
    tareas: [t],
  } = await (await page.request.get(api)).json();
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Calendario", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Preparar recordatorio" });
  for (const [servicio, nombre, proveedor] of [
    ["calendar", "Google Calendar", "google"],
    ["calendario", "Outlook", "microsoft"],
  ]) {
    const elegir = d.getByRole("radio", { name: nombre, exact: true });
    const datos = {
      accion: "revisar",
      id: t.id,
      version: t.version,
      servicio,
      ...alcance,
      titulo: "Revisar tarea",
    };
    const r = await page.request.post(api + "/agenda", { data: datos });
    expect(r.status()).toBe(activas ? 503 : 404);
    expect((await page.request.post("/api/integraciones/" + proveedor + "/" + servicio)).status()).toBe(
      404,
    );
    if (!activas) {
      await expect(elegir).toHaveCount(0);
      continue;
    }
    await elegir.check();
    await expect(d).toContainText("29 de febrero de 2028");
    await expect(d).not.toContainText("Revisar documentación");
    await expect(d.getByRole("button", { name: "Revisar con el motor" })).toBeDisabled();
    await expect(d).toContainText("pendiente de conexión");
    await expect(d.getByRole("button", { name: /Descargar/ })).toHaveCount(0);
    for (const width of [1440, 1024, 520, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await accesible(page);
      await captura(page, servicio + "-" + width);
      const alturas = await d
        .getByRole("radio")
        .evaluateAll((opciones) => opciones.map((e) => Math.round(e.getBoundingClientRect().top)));
      expect(alturas).toHaveLength(3);
      expect(new Set(alturas).size).toBe(width >= 1024 ? 1 : 3);
    }
  }
});
