import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

const visible = process.env.PRUEBA_CONEXIONES === "1";
test("incorporo una ficha propia, compruebo quién puede verla y puedo retirarla sin invitar al contacto", async ({
  page,
}) => {
  await conCuenta(page);
  const { id } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Revisión de la ficha" } })
  ).json();
  await page.goto("/expedientes/" + id);
  const abrir = page.getByRole("button", { name: "Añadir cliente", exact: true });
  await abrir.click();
  const dialogo = page.getByRole("dialog", { name: "Añadir cliente" });
  await expect(dialogo).toContainText("Solo usted");
  await expect(dialogo).toContainText("no da acceso");
  const alta = dialogo.getByRole("button", { name: "Guardar ficha" });
  await expect(alta).toBeDisabled();
  const rellenar = async () => {
    await dialogo.getByLabel("Nombre visible").fill("Ficha propia de prueba");
    await dialogo.getByLabel("Correo del cliente").fill("propio@ejemplo.test");
    await expect(alta).toBeDisabled();
    await dialogo.getByRole("checkbox", { name: /sin datos de terceros/ }).check();
  };
  await rellenar();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "alta-cliente-" + width);
  }
  await alta.click();
  await expect(dialogo).not.toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("propio@ejemplo.test");
  await abrir.click();
  await rellenar();
  await alta.click();
  await expect(page.getByRole("main")).toContainText("ya figura");
  await page.reload();
  await expect(page.getByRole("main")).not.toContainText("propio@ejemplo.test");
  await page.getByRole("button", { name: "Ver clientes (1)" }).click();
  const lista = page.getByRole("dialog", { name: "Clientes del expediente" });
  await expect(lista).toContainText("Ficha propia de prueba");
  await expect(lista).toContainText("propio@ejemplo.test");
  await expect(lista).toContainText("Manual");
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "fichas-" + width);
  }
  await lista.getByRole("button", { name: /Quitar ficha/ }).click();
  await lista.getByRole("button", { name: "Cancelar" }).click();
  await expect(lista).toContainText("propio@ejemplo.test");
  await lista.getByRole("button", { name: /Quitar ficha/ }).click();
  await lista.getByRole("button", { name: "Confirmar retirada" }).click();
  await expect(lista).not.toBeVisible();
  await expect(page.getByRole("button", { name: /Ver clientes/ })).toHaveCount(0);
  expect(await (await page.request.get("/api/expedientes/" + id + "/clientes")).json()).toEqual([]);
});
test("busco una ficha individual de Google o Outlook solo al decidirlo y sin abrir ninguna libreta de direcciones", async ({
  page,
}) => {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Identificación de cliente" } })
  ).json();
  await page.goto("/expedientes/" + id);
  await page.getByRole("button", { name: "Añadir cliente", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Añadir cliente" });
  const datos = {
    correo: "cuenta@ejemplo.test",
    accesoEsperado: acceso,
    compartidoEsperado: false,
    usoAutorizado: true,
    sinTerceros: true,
  };
  const url = "/api/expedientes/" + id + "/clientes";
  for (const [servicio, nombre] of [
    ["people", "Google"],
    ["contactos", "Outlook"],
  ]) {
    const radio = d.getByRole("radio", { name: nombre, exact: true });
    const post = async (extra: Record<string, unknown> = {}) =>
      page.request.post(url + "/consultar", { data: { ...datos, servicio, ...extra } });
    if (!visible) {
      await expect(radio).toHaveCount(0);
      expect((await post()).status()).toBe(404);
      continue;
    }
    await radio.check();
    await expect(d).toContainText("todos sus contactos");
    const campo = d.getByLabel("Correo del cliente");
    await expect(campo).toHaveValue("");
    await campo.fill(datos.correo);
    const buscar = d.getByRole("button", { name: "Buscar en " + nombre });
    await expect(buscar).toBeDisabled();
    const aceptar = d.getByRole("checkbox");
    await aceptar.check();
    await campo.fill("otro@ejemplo.test");
    await expect(aceptar).not.toBeChecked();
    await aceptar.check();
    await buscar.click();
    await expect(d.getByRole("alert")).toContainText("Conexiones");
    for (const width of [1440, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await accesible(page);
      await captura(page, "buscar-" + servicio + "-" + width);
    }
    expect((await post({ accesoEsperado: randomUUID() })).status()).toBe(409);
    expect((await post({ sinTerceros: false })).status()).toBe(400);
    expect((await post({ correo: "parcial" })).status()).toBe(400);
    expect((await post({ nombre: "Nombre no revisado" })).status()).toBe(400);
    expect((await post()).status()).toBe(409);
  }
  expect(
    (
      await page.request.post(url, {
        data: { ...datos, nombre: "Ficha", servicio: "people", idExterno: randomUUID() },
      })
    ).status(),
  ).toBe(400);
  expect(await (await page.request.get(url)).json()).toEqual([]);
});
test("las fichas siguen los permisos por asunto, incluidos el alta y la retirada", async ({
  page,
  request,
}) => {
  await conCuenta(page);
  const correo = randomUUID() + "@ejemplo.test";
  const miembro = await (
    await request.post("/api/cuenta", { data: { correo, clave: randomUUID() } })
  ).json();
  await page.request.patch("/api/despacho", { data: { accion: "incorporar", correo } });
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Asunto privado" } })
  ).json();
  const api = "/api/expedientes/" + id,
    ruta = api + "/clientes";
  const data = {
    modo: "manual",
    correo: "contacto@ejemplo.test",
    nombre: "Prueba",
    accesoEsperado: acceso,
    compartidoEsperado: false,
    usoAutorizado: true,
    sinTerceros: true,
  };
  expect((await request.post(ruta, { data })).status()).toBe(404);
  expect((await page.request.post(ruta, { data: { ...data, usoAutorizado: false } })).status()).toBe(
    400,
  );
  const alta = await page.request.post(ruta, { data });
  expect(alta.status()).toBe(201);
  expect(alta.headers()["cache-control"]).toContain("no-store");
  const ficha = await alta.json();
  expect((await request.get(ruta)).status()).toBe(404);
  const asignar = (miembros: string[]) =>
    page.request.patch(api, {
      data: { accion: "compartir", compartido: miembros.length > 0, miembros },
    });
  expect((await asignar([miembro.id])).status()).toBe(200);
  expect((await page.request.post(ruta, { data })).status()).toBe(409);
  expect(await (await request.get(ruta)).json()).toHaveLength(1);
  const actual = await (await request.get(api)).json();
  const quitar = {
    data: { cliente: ficha.id, accesoEsperado: actual.acceso, compartidoEsperado: true },
  };
  expect((await request.delete(ruta, quitar)).status()).toBe(403);
  expect((await asignar([])).status()).toBe(200);
  expect((await page.request.delete(ruta, quitar)).status()).toBe(409);
  expect((await request.delete(ruta, quitar)).status()).toBe(404);
  expect((await request.get(ruta)).status()).toBe(404);
  expect(await (await page.request.get(ruta)).json()).toHaveLength(1);
});
