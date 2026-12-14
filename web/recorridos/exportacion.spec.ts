import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
import { pdfDePrueba } from "../pruebas/archivos";
import { leerWord, leerPdf } from "../pruebas/exportados";
import { nuevoEscrito } from "../lib/redaccion/escrito";

async function consultas(page: Page) {
  await conCuenta(page);
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("¿Qué duración mínima tiene un contrato de alquiler de vivienda?");
  await campo.press("Enter");
  await expect(page.getByRole("complementary", { name: "Folios" }).locator("mark")).toHaveText(
    "La duración del arrendamiento será libremente pactada por las partes",
  );
  await campo.fill("¿Cómo funciona el desistimiento del arrendatario?");
  await campo.press("Enter");
  await expect(
    page.getByText("La evidencia verificada no basta para respaldar la respuesta."),
  ).toBeVisible();
  const guardar = page.getByRole("button", {
    name: "Guardar en el expediente",
    exact: true,
  });
  await guardar.first().click();
  const dialogo = page.getByRole("dialog", {
    name: "Guardar en el expediente",
  });
  await dialogo.getByLabel("Nombre del expediente").fill("Piso de la plaza");
  await dialogo.getByRole("button", { name: "Crear y guardar" }).click();
  const abrir = page.getByRole("link", { name: "Abrir Piso de la plaza" });
  await expect(abrir).toBeVisible();
  await guardar.last().click();
  await dialogo
    .getByLabel("Expediente", { exact: true })
    .selectOption({ label: "Piso de la plaza" });
  await dialogo.getByRole("button", { name: "Guardar consulta" }).click();
  await expect(abrir).toHaveCount(2);
  await abrir.last().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Piso de la plaza");
}

async function subirAnexo(page: Page) {
  await page.getByRole("button", { name: "Subir documento", exact: true }).click();
  const dialogo = page.getByRole("dialog", { name: "Subir documento" });
  await dialogo.getByLabel("Archivo", { exact: true }).setInputFiles({
    name: "privado.pdf",
    mimeType: "application/pdf",
    buffer: await pdfDePrueba(),
  });
  await dialogo.getByLabel(/Título del documento/).fill("Anexo del alquiler");
  await dialogo.getByRole("checkbox", { name: /público o propio/ }).check();
  await dialogo.getByRole("button", { name: "Guardar documento" }).click();
  await expect(page.getByText("Anexo del alquiler", { exact: true })).toBeVisible();
}

async function descargar(
  page: Page,
  formato: "pdf" | "docx",
  archivo = "escrito",
  paraFirma = false,
) {
  const etiqueta = formato === "pdf" ? "PDF" : "Word";
  const [descarga, respuesta] = await Promise.all([
    page.waitForEvent("download"),
    page.waitForResponse((r) => r.url().endsWith("/exportar")),
    paraFirma
      ? page
          .getByRole("dialog", { name: "Exportar escrito" })
          .getByRole("button", { name: "Confirmar y descargar PDF sin firmar" })
          .press("Enter")
      : page.getByRole("button", { name: "Exportar a " + etiqueta }).click(),
  ]);
  expect(respuesta.status()).toBe(200);
  expect(respuesta.headers()["cache-control"]).toContain("no-store");
  expect(respuesta.headers()["content-type"]).toBe(
    formato === "pdf"
      ? "application/pdf"
      : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  );
  expect(respuesta.headers()["content-disposition"]).toBe(
    'attachment; filename="escrito.' + formato + '"',
  );
  expect(descarga.suggestedFilename()).toBe(
    paraFirma ? "escrito-para-firmar.pdf" : "escrito." + formato,
  );
  const nombre = "test-results/vistas/" + archivo + "." + formato;
  await descarga.saveAs(nombre);
  const bytes = await readFile(nombre);
  expect(bytes.equals(await respuesta.body())).toBe(true);
  return bytes;
}
test("de la pregunta con folios a la abstención, el expediente, su PDF y el escrito en Word y PDF", async ({
  page,
}) => {
  await consultas(page);
  await subirAnexo(page);
  await page.getByRole("link", { name: "Redactar escrito" }).click();
  const titulo = "Duración inicial del arrendamiento";
  await page.getByRole("textbox", { name: "Título del escrito" }).fill(titulo);
  await page
    .getByRole("textbox", { name: "Antecedentes", exact: true })
    .fill("Se consulta la duración de un arrendamiento de vivienda suscrito en diciembre.");
  await page
    .getByRole("textbox", { name: "Análisis", exact: true })
    .fill("La ley dispone lo siguiente.");
  await page.getByRole("button", { name: "Añadir cita en Análisis", exact: true }).click();
  await page
    .getByRole("button", { name: /Insertar cita/ })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Conclusión", exact: true })
    .fill("Se cotejará el pacto con el contrato original antes de firmar.");
  const nota = page.getByRole("list", { name: "Notas al pie" }).getByRole("listitem").first();
  await expect(nota).toContainText("Copia actualizada el ");
  const fechaCopia = /Copia actualizada el [0-9]{1,2} de [a-z]+ de [0-9]{4}\./u;
  await expect(nota).toContainText(fechaCopia);
  await page.getByRole("button", { name: "Exportar", exact: true }).click();
  const dialogo = page.getByRole("dialog", { name: "Exportar escrito" });
  await expect(dialogo).toContainText(titulo);
  await expect(dialogo).toContainText("1 nota al pie");
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, "exportar-" + width);
    await accesible(page);
  }
  const word = await leerWord(await descargar(page, "docx"));
  expect(word.cuerpo).toContain(titulo);
  expect(word.cuerpo).toContain(
    "«La duración del arrendamiento será libremente pactada por las partes»",
  );
  expect(word.cuerpo).toContain("Se cotejará el pacto");
  expect(word.cuerpo).not.toContain("abstención");
  expect(word.notas).toContain("BOE-A-2026-20823");
  expect(word.notas).toMatch(fechaCopia);
  async function comprobarPdf(bytes: Buffer) {
    const pdf = await leerPdf(bytes);
    expect(pdf).toHaveLength(1);
    const texto = pdf
      .flat()
      .map((x) => x.texto)
      .join(" ")
      .replace(/\s+/gu, " ");
    expect(texto).toContain(titulo);
    expect(texto).toContain("La duración del arrendamiento será libremente pactada por las partes");
    expect(texto).toContain("BOE-A-2026-20823");
    expect(texto).toMatch(fechaCopia);
    expect(texto).toContain("Se cotejará el pacto");
    expect(texto).not.toContain("Piso de la plaza");
    expect(texto).not.toContain("Anexo del alquiler");
    expect(texto).not.toContain("privado.pdf");
  }
  await comprobarPdf(await descargar(page, "pdf"));
  const preparar = dialogo.getByRole("button", {
    name: "Preparar para AutoFirma",
  });
  await preparar.press("Enter");
  await expect(dialogo.getByRole("heading", { name: "PDF sin firmar" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialogo.getByRole("region", { name: "Texto y referencias" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialogo.getByRole("button", { name: "Volver" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(preparar).toBeFocused();
  await preparar.press("Enter");
  if (process.env.PRUEBA_CONEXIONES === "1") {
    const destino = (name: string) => dialogo.getByRole("radio", { name });
    const local = destino("Descargar");
    await local.focus();
    await expect(local).toBeFocused();
    await expect(local).toBeChecked();
    for (const [tecla, nombre] of [
      ["ArrowRight", "Google Docs"],
      ["ArrowRight", "Word en OneDrive"],
      ["ArrowLeft", "Google Docs"],
      ["ArrowLeft", "Descargar"],
    ]) {
      await page.keyboard.press(tecla);
      await expect(destino(nombre)).toBeChecked();
      await expect(destino(nombre)).toBeFocused();
      await expect(
        dialogo.getByRole("button", { name: "Confirmar y descargar PDF sin firmar" }),
      ).toHaveCount(0);
    }
    await preparar.press("Enter");
    await expect(dialogo.getByRole("heading", { name: "PDF sin firmar" })).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(dialogo).toBeHidden();
  await page.getByRole("button", { name: "Exportar", exact: true }).press("Enter");
  await preparar.press("Enter");
  await expect(dialogo).toContainText("BOE-A-2026-20823");
  await expect(dialogo).toContainText("fecha de la copia puede cambiar");
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, "firma-" + width);
    await accesible(page);
    expect(
      await dialogo.evaluate((d) =>
        [d, ...d.querySelectorAll(".prueba-copia")].every((e) => e.scrollWidth <= e.clientWidth),
      ),
    ).toBe(true);
  }
  await comprobarPdf(await descargar(page, "pdf", "escrito-para-firmar", true));
  await expect(dialogo.getByRole("status")).toHaveText(
    "Se ha iniciado la descarga del PDF sin firmar.",
  );
  await dialogo.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByText("Cambios sin guardar", { exact: true })).toBeVisible();
});
test("la descarga requiere permiso, texto y citas de consultas que pertenecen al asunto", async ({
  page,
  request,
}) => {
  await conCuenta(page);
  const exp = await page.request.post("/api/expedientes", {
    data: { nombre: "Un asunto privado" },
  });
  const ruta = "/api/expedientes/" + (await exp.json()).id + "/exportar";
  const escrito = nuevoEscrito();
  const data = { escrito, formato: "pdf" };
  expect((await page.request.post(ruta, { data })).status()).toBe(400);
  escrito.apartados[1][0].texto = "El texto de la consulta.";
  expect((await request.post(ruta, { data })).status()).toBe(401);
  await conCuenta({ request }, crypto.randomUUID() + "@ejemplo.test");
  expect((await request.post(ruta, { data })).status()).toBe(404);
  expect(
    (
      await page.request.post(ruta, {
        data,
        headers: { Origin: "https://ajeno.test" },
      })
    ).status(),
  ).toBe(403);
  escrito.apartados[1].unshift({
    texto: "",
    cita: "00000000-0000-4000-8000-000000000000:1:1",
  });
  const ajena = await page.request.post(ruta, { data });
  expect(ajena.status()).toBe(400);
  expect((await ajena.json()).message).toContain("Una cita ya no está en este expediente");
});
test("si hay un carácter que el PDF no imprime el editor permite descargarlo en Word", async ({
  page,
}) => {
  await conCuenta(page);
  const exp = await page.request.post("/api/expedientes", {
    data: { nombre: "Otra consulta" },
  });
  await page.goto("/expedientes/" + (await exp.json()).id + "/redaccion");
  const abrir = page.getByRole("button", { name: "Exportar", exact: true });
  await expect(abrir).toBeDisabled();
  await page
    .getByRole("textbox", { name: "Antecedentes", exact: true })
    .fill("Un carácter en el escrito 表");
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Exportar escrito" });
  await d.getByRole("button", { name: "Exportar a PDF" }).click();
  await expect(d.getByRole("alert")).toContainText("Word");
  const datos = await leerWord(await descargar(page, "docx", "alternativa"));
  expect(datos.cuerpo).toContain("Un carácter en el escrito 表");
  expect(datos.cuerpo).not.toContain("Conclusión");
});

test("la política aclara dónde se prepara la copia del escrito y qué queda guardado", async ({
  page,
}) => {
  await page.goto("/legal/privacidad");
  await expect(page.getByRole("main")).toContainText(
    "La descarga de Word o PDF se prepara en el servidor local",
  );
  await expect(page.getByRole("main")).toContainText("no guarda los cambios del borrador");
});
