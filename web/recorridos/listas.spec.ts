import { test, expect } from "@playwright/test";
import { conCuenta, accesible, captura } from "./utiles";

const visibles = process.env.PRUEBA_CONEXIONES === "1";
test("la lista de tareas muestra el estado y la fecha que reviso y queda fuera de los plazos", async ({
  page,
}) => {
  await conCuenta(page);
  const a = await page.request.post("/api/expedientes", { data: { nombre: "Agenda privada" } });
  const { id, acceso } = await a.json();
  const api = "/api/expedientes/" + id;
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  for (const clase of ["tarea", "plazo"]) {
    const r = await page.request.patch(api, {
      data: {
        accion: "tarea",
        clase,
        titulo: "Descripción reservada de " + clase,
        fecha: "2028-02-29",
        ...alcance,
      },
    });
    expect(r.status()).toBe(200);
  }
  const { tareas } = await (await page.request.get(api)).json();
  const t = tareas.find((v: { clase: string }) => v.clase === "tarea");
  await page.goto("/expedientes/" + id);
  const abrir = page.getByRole("button", { name: "Lista de tareas", exact: true });
  await expect(abrir).toHaveCount(visibles ? 1 : 0);
  const d = page.getByRole("dialog", { name: "Preparar tarea" });
  if (visibles) await abrir.click();
  for (const [servicio, nombre, proveedor] of [
    ["tasks", "Google Tasks", "google"],
    ["todo", "Microsoft To Do", "microsoft"],
  ]) {
    const datos = {
      accion: "revisar",
      id: t.id,
      version: t.version,
      servicio,
      ...alcance,
      titulo: "Revisar tarea",
    };
    const r = await page.request.post(api + "/agenda", { data: datos });
    expect(r.status()).toBe(visibles ? 503 : 404);
    for (const agregado of [
      { hecha: true },
      { estado: "completada" },
      { fecha: "2028-03-01" },
      { lista: "otra" },
      { titulo: "Revisar\u202E120" },
    ]) {
      expect(
        (await page.request.post(api + "/agenda", { data: { ...datos, ...agregado } })).status(),
      ).toBe(400);
    }
    expect((await page.request.post("/api/integraciones/" + proveedor + "/" + servicio)).status()).toBe(
      404,
    );
    if (!visibles) continue;
    await d.getByRole("radio", { name: nombre, exact: true }).check();
    await expect(d).toContainText("29 de febrero de 2028");
    await expect(d).toContainText("Pendiente");
    await expect(d).toContainText("lista predeterminada");
    await expect(d).not.toContainText("Descripción reservada");
    await expect(d.getByLabel("Título en la lista")).toHaveValue("Revisar tarea");
    await expect(d.getByRole("button", { name: "Revisar con el motor" })).toBeDisabled();
    await expect(d).toContainText("pendiente de conexión");
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await accesible(page);
      await captura(page, servicio + "-" + width);
    }
  }
  if (!visibles) return;
  await page.keyboard.press("Escape");
  const completar = page.getByRole("checkbox", { name: /Descripción reservada de tarea/ });
  await completar.check();
  await expect(completar).toBeEnabled();
  await abrir.click();
  await expect(d).toContainText("Completada");
  await expect(d.getByLabel("Título en la lista")).toHaveValue("Tarea completada");
  await d.getByLabel("Título en la lista").fill("Revisar\u202E120");
  await expect(d.getByRole("alert")).toContainText("Revise el título");
  await expect(d.getByRole("button", { name: "Revisar con el motor" })).toHaveCount(0);
  await d.getByLabel("Título en la lista").fill("Revisar mi escrito");
  await page.keyboard.press("Escape");
  await abrir.click();
  await expect(d.getByLabel("Título en la lista")).toHaveValue("Tarea completada");
});
