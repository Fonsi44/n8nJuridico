import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

test("guardo una cita con hora de Madrid, la corrijo y descargo un recordatorio privado", async ({
  page,
}) => {
  const cuenta = await conCuenta(page);
  const nombre = "Revisión de documentos";
  const { id } = await (await page.request.post("/api/expedientes", { data: { nombre } })).json();
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Añadir cita", exact: true }).click();
  const alta = page.getByRole("dialog", { name: "Añadir cita" });
  await expect(alta).toContainText("Madrid");
  await alta.getByLabel("Descripción").fill("Revisar el borrador privado");
  await alta.getByLabel("Fecha de la cita").fill("2027-03-28");
  const inicio = alta.getByLabel("Hora de inicio");
  const fin = alta.getByLabel("Hora de fin");
  const guardar = alta.getByRole("button", { name: "Guardar cita" });
  await inicio.fill("02:30");
  await fin.fill("03:30");
  await guardar.click();
  await expect(alta.getByRole("alert")).toContainText("cambio de hora");
  await inicio.fill("10:30");
  await fin.fill("10:00");
  await guardar.click();
  await expect(alta.getByRole("alert")).toContainText("posterior");
  await fin.fill("11:15");
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "cita-alta-" + width);
  }
  await guardar.click();
  const cita = page.getByRole("checkbox", { name: /Revisar el borrador privado/ });
  await expect(cita).toBeVisible();
  await expect(cita).toHaveAccessibleName(/10:30.*11:15.*Madrid/);
  await expect(page.getByRole("button", { name: "Lista de tareas" })).toHaveCount(0);
  await page.getByRole("button", { name: "Editar cita", exact: true }).click();
  const cambio = page.getByRole("dialog", { name: "Editar cita" });
  await expect(cambio.getByLabel("Hora de inicio")).toHaveValue("10:30");
  await cambio.getByLabel("Hora de inicio").fill("10:45");
  await cambio.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(cita).toHaveAccessibleName(/10:45.*11:15/);
  const calendario = page.getByRole("button", { name: "Calendario", exact: true });
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await calendario.scrollIntoViewIfNeeded();
    await accesible(page);
    await captura(page, "cita-guardada-" + width);
  }
  await calendario.click();
  const d = page.getByRole("dialog", { name: "Preparar recordatorio" });
  await expect(d).toContainText("10:45");
  await expect(d).not.toContainText("Todo el día");
  await expect(d.getByRole("radio")).toHaveCount(0);
  await expect(d.getByLabel("Título del recordatorio")).toHaveValue("Cita");
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "cita-ics-" + width);
  }
  const [archivo] = await Promise.all([
    page.waitForEvent("download"),
    d.getByRole("button", { name: /Descargar .ics/ }).click(),
  ]);
  const texto = await readFile(await archivo.path(), "utf8");
  expect(texto).toContain("DTSTART:20270328T084500Z\r\nDTEND:20270328T091500Z");
  expect(texto).toContain("SUMMARY:Cita");
  expect(texto).toContain("SEQUENCE:1");
  for (const privado of [
    nombre,
    cuenta.correo,
    id,
    "Revisar el borrador",
    "ATTENDEE",
    "ORGANIZER",
    "URL:",
    "VALUE=DATE:",
  ])
    expect(texto).not.toContain(privado);
});
test("la API comprueba el horario de una cita y no admite horarios al editar tareas", async ({
  page,
}) => {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Agenda privada" } })
  ).json();
  const ruta = "/api/expedientes/" + id;
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const alta = {
    accion: "tarea",
    clase: "cita",
    titulo: "Revisar datos",
    fecha: "2027-10-31",
    ...alcance,
  };
  const aplicar = (data: object) => page.request.patch(ruta, { data });
  const horario = { inicio: "09:00", fin: "10:00" };
  for (const extra of [
    {},
    { horario: { inicio: "02:30", fin: "11:00" } },
    { horario: { inicio: "13:00", fin: "12:00" } },
    { horario: { inicio: "10:10" } },
    { horario: { ...horario, zona: "UTC" } },
    { horario, clase: "plazo" },
  ])
    expect((await aplicar({ ...alta, ...extra })).status()).toBe(400);
  expect((await aplicar({ ...alta, horario })).status()).toBe(200);
  expect((await aplicar({ ...alta, clase: "tarea" })).status()).toBe(200);
  const { tareas } = await (await page.request.get(ruta)).json();
  expect(tareas).toHaveLength(2);
  for (const t of tareas) {
    const cambiar = {
      accion: "editar_tarea",
      id: t.id,
      version: t.version,
      titulo: "Edición",
      fecha: "2027-11-02",
      ...alcance,
    };
    expect((await aplicar({ ...cambiar, ...(t.clase === "cita" ? {} : { horario }) })).status()).toBe(
      400,
    );
  }
});
