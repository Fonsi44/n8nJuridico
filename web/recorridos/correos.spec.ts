import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { mensajePropio } from "../pruebas/mensaje";
import { pdfDePrueba } from "../pruebas/archivos";
import { conCuenta, accesible, captura } from "./utiles";

test("incorporo un mensaje elegido con su PDF y solo veo el texto al abrirlo en el expediente", async ({
  page,
}) => {
  await conCuenta(page);
  const { id } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Comunicaciones propias" } })
  ).json();
  const ruta = "/expedientes/" + id;
  await page.goto(ruta);
  const abrir = page.getByRole("button", { name: "Importar correo", exact: true });
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Importar correo" });
  const confirmar = d.getByRole("button", { name: "Incorporar al expediente" });
  await expect(confirmar).toBeDisabled();
  const archivo = mensajePropio([await pdfDePrueba()], true);
  const selector = d.getByLabel("Archivo de correo");
  await selector.setInputFiles({
    name: "secreto-local.eml",
    mimeType: "message/rfc822",
    buffer: archivo,
  });
  await expect(d).not.toContainText("secreto-local");
  await d.getByLabel("Título del correo").fill("Anexo de prueba");
  await expect(confirmar).toBeDisabled();
  await d.getByRole("checkbox", { name: /sin datos de terceros/ }).check();
  await expect(confirmar).toBeEnabled();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "correo-" + width);
  }
  await confirmar.click();
  await expect(d).not.toBeVisible();
  await expect(page.getByRole("link", { name: /Abrir PDF/ })).toHaveCount(1);
  await expect(page.getByRole("main")).not.toContainText("archivo@ejemplo.test");
  await expect(page.getByRole("main")).not.toContainText("Revisión del anexo");
  const leer = page.getByRole("button", { name: /Abrir correo · Anexo de prueba/ });
  await leer.click();
  const vista = page.getByRole("dialog", { name: "Anexo de prueba" });
  await expect(vista).toContainText("Revisión del anexo");
  await expect(vista).toContainText("Revisar el anexo de prueba.");
  await expect(vista).toContainText("archivo@ejemplo.test");
  await expect(vista).not.toContainText("nombre-original-privado");
  await expect(vista.locator("img,iframe,script,object,video,audio")).toHaveCount(0);
  await expect(vista.getByRole("link", { name: /PDF/ })).toHaveCount(1);
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "mensaje-" + width);
  }
  await page.keyboard.press("Escape");
  await abrir.click();
  await expect(confirmar).toBeDisabled();
  await selector.setInputFiles({ name: "copia.eml", mimeType: "message/rfc822", buffer: archivo });
  await d.getByRole("checkbox", { name: /sin datos de terceros/ }).check();
  await confirmar.click();
  await expect(page.getByText(/El correo ya estaba/)).toBeVisible();
  await expect(leer).toHaveCount(1);
  await expect(page.getByRole("link", { name: /Abrir PDF/ })).toHaveCount(1);
});
test("la incorporación exige autorización actual y un lote íntegro de adjuntos sin aceptar el origen del navegador", async ({
  page,
}) => {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Archivo de correo" } })
  ).json();
  const api = "/api/expedientes/" + id;
  const cabeceras = {
    "Content-Type": "message/rfc822",
    "X-Uso-Autorizado": "1",
    "X-Sin-Terceros": "1",
    "X-Compartido-Esperado": "0",
    "X-Version-Acceso": acceso,
  };
  const alta = (data: Buffer, cambios: Record<string, string> = {}) =>
    page.request.post(api + "/correos", { data, headers: { ...cabeceras, ...cambios } });
  const pdf = await pdfDePrueba();
  const bueno = mensajePropio([pdf]);
  expect((await alta(bueno, { "X-Uso-Autorizado": "0" })).status()).toBe(400);
  expect((await alta(bueno, { "X-Sin-Terceros": "0" })).status()).toBe(400);
  expect((await alta(bueno, { "X-Version-Acceso": randomUUID() })).status()).toBe(409);
  expect((await alta(bueno, { "Content-Type": "application/json" })).status()).toBe(400);
  expect((await alta(Buffer.alloc(1024 * 1024 + 1))).status()).toBe(413);
  expect((await alta(mensajePropio([pdf, Buffer.from("no es un PDF")]))).status()).toBe(415);
  expect(await (await page.request.get(api + "/documentos")).json()).toEqual([]);
  expect(await (await page.request.get(api + "/correos")).json()).toEqual([]);
  const r = await alta(bueno, { "X-Proveedor": "google", "X-Servicio": "gmail" });
  expect(r.status()).toBe(201);
  const correo = await r.json();
  expect(correo.origenes).toEqual(["local"]);
  const lectura = await page.request.get(api + "/correos/" + correo.id);
  expect(lectura.headers()["cache-control"]).toContain("no-store");
  expect(await lectura.text()).not.toContain("nombre-original-privado");
  await page.request.delete("/api/sesion");
  expect((await page.request.get(api + "/correos/" + correo.id)).status()).toBe(401);
});

test("la asignación al expediente rige el correo y el adjunto también después de retirarla", async ({
  page,
  request,
}) => {
  await conCuenta(page);
  const correo = randomUUID() + "@ejemplo.test";
  const miembro = await (
    await request.post("/api/cuenta", { data: { correo, clave: randomUUID() } })
  ).json();
  expect(
    (await page.request.patch("/api/despacho", { data: { accion: "incorporar", correo } })).ok(),
  ).toBe(true);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Correspondencia propia" } })
  ).json();
  const api = "/api/expedientes/" + id;
  const mensajes = api + "/correos";
  const enviar = {
    data: mensajePropio([await pdfDePrueba()]),
    headers: {
      "Content-Type": "message/rfc822",
      "X-Uso-Autorizado": "1",
      "X-Sin-Terceros": "1",
      "X-Compartido-Esperado": "0",
      "X-Version-Acceso": acceso,
    },
  };
  expect((await request.post(mensajes, enviar)).status()).toBe(404);
  const alta = await page.request.post(mensajes, enviar);
  expect(alta.status()).toBe(201);
  const idCorreo = (await alta.json()).id;
  const lectura = mensajes + "/" + idCorreo;
  const { adjuntos } = await (await page.request.get(lectura)).json();
  const comprobar = async (estado: number) => {
    for (const ruta of [
      mensajes,
      lectura,
      api + "/documentos/" + adjuntos[0].id,
      api + "/cotejo/correo/" + idCorreo,
      api + "/cotejo/documento/" + adjuntos[0].id,
    ])
      expect((await request.get(ruta)).status()).toBe(estado);
  };
  await comprobar(404);
  const asignar = (miembros: string[]) =>
    page.request.patch(api, {
      data: { accion: "compartir", compartido: miembros.length > 0, miembros },
    });
  expect((await asignar([miembro.id])).status()).toBe(200);
  await comprobar(200);
  expect((await request.post(mensajes, enviar)).status()).toBe(409);
  expect((await asignar([])).status()).toBe(200);
  await comprobar(404);
  expect((await request.post(mensajes, enviar)).status()).toBe(404);
});
