import { randomUUID } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { accesible, captura } from "./utiles";

async function invitarYAceptar(titular: APIRequestContext, otra: APIRequestContext, correo: string) {
  const invitacion = await titular.patch("/api/despacho", {
    data: { accion: "incorporar", correo },
  });
  expect(invitacion.status()).toBe(200);
  const { message: codigo } = await invitacion.json();
  const aceptada = await otra.post("/api/cuenta/invitaciones", { data: { codigo } });
  expect(aceptada.status()).toBe(200);
}

async function registrar(otra: APIRequestContext, alias: string) {
  const correo = alias + "." + randomUUID().slice(0, 8) + "@ejemplo.test";
  const alta = await otra.post("/api/cuenta", { data: { correo, clave: randomUUID() } });
  expect(alta.status()).toBe(201);
  const miembro = await alta.json();
  return { correo, id: miembro.id as string };
}

async function incorporar(titular: APIRequestContext, otra: APIRequestContext, alias: string) {
  const miembro = await registrar(otra, alias);
  await invitarYAceptar(titular, otra, miembro.correo);
  return miembro;
}

async function asunto(titular: APIRequestContext) {
  await registrar(titular, "titular");
  const r = await titular.post("/api/expedientes", { data: { nombre: "Comprobación de plazos" } });
  expect(r.status()).toBe(201);
  return "/api/expedientes/" + (await r.json()).id;
}

test("una incorporación posterior al despacho no da acceso a un asunto ya compartido", async ({
  request,
  playwright,
  baseURL,
}) => {
  const titular = await playwright.request.newContext({ baseURL });
  try {
    const ruta = await asunto(titular);
    const permisos = { accion: "compartir", compartido: true };
    const compartido = await titular.patch(ruta, { data: permisos });
    expect(compartido.status()).toBe(200);
    const marta = await incorporar(titular, request, "marta");
    expect((await request.get(ruta)).status()).toBe(404);
    expect((await request.get(ruta + "/documentos")).status()).toBe(404);
    expect(await (await request.get("/api/expedientes")).json()).toEqual([]);

    const asignar = await titular.patch(ruta, {
      data: { ...permisos, miembros: [marta.id], accesoEsperado: (await compartido.json()).acceso },
    });
    expect(asignar.status()).toBe(200);
    expect((await request.get(ruta)).status()).toBe(200);
    const baja = await titular.patch("/api/despacho", { data: { accion: "retirar", miembro: marta.id } });
    expect(baja.status()).toBe(200);
    await invitarYAceptar(titular, request, marta.correo);
    expect((await request.get(ruta)).status()).toBe(404);
  } finally {
    await titular.dispose();
  }
});

test("el titular puede elegir los miembros del asunto y retirar la asignación sin sacarlos del despacho", async ({
  page,
  request,
  browser,
}) => {
  const ruta = await asunto(page.request);
  const primera = await incorporar(page.request, request, "elena");
  const otro = await browser.newContext();
  try {
    const segunda = await incorporar(page.request, otro.request, "joaquin");
    await page.goto(ruta.slice(4));
    await page.getByRole("button", { name: "Compartir", exact: true }).click();
    const dialogo = page.getByRole("dialog", { name: "Compartir", exact: true });
    const pendiente = dialogo.getByRole("checkbox", { name: segunda.correo });
    await pendiente.check();
    await dialogo.getByRole("button", { name: "Cerrar" }).click();
    await page.getByRole("button", { name: "Compartir", exact: true }).click();
    await expect(pendiente).not.toBeChecked();
    await dialogo.getByRole("checkbox", { name: primera.correo }).check();
    await expect(dialogo.getByRole("checkbox", { name: segunda.correo })).not.toBeChecked();
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await captura(page, "asignar-" + width);
      await accesible(page);
    }
    await dialogo.getByRole("button", { name: "Compartir con el despacho" }).click();
    const gestion = page.getByRole("button", { name: "Gestionar acceso" });
    await expect(gestion).toBeVisible();
    expect((await request.get(ruta)).status()).toBe(200);
    expect((await otro.request.get(ruta)).status()).toBe(404);
    const anterior = await (await page.request.get(ruta)).json();
    await gestion.click();
    const cambio = page.getByRole("dialog", { name: "Gestionar acceso" });
    await cambio.getByRole("checkbox", { name: primera.correo }).uncheck();
    await cambio.getByRole("checkbox", { name: segunda.correo }).check();
    await cambio.getByRole("button", { name: "Actualizar acceso" }).click();
    await expect(cambio).toBeHidden();
    expect((await request.get(ruta)).status()).toBe(404);
    expect((await otro.request.get(ruta)).status()).toBe(200);
    const nota = {
      accion: "anotar",
      texto: "Nota pendiente",
      compartidoEsperado: true,
      accesoEsperado: anterior.acceso,
    };
    expect((await page.request.patch(ruta, { data: nota })).status()).toBe(409);
    expect(
      (
        await page.request.patch("/api/despacho", { data: { accion: "retirar", miembro: segunda.id } })
      ).status(),
    ).toBe(200);
    await invitarYAceptar(page.request, otro.request, segunda.correo);
    expect((await otro.request.get(ruta)).status()).toBe(404);
  } finally {
    await otro.close();
  }
});

test("al cambiar los miembros se conserva la cita y se vuelve a confirmar quién podrá verla aunque se edite", async ({
  page,
  request,
}) => {
  const ruta = await asunto(page.request);
  const invitado = await incorporar(page.request, request, "maria");
  const dato = { accion: "compartir", compartido: true };
  const alta = await page.request.patch(ruta, { data: { ...dato, miembros: [] } });
  expect(alta.status()).toBe(200);
  const { acceso } = await alta.json();
  await page.goto(ruta.slice(4));
  await page.getByRole("button", { name: "Añadir cita", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Añadir cita" });
  const texto = d.getByLabel("Descripción");
  await texto.fill("Nota de trabajo");
  await d.getByLabel("Fecha de la cita").fill("2028-05-01");
  await d.getByLabel("Hora de inicio").fill("10:00");
  await d.getByLabel("Hora de fin").fill("10:30");
  const cambiar = await page.request.patch(ruta, {
    data: { ...dato, miembros: [invitado.id], accesoEsperado: acceso },
  });
  expect(cambiar.status()).toBe(200);
  const guardar = d.getByRole("button", { name: "Guardar cita" });
  await guardar.click();
  await expect(d.getByRole("alert")).toContainText("No se ha guardado");
  await texto.fill("Cita revisada");
  await expect(d.getByRole("alert")).toContainText(invitado.correo);
  await expect(guardar).toBeDisabled();
  expect((await (await request.get(ruta)).json()).tareas).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(d).not.toBeVisible();
  await page.getByRole("button", { name: "Añadir cita", exact: true }).click();
  await expect(texto).toHaveValue("Cita revisada");
  await expect(guardar).toBeDisabled();
  await expect(d.getByRole("alert")).toContainText(invitado.correo);
  await d.getByRole("checkbox", { name: /He revisado/ }).check();
  await accesible(page);
  await guardar.click();
  await expect(d).not.toBeVisible();
  expect((await (await request.get(ruta)).json()).tareas).toMatchObject([
    { titulo: "Cita revisada", horario: { inicio: "10:00", fin: "10:30" } },
  ]);
});
