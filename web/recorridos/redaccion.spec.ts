import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { conCuenta, accesible, captura } from "./utiles";

async function abrirDesdeConsulta(page: Page) {
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Alquiler de vivienda" }).click();
  await page.getByRole("button", { name: "Enviar consulta" }).click();
  await page.getByRole("button", { name: "Guardar en el expediente", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Guardar en el expediente" });
  await d.getByLabel("Nombre del expediente").fill("Revisión del arrendamiento");
  await d.getByRole("button", { name: "Crear y guardar" }).click();
  await page.getByRole("link", { name: "Abrir Revisión del arrendamiento" }).click();
  await page.getByRole("link", { name: "Redactar escrito" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Redactar escrito" })).toBeVisible();
}
for (const width of [1440, 1024, 390]) {
  test(
    "redacto con los literales del expediente y recupero el borrador privado a " + width + " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await abrirDesdeConsulta(page);
      const titulo = page.getByRole("textbox", { name: "Título del escrito" });
      await titulo.fill("Duración inicial del arrendamiento");
      const campo = page.getByRole("textbox", { name: "Antecedentes", exact: true });
      await campo.fill("Se consulta la duración de un arrendamiento de vivienda.");
      const segundo = page.getByRole("textbox", { name: "Análisis", exact: true });
      await segundo.fill("La ley dispone lo siguiente.");
      await page.getByRole("button", { name: "Añadir cita en Análisis", exact: true }).click();
      const panel =
        width < 960
          ? page.getByRole("dialog", { name: "Citas guardadas" })
          : page.getByRole("complementary", { name: "Citas guardadas" });
      await expect(panel).toBeVisible();
      const insertar = panel.getByRole("button", { name: /Insertar cita/ });
      await expect(insertar).toHaveCount(4);
      await accesible(page);
      await captura(page, "citas-" + width);
      await insertar.first().click();
      if (width < 960) await expect(panel).toBeHidden();
      const escrito = page.getByRole("main");
      await expect(escrito.locator("blockquote")).toContainText(
        "La duración del arrendamiento será libremente pactada por las partes",
      );
      await expect(escrito.getByRole("list", { name: "Notas al pie" })).toContainText(
        "BOE-A-2026-20823",
      );
      await page.getByRole("button", { name: "Guardar borrador" }).click();
      await expect(escrito.getByText("Borrador guardado", { exact: true })).toBeVisible();
      await page.reload();
      await expect(titulo).toHaveValue("Duración inicial del arrendamiento");
      await expect
        .poll(() =>
          titulo.evaluate(
            (t) => t.scrollWidth <= t.clientWidth + 1 && t.scrollHeight <= t.clientHeight + 1,
          ),
        )
        .toBe(true);
      await expect(campo).toHaveValue(/arrendamiento de vivienda/);
      await expect(escrito.locator("blockquote")).toHaveCount(1);
      await captura(page, "redaccion-" + width);
      await accesible(page);
      await page.getByRole("combobox", { name: "Plantilla", exact: true }).selectOption("solicitud");
      await expect(page.getByRole("textbox", { name: "Exposición", exact: true })).toHaveValue(
        /arrendamiento/,
      );
      await expect(escrito.locator("blockquote")).toHaveCount(1);
      await escrito.getByRole("button", { name: "Quitar cita 1" }).click();
      await expect(escrito.locator("blockquote")).toHaveCount(0);
      await expect(escrito.getByRole("list", { name: "Notas al pie" })).toHaveCount(0);
    },
  );
}
test("puedo empezar sin una consulta y un segundo editor no puede pisar el borrador", async ({
  page,
}) => {
  await conCuenta(page);
  const nuevo = await page.request.post("/api/expedientes", { data: { nombre: "Plazos" } });
  const base = "/expedientes/" + (await nuevo.json()).id;
  await page.goto(base + "/redaccion");
  const titulo = page.getByRole("textbox", { name: "Título del escrito" });
  await expect(page.getByText(/Guarde una respuesta con citas/).first()).toBeVisible();
  const otro = await page.context().newPage();
  await otro.goto(base + "/redaccion");
  await titulo.fill("Primera versión");
  await page.getByRole("button", { name: "Guardar borrador" }).click();
  await expect(page.getByText("Borrador guardado", { exact: true })).toBeVisible();
  const segundo = otro.getByRole("textbox", { name: "Título del escrito" });
  await segundo.fill("Versión posterior");
  await otro.getByRole("button", { name: "Guardar borrador" }).click();
  await expect(otro.getByRole("main").getByRole("alert")).toContainText("otra pestaña");
  await expect(segundo).toHaveValue("Versión posterior");
  await page.reload();
  await expect(titulo).toHaveValue("Primera versión");
});
test("el borrador sigue privado al compartir y las citas de un expediente ajeno no se guardan", async ({
  page,
  request,
}) => {
  await abrirDesdeConsulta(page);
  const url = new URL(page.url());
  const base = "/api" + url.pathname.replace("/redaccion", "");
  const ruta = base + "/borrador";
  expect((await request.get(ruta)).status()).toBe(401);
  const correo = randomUUID() + "@ejemplo.test";
  await request.post("/api/cuenta", { data: { correo, clave: randomUUID() } });
  expect((await request.get(ruta)).status()).toBe(404);
  const { citas, escrito } = await (await page.request.get(ruta)).json();
  escrito.titulo = "Privado del titular";
  escrito.apartados[1] = [{ texto: "Cita para comprobar", cita: citas[0].id }, { texto: "" }];
  const guardado = await page.request.put(ruta, { data: { escrito, version: null } });
  expect(guardado.status()).toBe(200);
  expect(guardado.headers()["cache-control"]).toContain("no-store");
  await page.request.patch("/api/despacho", { data: { accion: "incorporar", correo } });
  await page.request.patch(base, { data: { accion: "compartir", compartido: true } });
  const otro = await request.get(ruta);
  expect(otro.status()).toBe(200);
  expect((await otro.json()).escrito.titulo).not.toBe(escrito.titulo);
  const nuevo = await request.post("/api/expedientes", { data: { nombre: "Distinto" } });
  const distinta = "/api/expedientes/" + (await nuevo.json()).id + "/borrador";
  expect((await request.put(distinta, { data: { escrito, version: null } })).status()).toBe(400);
  await page.request.patch(base, { data: { accion: "compartir", compartido: false } });
  expect((await request.get(ruta)).status()).toBe(404);
  expect((await request.put(ruta, { data: { escrito, version: null } })).status()).toBe(404);
});

test("puedo descartar una versión propia de forma expresa sin borrar el asunto", async ({ page }) => {
  await conCuenta(page);
  const asunto = await page.request.post("/api/expedientes", { data: { nombre: "Comunicación" } });
  const base = "/expedientes/" + (await asunto.json()).id;
  await page.goto(base + "/redaccion");
  const titulo = page.getByRole("textbox", { name: "Título del escrito" });
  await titulo.fill("Carta privada");
  await page.getByRole("button", { name: "Guardar borrador" }).click();
  const borrar = page.getByRole("button", { name: "Eliminar borrador", exact: true });
  await borrar.click();
  await page.keyboard.press("Escape");
  await expect(titulo).toHaveValue("Carta privada");
  await borrar.click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar eliminación" }).click();
  await expect(titulo).toHaveValue("");
  await page.reload();
  await expect(titulo).toHaveValue("");
  expect((await page.request.get("/api" + base)).status()).toBe(200);
});

test("en móvil se inserta en mitad del párrafo, recupera el foco y no se pierde el texto al quitar la cita", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await abrirDesdeConsulta(page);
  const texto = page.getByRole("textbox", { name: "Análisis", exact: true });
  await texto.fill("Primero. Después.");
  await texto.evaluate((t: HTMLTextAreaElement) => t.setSelectionRange(8, 8));
  await page.getByRole("button", { name: "Añadir cita en Análisis", exact: true }).click();
  await page.getByRole("button", { name: "Insertar cita 2 en Análisis" }).click();
  const resto = page.getByRole("textbox", { name: "Análisis, continuación 1" });
  await expect(resto).toBeFocused();
  await expect(resto).toHaveValue(" Después.");
  await expect(texto).toHaveValue("Primero.");
  await page.getByRole("button", { name: "Quitar cita 1" }).click();
  await expect(texto).toBeFocused();
  await expect(texto).toHaveValue("Primero. Después.");
  await expect(texto.evaluate((t: HTMLTextAreaElement) => t.selectionStart)).resolves.toBe(8);
});
