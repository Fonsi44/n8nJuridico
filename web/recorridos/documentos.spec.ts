import { randomUUID } from "node:crypto";
import { test, expect, type APIRequestContext } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
import { imagenDePrueba, pdfDePrueba, wordDePrueba } from "../pruebas/archivos";

const cabeceras = {
  "Content-Type": "application/octet-stream",
  "X-Compartido-Esperado": "0",
  "X-Uso-Autorizado": "1",
};
async function crear(sesion: APIRequestContext) {
  const alta = await sesion.post("/api/expedientes", { data: { nombre: "Revisión del alquiler" } });
  expect(alta.status()).toBe(201);
  return "/expedientes/" + (await alta.json()).id;
}
test("subo un PDF con título propio y descargo el mismo original sin divulgar su nombre", async ({
  page,
}) => {
  await conCuenta(page);
  const expediente = await crear(page.request);
  const nombre = "apellido-confidencial.pdf";
  const pdf = await pdfDePrueba();
  await page.goto(expediente);
  await page.getByRole("button", { name: "Subir documento", exact: true }).click();
  const dialogo = page.getByRole("dialog", { name: "Subir documento" });
  await dialogo
    .getByLabel("Archivo", { exact: true })
    .setInputFiles({ name: nombre, mimeType: "application/pdf", buffer: pdf });
  await dialogo.getByLabel(/Título del documento/).fill("Anexo del alquiler");
  const enviar = dialogo.getByRole("button", { name: "Guardar documento" });
  await expect(enviar).toBeDisabled();
  await dialogo.getByRole("checkbox", { name: /público o propio/ }).check();
  await accesible(page);
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, "subida-" + width);
  }
  const promesa = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith("/documentos"));
  await enviar.click();
  const subida = await promesa;
  // Chromium transmite File en flujo. Se contrasta el cuerpo completo al descargarlo de nuevo.
  expect(await subida.headerValue("content-type")).toBe("application/octet-stream");
  expect(await subida.headerValue("content-length")).toBe(String(pdf.length));
  expect(JSON.stringify(subida.headers()) + subida.url()).not.toContain(nombre);
  await expect(dialogo).not.toBeVisible();
  const titulo = page.getByText("Anexo del alquiler", { exact: true });
  await expect(titulo).toBeVisible();
  await page.reload();
  await expect(titulo).toBeVisible();
  expect(await page.content()).not.toContain(nombre);
  const descarga = page.getByRole("link", { name: /Descargar Anexo del alquiler/ });
  const ruta = await descarga.getAttribute("href");
  const respuesta = await page.request.get(ruta!);
  expect(respuesta.headers()["cache-control"]).toContain("no-store");
  expect(respuesta.headers()["content-disposition"]).toMatch(/^attachment; filename="[a-f\d-]+\.pdf"$/);
  expect((await respuesta.body()).equals(pdf)).toBe(true);
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, "documentos-" + width);
    await accesible(page);
  }
});
test("el acceso al contenido depende del expediente, también tras retirar un miembro", async ({
  page,
  request,
}) => {
  await conCuenta(page);
  const exp = "/api" + (await crear(page.request));
  const ruta = exp + "/documentos";
  expect((await request.get(ruta)).status()).toBe(401);
  const correo = randomUUID() + "@ejemplo.test";
  const alta = await request.post("/api/cuenta", { data: { correo, clave: randomUUID() } });
  const miembro = await alta.json();
  await page.request.patch("/api/despacho", { data: { accion: "incorporar", correo } });
  const archivo = await wordDePrueba();
  const enviar = { data: archivo, headers: cabeceras };
  expect((await request.post(ruta, enviar)).status()).toBe(404);
  const altaDocumento = await page.request.post(ruta, enviar);
  expect(altaDocumento.status()).toBe(201);
  const ficha = await altaDocumento.json();
  expect(ficha.titulo).toBeNull();
  const lectura = ruta + "/" + ficha.id;
  expect((await request.get(lectura)).status()).toBe(404);
  const ajeno = "/api" + (await crear(page.request)) + "/documentos/" + ficha.id;
  expect((await page.request.get(ajeno)).status()).toBe(404);
  await page.request.patch(exp, { data: { accion: "compartir", compartido: true } });
  expect((await page.request.post(ruta, enviar)).status()).toBe(409);
  expect((await request.get(lectura)).status()).toBe(200);
  expect((await request.get(ruta)).status()).toBe(200);
  await page.request.patch("/api/despacho", { data: { accion: "retirar", miembro: miembro.id } });
  expect((await request.get(lectura)).status()).toBe(404);
  expect((await request.get(ruta)).status()).toBe(404);
});
test("solo admite formatos reconocibles y una copia por expediente, con un tope de tamaño", async ({
  page,
}) => {
  await conCuenta(page);
  const ruta = "/api" + (await crear(page.request)) + "/documentos";
  const subir = (data: Buffer, headers = cabeceras) => page.request.post(ruta, { data, headers });
  const png = await imagenDePrueba();
  expect((await subir(png, { ...cabeceras, "X-Uso-Autorizado": "0" })).status()).toBe(400);
  for (const binario of [
    Buffer.from("sin formato"),
    Buffer.from("%PDF-1.6\n%%EOF"),
    Buffer.from("PK\u0003\u0004x"),
    await pdfDePrueba({ userPassword: randomUUID() }),
    await pdfDePrueba({}, true),
  ]) {
    expect((await subir(binario)).status()).toBe(415);
  }
  expect((await subir(Buffer.alloc(1024 * 1024 + 1))).status()).toBe(413);
  for (const datos of [png, await imagenDePrueba("jpeg"), await wordDePrueba(), await pdfDePrueba()]) {
    const respuestas = await Promise.all([subir(datos), subir(datos)]);
    expect(respuestas.map((r) => r.status()).sort()).toEqual([200, 201]);
  }
  const documentos = await page.request.get(ruta);
  const json = await documentos.json();
  expect(json).toHaveLength(4);
  expect(JSON.stringify(json)).not.toMatch(/sha256|clave|almacen/i);
  await page.goto(ruta.slice(4, -11));
  await expect(page.getByText(/^Documento [a-f0-9]{8}$/)).toHaveCount(4);
});
