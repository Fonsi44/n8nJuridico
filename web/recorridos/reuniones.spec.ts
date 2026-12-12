import { test, expect, type Page } from "@playwright/test";
import { conCuenta, accesible, captura } from "./utiles";

const visible = process.env.PRUEBA_CONEXIONES === "1";
async function crearCita(page: Page) {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Agenda privada" } })
  ).json();
  const ruta = "/api/expedientes/" + id;
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const alta = { accion: "tarea", fecha: "2027-06-05", ...alcance };
  for (const clase of ["tarea", "plazo", "cita"]) {
    const horario = clase === "cita" ? { inicio: "10:30", fin: "11:15" } : undefined;
    expect(
      (
        await page.request.patch(ruta, {
          data: { ...alta, clase, titulo: "Descripción reservada de " + clase, horario },
        })
      ).status(),
    ).toBe(200);
  }
  const { tareas } = await (await page.request.get(ruta)).json();
  const c = tareas.find((v: { clase: string }) => v.clase === "cita");
  await page.goto(ruta.slice(4));
  return { ruta, alcance, c };
}
test("la reunión se prepara sobre una cita pendiente y ningún enlace procede del navegador", async ({
  page,
}) => {
  const { ruta, alcance, c } = await crearCita(page);
  const abrir = page.getByRole("button", { name: "Reunión en línea", exact: true });
  await expect(abrir).toHaveCount(visible ? 1 : 0);
  if (visible) await abrir.click();
  const d = page.getByRole("dialog", { name: "Preparar reunión" });
  for (const [servicio, nombre, proveedor] of [
    ["meet", "Google Meet", "google"],
    ["teams", "Microsoft Teams", "microsoft"],
  ]) {
    const datos = { ...alcance, id: c.id, version: c.version, servicio };
    const propuesta = { ...datos, accion: "revisar", titulo: "Reunión" };
    const post = (rutaFinal: string, data: object) => page.request.post(ruta + rutaFinal, { data });
    expect((await post("/agenda", propuesta)).status()).toBe(visible ? 503 : 404);
    expect((await post("/reunion", datos)).status()).toBe(visible ? 503 : 404);
    expect((await page.request.post("/api/integraciones/" + proveedor + "/" + servicio)).status()).toBe(
      404,
    );
    for (const agregado of [
      { enlace: "https://ejemplo.test" },
      { url: "https://ejemplo.test" },
      { invitados: ["a@ejemplo.test"] },
      { horario: { inicio: "08:30", fin: "09:00" } },
      { recibo: c.id },
    ]) {
      expect((await post("/agenda", { ...propuesta, ...agregado })).status()).toBe(400);
      expect((await post("/reunion", { ...datos, ...agregado })).status()).toBe(400);
    }
    if (!visible) continue;
    await d.getByRole("radio", { name: nombre, exact: true }).check();
    await expect(d).toContainText("5 de junio de 2027");
    await expect(d).toContainText("10:30");
    await expect(d).toContainText("11:15");
    await expect(d).toContainText("Madrid");
    await expect(d).toContainText("sin invitados");
    await expect(d).not.toContainText("Descripción reservada");
    await expect(d.getByLabel("Título de la reunión")).toHaveValue("Reunión");
    await expect(d.getByRole("button", { name: "Revisar con el motor" })).toBeDisabled();
    await expect(d).toContainText("pendiente de conexión");
    await expect(d.getByRole("link")).toHaveCount(0);
    await expect(d.getByRole("button", { name: /Abrir reunión/ })).toHaveCount(0);
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await accesible(page);
      await captura(page, servicio + "-" + width);
    }
  }
  if (!visible) return;
  await page.keyboard.press("Escape");
  const casilla = page.getByRole("checkbox", { name: /Descripción reservada de cita/ });
  await casilla.check();
  await expect(abrir).toHaveCount(0);
  await casilla.uncheck();
  await expect(abrir).toBeVisible();
});
