import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

test("puedo anotar un plazo manual, revisarlo y descargar solo lo que he elegido para mi calendario", async ({
  page,
}) => {
  const cuenta = await conCuenta(page);
  const nombre = "Revisión de la escritura";
  const { id } = await (await page.request.post("/api/expedientes", { data: { nombre } })).json();
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Añadir plazo" }).click();
  const alta = page.getByRole("dialog", { name: "Añadir plazo" });
  await expect(alta).toContainText("no calcula");
  await alta.getByLabel("Descripción").fill("Revisar anexo de escritura");
  await alta.getByLabel("Fecha del plazo").fill("2028-02-29");
  await alta.getByRole("button", { name: "Guardar plazo" }).click();
  const casilla = page.getByRole("checkbox", { name: /Revisar anexo de escritura/ });
  await expect(casilla).toBeVisible();
  const editar = page.getByRole("button", { name: "Editar plazo", exact: true });
  await editar.click();
  const cambio = page.getByRole("dialog", { name: "Editar plazo" });
  await cambio.getByLabel("Fecha del plazo").fill("2028-03-01");
  await cambio.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("1 de marzo de 2028", { exact: true })).toBeVisible();
  const calendario = page.getByRole("button", { name: "Calendario", exact: true });
  const ventana = page.getByRole("dialog", { name: "Preparar recordatorio" });
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await calendario.scrollIntoViewIfNeeded();
    await accesible(page);
    await captura(page, "agenda-" + width);
    await calendario.click();
    await expect(ventana.getByLabel("Título del recordatorio")).toHaveValue("Revisar plazo");
    await expect(ventana).toContainText("1 de marzo de 2028");
    await accesible(page);
    await captura(page, "recordatorio-" + width);
    await page.keyboard.press("Escape");
  }
  await calendario.click();
  const [archivo] = await Promise.all([
    page.waitForEvent("download"),
    ventana.getByRole("button", { name: /Descargar .ics/ }).click(),
  ]);
  expect(archivo.suggestedFilename()).toBe("recordatorio.ics");
  const texto = await readFile(await archivo.path(), "utf8");
  expect(texto).toContain("DTSTART;VALUE=DATE:20280301\r\nDTEND;VALUE=DATE:20280302");
  expect(texto).toContain("SUMMARY:Revisar plazo");
  for (const privado of [
    nombre,
    cuenta.correo,
    id,
    "Revisar anexo de escritura",
    "ATTENDEE",
    "ORGANIZER",
    "URL:",
  ])
    expect(texto).not.toContain(privado);
});
test("el cambio de fecha desde otra pestaña exige revisar el último texto antes de descargar o editar", async ({
  page,
}) => {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Notas de trabajo" } })
  ).json();
  const ruta = "/api/expedientes/" + id;
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const crear = await page.request.patch(ruta, {
    data: { accion: "tarea", titulo: "Preparar revisión", fecha: "2027-12-31", ...alcance },
  });
  expect(crear.ok()).toBe(true);
  const {
    tareas: [t],
  } = await (await page.request.get(ruta)).json();
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Editar tarea", exact: true }).click();
  const ventana = page.getByRole("dialog", { name: "Editar tarea" });
  await ventana.getByLabel("Descripción").fill("Mi revisión");
  const datos = {
    accion: "editar_tarea",
    id: t.id,
    version: t.version,
    titulo: "Revisión del equipo",
    fecha: "2028-01-03",
    ...alcance,
  };
  expect((await page.request.patch(ruta, { data: datos })).status()).toBe(200);
  await ventana.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(ventana.getByRole("alert")).toContainText("ha cambiado");
  await expect(ventana.getByLabel("Descripción")).toHaveValue("Mi revisión");
  await expect(ventana.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("checkbox", { name: /Revisión del equipo/ })).toBeVisible();
  const resolver = { accion: "resolver", id: t.id, hecha: true, ...alcance };
  expect((await page.request.patch(ruta, { data: resolver })).status()).toBe(400);
  expect((await page.request.patch(ruta, { data: { ...resolver, version: t.version } })).status()).toBe(
    409,
  );
  expect(
    (
      await page.request.patch(ruta, {
        data: {
          accion: "tarea",
          titulo: "Revisar",
          fecha: "2027-01-19",
          clase: "plazo",
          compartidoEsperado: false,
        },
      })
    ).status(),
  ).toBe(400);
  const peticion = { id: t.id, version: t.version, titulo: "Revisar", ...alcance };
  const descargar = (data: unknown) =>
    page.request.post(ruta + "/recordatorio", { data }).then((r) => r.status());
  expect(await descargar(peticion)).toBe(409);
  expect(await descargar({ ...peticion, accesoEsperado: randomUUID() })).toBe(409);
  expect(await descargar({ ...peticion, id: randomUUID() })).toBe(404);
  expect(await descargar({ ...peticion, titulo: "Revisión\r\nATTENDEE:otra" })).toBe(400);
  expect(await descargar({ ...peticion, aprobado: true })).toBe(400);
});
