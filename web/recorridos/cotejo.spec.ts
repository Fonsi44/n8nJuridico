import { createHash } from "node:crypto";
import { test, expect, type Page } from "@playwright/test";
import { pdfDePrueba } from "../pruebas/archivos";
import { mensajePropio } from "../pruebas/mensaje";
import { conCuenta, accesible, captura } from "./utiles";

async function incorporar(page: Page) {
  await conCuenta(page);
  const { id, acceso } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Revisión de originales" } })
  ).json();
  const api = "/api/expedientes/" + id;
  const pdf = await pdfDePrueba();
  const mensaje = mensajePropio([pdf]);
  const alta = await page.request.post(api + "/correos", {
    data: mensaje,
    headers: {
      "Content-Type": "message/rfc822",
      "X-Uso-Autorizado": "1",
      "X-Sin-Terceros": "1",
      "X-Compartido-Esperado": "0",
      "X-Version-Acceso": acceso,
      "X-Correo-Titulo": "Informe de entrega",
    },
  });
  expect(alta.status()).toBe(201);
  const correo = (await alta.json()).id;
  const documento = (await (await page.request.get(api + "/documentos")).json())[0].id;
  await page.goto("/expedientes/" + id);
  return { api, correo, documento, mensaje, pdf };
}
const huella = (datos: Buffer) => createHash("sha256").update(datos).digest("hex");

async function revisar(page: Page, nombre: string) {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, nombre + "-" + width);
    await accesible(page);
    const dialogo = page.getByRole("dialog");
    expect(await dialogo.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
  }
}

test("cotejo un adjunto con dos copias del mismo tamaño sin transmitirlas ni mostrar el nombre", async ({
  page,
}) => {
  const { pdf } = await incorporar(page);
  expect(await page.content()).not.toContain(huella(pdf));
  const boton = page.getByRole("button", { name: /Cotejar documento/ });
  await expect(boton).toBeVisible();
  await boton.click();
  const dialogo = page.getByRole("dialog", { name: "Cotejar original" });
  await expect(dialogo).toContainText("Adjunto 1");
  await expect(dialogo).toContainText("Informe de entrega");
  await expect(dialogo).not.toContainText("Subida local");
  await dialogo.getByText("Huella SHA-256").click();
  await expect(dialogo.getByText(huella(pdf))).toBeVisible();
  const cambio = Buffer.from(pdf);
  cambio[10] ^= 1;
  const peticiones: string[] = [];
  page.on("request", (r) => peticiones.push(r.method()));
  const copia = dialogo.getByLabel("Copia para comparar");
  const elegir = (buffer: Buffer) =>
    copia.setInputFiles({ name: "nombre-solo-en-mi-equipo.pdf", mimeType: "application/pdf", buffer });
  await elegir(pdf);
  await expect(dialogo.getByRole("status")).toContainText("La copia coincide");
  expect(await page.content()).not.toContain("nombre-solo-en-mi-equipo");
  await elegir(cambio);
  await expect(dialogo.getByRole("status")).toContainText("huellas distintas");
  await expect(dialogo).not.toContainText("La copia coincide");
  await elegir(Buffer.from("copia incompleta"));
  await expect(dialogo.getByRole("status")).toContainText("tamaño distinto");
  expect(peticiones).toEqual([]);
  await elegir(cambio);
  await expect(dialogo.getByRole("status")).toContainText("huellas distintas");
  await revisar(page, "cotejo-diferencia");
  await page.keyboard.press("Escape");
  await expect(boton).toBeFocused();
  await boton.click();
  await expect(dialogo).toContainText("Adjunto 1");
  await expect(dialogo).not.toContainText("huellas distintas");
  await expect(dialogo.getByText(huella(pdf))).not.toBeVisible();
});

test("compruebo el mensaje .eml completo con sus adjuntos y se vuelve a pedir acceso al abrir", async ({
  page,
}) => {
  const { mensaje, api, correo, documento } = await incorporar(page);
  const ruta = api + "/cotejo/correo/" + correo;
  const r = await page.request.get(ruta);
  expect(r.status()).toBe(200);
  expect(r.headers()["cache-control"]).toContain("no-store");
  const datos = await r.json();
  expect(datos).toMatchObject({ sha256: huella(mensaje), adjuntos: 1, tamano: mensaje.length });
  expect(JSON.stringify(datos)).not.toMatch(
    /ejemplo.test|nombre-original|Revisión del anexo|clave|id_externo/i,
  );
  expect((await page.request.get(api + "/cotejo/documento/" + correo)).status()).toBe(404);
  expect((await page.request.get(api + "/cotejo/correo/" + documento)).status()).toBe(404);
  const boton = page.getByRole("button", { name: /Cotejar correo/ });
  await boton.click();
  const d = page.getByRole("dialog", { name: "Cotejar original" });
  await expect(d).toContainText("Archivo .eml");
  await expect(d).toContainText("1 adjunto");
  await d.getByLabel("Copia para comparar").setInputFiles({
    name: "copia-privada.eml",
    mimeType: "message/rfc822",
    buffer: mensaje,
  });
  await expect(d.getByRole("status")).toContainText("La copia coincide");
  await revisar(page, "cotejo-correo");
  await page.keyboard.press("Escape");
  await page.request.delete("/api/sesion");
  expect((await page.request.get(ruta)).status()).toBe(401);
  await boton.click();
  await expect(d.getByRole("alert")).toBeVisible();
  await expect(d).not.toContainText(huella(mensaje));
  await expect(d.getByRole("button", { name: /Elegir/ })).toHaveCount(0);
});
