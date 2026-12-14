import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accesible, captura, conCuenta, invitarYAceptar } from "./utiles";

test("puedo abrir un expediente privado, anotar, fechar una tarea y marcarla como hecha", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Nuevo expediente", exact: true }).click();
  const creacion = page.getByRole("dialog", { name: "Nuevo expediente" });
  await creacion.getByLabel("Nombre del expediente").fill("Arrendamiento · Calle Real");
  await creacion.getByRole("button", { name: "Crear expediente" }).click();
  const centro = page.getByRole("main");
  await expect(centro.getByRole("heading", { level: 1 })).toHaveText("Arrendamiento · Calle Real");
  await expect(centro.getByText("Privado", { exact: true })).toBeVisible();
  await centro.getByRole("button", { name: "Añadir nota", exact: true }).click();
  const nota = page.getByRole("dialog", { name: "Añadir nota" });
  await nota.getByLabel("Texto de la nota").fill("Comprobar el anexo del contrato.");
  await nota.getByRole("button", { name: "Guardar nota" }).click();
  await expect(centro.getByText("Comprobar el anexo del contrato.")).toBeVisible();
  await centro.getByRole("button", { name: "Añadir tarea", exact: true }).click();
  const tarea = page.getByRole("dialog", { name: "Añadir tarea" });
  await tarea.getByLabel("Descripción").fill("Revisar el plazo");
  await tarea.getByLabel("Fecha de la tarea").fill("2027-01-19");
  await tarea.getByRole("button", { name: "Guardar tarea" }).click();
  const casilla = centro.getByRole("checkbox", { name: /Revisar el plazo/ });
  await casilla.check();
  await expect(casilla).toBeEnabled();
  await expect(casilla).toBeChecked();
  await page.reload();
  await expect(casilla).toBeChecked();
  await expect(centro.getByText("19 de enero de 2027")).toBeVisible();
  await expect(centro.getByText("Comprobar el anexo del contrato.")).toBeVisible();
  await captura(page, "expediente");
  await accesible(page);
  await centro.getByText("Actividad del expediente", { exact: true }).click();
  await expect(centro.getByText(/Completó la tarea/)).toBeVisible();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await captura(page, "asunto-" + width);
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await captura(page, "expediente-movil");
  await accesible(page);
});

// Este caso muestra un código de un solo uso, incluso si falla a mitad del canje.
const pruebaInvitacion = test.extend({
  trace: "off",
  video: "off",
  screenshot: async ({}, usar) => {
    const anterior = process.env.PLAYWRIGHT_NO_COPY_PROMPT;
    process.env.PLAYWRIGHT_NO_COPY_PROMPT = "1";
    try {
      await usar("off");
    } finally {
      if (anterior === undefined) delete process.env.PLAYWRIGHT_NO_COPY_PROMPT;
      else process.env.PLAYWRIGHT_NO_COPY_PROMPT = anterior;
    }
  },
});

pruebaInvitacion(
  "el titular puede incorporar una cuenta al despacho y retirarla",
  async ({ page, browser, baseURL }) => {
    await conCuenta(page);
    const correo = randomUUID() + "@ejemplo.test";
    const contexto = await browser.newContext({ baseURL });
    try {
      const otra = await contexto.newPage();
      await conCuenta(otra, correo);
      for (const sesion of [page, otra]) {
        await sesion.goto("/mesa");
        await sesion.getByRole("link", { name: "Mi despacho", exact: true }).click();
        await sesion.getByLabel("Nombre del despacho").waitFor();
      }
      const centro = page.getByRole("main");
      const miembros = centro.locator(".miembros-despacho");
      const colaboracion = otra
        .locator(".colaboraciones-despacho")
        .getByText("Estudio del Prado", { exact: true });
      await centro.getByLabel("Nombre del despacho").fill("Estudio del Prado");
      await centro.getByRole("button", { name: "Guardar nombre" }).click();
      await expect(
        centro.getByRole("heading", { name: "Estudio del Prado", exact: true }),
      ).toBeVisible();
      await centro.getByLabel("Correo del miembro").fill(correo);
      await centro.getByRole("button", { name: "Crear invitación" }).click();
      const dialogo = page.getByRole("dialog", { name: "Invitación creada" });
      const compartir = dialogo.getByLabel("Código para compartir");
      await compartir.waitFor();
      const codigo = await compartir.inputValue();
      expect(/^[A-Za-z0-9_-]{43}$/.test(codigo)).toBe(true);
      await dialogo.getByRole("button", { name: "Cerrar" }).click();
      await dialogo.waitFor({ state: "detached" });
      await page.reload();
      await expect(miembros).toBeVisible();
      await expect(miembros.getByText(correo, { exact: true })).toHaveCount(0);

      const formulario = otra.getByRole("form", { name: "Aceptar invitación" });
      await expect(formulario).toBeVisible();
      const campo = formulario.getByLabel("Código de invitación");
      async function aceptar() {
        try {
          await campo.fill(codigo);
          await formulario.getByRole("button", { name: "Aceptar invitación" }).click();
        } catch {
          throw Error("No se pudo completar el formulario de invitación.");
        }
      }
      await aceptar();
      await expect(colaboracion).toBeVisible();
      await aceptar();
      await expect(formulario.getByRole("alert")).toHaveText("La invitación no es válida o ha caducado.");
      expect((await campo.inputValue()).length === 0).toBe(true);

      await page.reload();
      await expect(miembros.getByText(correo, { exact: true })).toBeVisible();
      await expect(miembros.getByText("Miembro", { exact: true })).toBeVisible();
      await captura(page, "despacho");
      await accesible(page);
      await centro.getByRole("button", { name: "Retirar a " + correo }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Retirar acceso" }).click();
      await expect(centro.getByText(correo, { exact: true })).toHaveCount(0);
      await expect(centro.getByText(/Retiró el acceso/)).toBeVisible();
      await expect(miembros.getByText(correo, { exact: true })).toHaveCount(0);
      await otra.reload();
      await expect(otra.getByLabel("Código de invitación")).toBeVisible();
      await expect(colaboracion).toHaveCount(0);
    } finally {
      await contexto.close();
    }
  },
);

test("se comprueba el permiso al compartir, al retirar el acceso y al guardar anotaciones", async ({
  page,
  request,
}) => {
  await conCuenta(page);
  const correo = randomUUID() + "@ejemplo.test";
  const miembro = await conCuenta({ request }, correo);
  const crear = await page.request.post("/api/expedientes", { data: { nombre: "Plazos procesales" } });
  expect(crear.status()).toBe(201);
  const ruta = "/api/expedientes/" + (await crear.json()).id;
  expect((await request.get(ruta)).status()).toBe(404);
  const equipo = "/api/despacho";
  await invitarYAceptar(page.request, request, correo);
  expect((await request.get(ruta)).status()).toBe(404);
  const permiso = await page.request.patch(ruta, { data: { accion: "compartir", compartido: true } });
  expect(permiso.status()).toBe(200);
  expect((await request.get(ruta)).status()).toBe(200);
  const datos = { accion: "anotar", texto: "Falta el documento de la vista.", compartidoEsperado: true };
  expect((await request.patch(ruta, { data: datos })).status()).toBe(200);
  expect(
    (await request.patch(ruta, { data: { accion: "compartir", compartido: false } })).status(),
  ).toBe(403);
  const retirar = await page.request.patch(equipo, { data: { accion: "retirar", miembro: miembro.id } });
  expect(retirar.status()).toBe(200);
  expect((await request.get(ruta)).status()).toBe(404);
  expect((await request.patch(ruta, { data: datos })).status()).toBe(404);
  const lectura = await page.request.get(ruta);
  expect(await lectura.text()).toContain(datos.texto);
  expect(lectura.headers()["cache-control"]).toContain("no-store");
});

test("puedo guardar la respuesta y la abstención sin publicar el resto de la conversación", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill("¿Qué duración mínima tiene un contrato de alquiler de vivienda?");
  await campo.press("Enter");
  const guardar = page.getByRole("button", { name: "Guardar en el expediente", exact: true });
  await guardar.first().click();
  const dialogo = page.getByRole("dialog", { name: "Guardar en el expediente" });
  await dialogo.getByLabel("Nombre del expediente").fill("Piso de la plaza");
  await dialogo.getByRole("button", { name: "Crear y guardar" }).click();
  await expect(page.getByRole("link", { name: "Abrir Piso de la plaza" })).toBeVisible();
  await campo.fill("¿Cómo funciona el desistimiento del arrendatario?");
  await campo.press("Enter");
  await guardar.last().click();
  await dialogo.getByLabel("Expediente", { exact: true }).selectOption({ label: "Piso de la plaza" });
  await dialogo.getByRole("button", { name: "Guardar consulta" }).click();
  await page.getByRole("link", { name: "Abrir Piso de la plaza" }).last().click();
  const centro = page.getByRole("main");
  await expect(centro.getByRole("heading", { level: 1 })).toHaveText("Piso de la plaza");
  await expect(
    centro.getByText("La evidencia verificada no basta para respaldar la respuesta."),
  ).toBeVisible();
  await centro
    .getByRole("button", { name: /Consultar folio F1/ })
    .first()
    .click();
  await expect(page.getByRole("complementary", { name: "Folios" }).locator("mark")).toHaveText(
    "La duración del arrendamiento será libremente pactada por las partes",
  );
  await captura(page, "expediente-folios");
  await accesible(page);
  const salidas: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/chat")) salidas.push(r.url());
  });
  await centro.getByRole("button", { name: "Reformular" }).click();
  await expect(page.getByRole("textbox", { name: "Consulta jurídica" })).toHaveValue(
    "¿Cómo funciona el desistimiento del arrendatario?",
  );
  expect(page.url()).not.toContain("desistimiento");
  expect(salidas).toEqual([]);
});

test("compartir la carpeta requiere una acción del titular y se puede volver a privado", async ({
  page,
}) => {
  await conCuenta(page);
  const respuesta = await page.request.post("/api/expedientes", {
    data: { nombre: "Revisar el contrato" },
  });
  expect(respuesta.status()).toBe(201);
  await page.goto("/expedientes/" + (await respuesta.json()).id);
  await page.getByRole("button", { name: "Compartir", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Compartir con el despacho" }).click();
  const volver = page.getByRole("button", { name: "Hacer privado" });
  await expect(volver).toBeVisible();
  await volver.click();
  await page.getByRole("dialog").getByRole("button", { name: "Dejar privado" }).click();
  await expect(page.getByRole("main").getByText("Privado", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("main").getByText("Privado", { exact: true })).toBeVisible();
});

for (const clase of ["nota", "tarea", "consulta"]) {
  test("si cambia el acceso no se comparte sin confirmar la " + clase, async ({ page }) => {
    await conCuenta(page);
    const nombre = "Alquiler de vivienda";
    const alta = await page.request.post("/api/expedientes", { data: { nombre } });
    expect(alta.status()).toBe(201);
    const { id } = await alta.json();
    const ruta = "/api/expedientes/" + id;
    const dialogo = page.getByRole("dialog");
    if (clase === "consulta") {
      await page.goto("/mesa");
      const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
      await campo.fill("¿Qué duración mínima tiene un contrato de alquiler de vivienda?");
      await campo.press("Enter");
      await page.getByRole("button", { name: "Guardar en el expediente", exact: true }).click();
      await dialogo.getByLabel("Expediente", { exact: true }).selectOption(id);
    } else {
      await page.goto("/expedientes/" + id);
      await page.getByRole("button", { name: "Añadir " + clase, exact: true }).click();
      if (clase === "nota") await dialogo.getByLabel("Texto de la nota").fill("Revisar la renta.");
      else {
        await dialogo.getByLabel("Descripción").fill("Revisar la renta");
        await dialogo.getByLabel("Fecha de la tarea").fill("2027-01-19");
      }
    }
    await expect(dialogo).toContainText(/privado/i);
    // El titular comparte desde otra vista mientras el formulario sigue abierto.
    const compartir = await page.request.patch(ruta, {
      data: { accion: "compartir", compartido: true },
    });
    expect(compartir.status()).toBe(200);
    const guardar = dialogo.getByRole("button", { name: "Guardar " + clase, exact: true });
    const intento = page.waitForResponse(
      (r) => r.url().endsWith(ruta) && r.request().method() === "PATCH",
    );
    await guardar.click();
    expect((await intento).status()).toBe(409);
    await expect(dialogo.getByRole("alert")).toContainText("No se ha guardado");
    await expect(dialogo).toContainText(/Compartido con|Expediente compartido/);
    const contenido = await page.request.get(ruta);
    expect(await contenido.json()).toMatchObject({ notas: [], tareas: [], guardados: [] });
    // La primera petición conserva el borrador y exige volver a decidir sobre el alcance real.
    await guardar.click();
    await expect(dialogo).not.toBeVisible();
    const posterior = await (await page.request.get(ruta)).json();
    const lista = clase === "consulta" ? "guardados" : clase + "s";
    expect(posterior[lista]).toHaveLength(1);
  });
}

test("la actividad cuenta una sola vez la misma tarea confirmada desde dos pestañas", async ({
  page,
}) => {
  await conCuenta(page);
  const api = page.request;
  const nueva = await api.post("/api/expedientes", { data: { nombre: "Comprobar el plazo" } });
  const { id, acceso } = await nueva.json();
  const ruta = "/api/expedientes/" + id;
  const alta = await api.patch(ruta, {
    data: {
      accion: "tarea",
      accesoEsperado: acceso,
      titulo: "Revisar el plazo",
      fecha: "2027-01-19",
      compartidoEsperado: false,
    },
  });
  expect(alta.status()).toBe(200);
  const { tareas } = await (await api.get(ruta)).json();
  const datos = {
    accion: "resolver",
    id: tareas[0].id,
    hecha: true,
    compartidoEsperado: false,
    accesoEsperado: acceso,
    version: tareas[0].version,
  };
  const peticiones = await Promise.all([
    api.patch(ruta, { data: datos }),
    api.patch(ruta, { data: datos }),
  ]);
  expect(peticiones.map((p) => p.status())).toEqual([200, 200]);
  const lectura = await (await api.get(ruta)).text();
  expect(lectura.match(/Completó la tarea/g)).toHaveLength(1);
});
