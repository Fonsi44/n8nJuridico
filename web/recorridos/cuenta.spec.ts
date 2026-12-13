import { randomUUID, createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { accesible, captura, completarAlta, conCuenta } from "./utiles";

const correo = () => randomUUID() + "@ejemplo.test";
const pregunta = "¿Qué duración mínima tiene un contrato de alquiler de vivienda?";

test("el chat exige sesión antes de aceptar una consulta", async ({ request }) => {
  const r = await request.post("/api/chat", { data: { question: pregunta } });
  expect(r.status()).toBe(401);
  expect(r.headers()["cache-control"]).toContain("no-store");
  expect((await r.json()).message).toContain("sesión");
});

// Las opciones de captura son de worker. Solo estos dos casos manejan TOTP visible.
const pruebaMfa = test.extend({
  trace: "off",
  video: "off",
  screenshot: async ({}, usar) => {
    // Incluso con screenshot off, Playwright vuelca el árbol accesible en error-context.md.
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

type AltaTOTP = { semilla: Buffer; siguiente: number };

async function segundoFactor(page: Page, alta?: AltaTOTP): Promise<AltaTOTP> {
  const dialogo = page.getByRole("dialog", { name: "Verificación en dos pasos" });
  const campo = dialogo.getByLabel("Código de verificación");
  await campo.waitFor();
  expect((await page.context().cookies()).some((c) => c.name === "__Host-cotejo")).toBe(false);
  const manual = dialogo.getByLabel("Clave de configuración");
  let semilla: Buffer;
  if (alta) {
    expect(await manual.count()).toBe(0);
    semilla = alta.semilla;
    const espera = alta.siguiente - Date.now();
    if (espera > 0) await new Promise((resolver) => setTimeout(resolver, espera));
  } else {
    await manual.waitFor();
    const texto = await manual.innerText();
    if (!/^[A-Z2-7]{32}$/.test(texto)) throw Error("Clave de prueba no válida.");
    semilla = decodificarBase32(texto);
  }
  const ahora = new Date();
  try {
    await campo.fill(codigoTotp(semilla, ahora));
    if (alta) await campo.press("Enter");
    else await dialogo.getByRole("button", { name: "Verificar" }).click();
    await dialogo.waitFor({ state: "hidden" });
  } catch {
    throw Error("No se pudo verificar el código de la cuenta de prueba.");
  }
  return { semilla, siguiente: (Math.floor(ahora.getTime() / 30_000) + 1) * 30_000 };
}

pruebaMfa("el alta abre una sesión y mis conversaciones se recuperan después de salir", async ({ page }) => {
  test.setTimeout(test.info().timeout + 30_000);
  const email = correo(),
    clave = randomUUID();
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  const ventana = page.getByRole("dialog", { name: "Crear cuenta" });
  await ventana.getByLabel("Correo electrónico", { exact: true }).fill(email);
  await ventana.getByLabel("Contraseña", { exact: true }).fill(clave);
  await captura(page, "alta");
  await accesible(page);
  await ventana.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  const factor = await segundoFactor(page);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  const sesion = (await page.context().cookies()).find((c) => c.name === "__Host-cotejo");
  expect(sesion?.httpOnly).toBe(true);
  expect(sesion?.secure).toBe(true);
  expect(sesion?.sameSite).toBe("Strict");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill(pregunta);
  await campo.press("Enter");
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(4);
  await expect(page).toHaveURL(/\/mesa\?conversacion=[a-f0-9-]+$/);
  const ruta = page.url();
  await page.reload();
  await expect(page.getByRole("heading", { name: pregunta })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar sesión", exact: true }).click();
  await expect(page.getByRole("button", { name: "Iniciar sesión", exact: true })).toBeVisible();
  await expect(page.getByText(pregunta)).toHaveCount(0);
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const acceso = page.getByRole("dialog", { name: "Iniciar sesión" });
  await acceso.getByLabel("Correo electrónico", { exact: true }).fill(email);
  await acceso.getByLabel("Contraseña", { exact: true }).fill(clave);
  await acceso.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  await segundoFactor(page, factor);
  await page.getByRole("link", { name: pregunta }).click();
  await expect(page).toHaveURL(ruta);
  await campo.fill("¿Y si el arrendador es persona jurídica?");
  await campo.press("Enter");
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(8);
  await page.reload();
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(8);
  await captura(page, "historial");
  await accesible(page);
});

test("el límite diario se respeta con peticiones concurrentes y se conservan los bytes del SSE", async ({
  request,
}) => {
  await conCuenta({ request }, correo());
  const respuestas = await Promise.all(
    [1, 2, 3].map(() => request.post("/api/chat", { data: { question: pregunta } })),
  );
  expect(respuestas.map((r) => r.status()).sort()).toEqual([200, 200, 429]);
  const esperada = createHash("sha256")
    .update(readFileSync("fixtures/chat-respuesta.sse"))
    .digest("hex");
  for (const r of respuestas.filter((r) => r.ok())) {
    expect(
      createHash("sha256")
        .update(await r.body())
        .digest("hex"),
    ).toBe(esperada);
  }
  const limite = respuestas.find((r) => r.status() === 429);
  expect(await limite?.text()).toContain("mañana");
});

test("la cuenta solo recibe su propio historial y puede recuperar también una abstención", async ({
  page,
  request,
}) => {
  await conCuenta({ request }, correo());
  const asunto = "¿Cómo funciona el desistimiento del arrendatario?";
  const r = await request.post("/api/chat", { data: { question: asunto } });
  expect(r.status()).toBe(200);
  const id = r.headers()["x-conversacion"];
  const ruta = "/mesa?conversacion=" + id;
  expect(await r.body()).toEqual(readFileSync("fixtures/chat-abstencion-auditoria.sse"));
  const guardada = await request.get(ruta);
  expect(guardada.headers()["cache-control"]).toContain("no-store");
  expect(guardada.headers()["cache-control"]).toContain("private");
  expect(await guardada.text()).toContain("La evidencia verificada no basta");
  await conCuenta(page);
  await page.goto(ruta);
  await expect(page.getByRole("main")).not.toContainText(asunto);
  const otra = await page.request.post("/api/chat", {
    data: { question: pregunta, conversationId: id },
  });
  expect(otra.status()).toBe(404);
  await page.goto("/mesa");
  await expect(page.getByRole("navigation", { name: "Conversaciones personales" })).not.toContainText(
    asunto,
  );
  await expect(page.getByText("Consultas disponibles hoy · 2")).toBeVisible();
});

test("el alta solo admite el correo y la clave del titular, y el cierre termina la sesión", async ({
  request,
}) => {
  const datos = { correo: correo(), clave: randomUUID() };
  const conRol = await request.post("/api/cuenta", { data: { ...datos, rol: "titular" } });
  expect(conRol.status()).toBe(400);
  const corta = await request.post("/api/cuenta", { data: { ...datos, clave: "corta" } });
  expect(corta.status()).toBe(400);
  const alta = await request.post("/api/cuenta", { data: datos });
  expect(alta.status()).toBe(202);
  expect(await alta.json()).toEqual({ mfa: true });
  const cuenta = await completarAlta(request, datos.correo);
  expect(Object.keys(cuenta).sort()).toEqual(["correo", "id"]);
  expect(alta.headers()["cache-control"]).toBe("private, no-store");
  const salida = await request.delete("/api/sesion");
  expect(salida.status()).toBe(200);
  expect((await request.post("/api/chat", { data: { question: pregunta } })).status()).toBe(401);
});

pruebaMfa("en móvil el acceso desde el compositor conserva la pregunta sin enviarla", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/mesa");
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill(pregunta);
  const peticiones: string[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/chat")) peticiones.push(r.url());
  });
  await campo.press("Enter");
  const acceso = page.getByRole("dialog", { name: "Iniciar sesión" });
  await expect(acceso).toBeVisible();
  await captura(page, "acceso-movil");
  await accesible(page);
  await acceso.getByRole("button", { name: "Crear cuenta" }).click();
  const alta = page.getByRole("dialog", { name: "Crear cuenta" });
  await alta.getByLabel("Correo electrónico", { exact: true }).fill(correo());
  await alta.getByLabel("Contraseña", { exact: true }).fill(randomUUID());
  await alta.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  await segundoFactor(page);
  await expect(page.getByText("Consultas disponibles hoy · 2")).toBeVisible();
  await expect(campo).toHaveValue(pregunta);
  expect(peticiones).toEqual([]);
  await page.getByRole("button", { name: "Abrir expedientes" }).click();
  await expect(page.getByRole("button", { name: "Cerrar sesión" })).toBeVisible();
  await accesible(page);
});

test("desde nueva consulta se puede volver al hilo anterior sin duplicar la pregunta", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/mesa");
  const campo = page.getByRole("textbox", { name: "Consulta jurídica" });
  await campo.fill(pregunta);
  await campo.press("Enter");
  const hilo = page.getByRole("link", { name: pregunta });
  await expect(hilo).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Nueva consulta", exact: true }).click();
  await expect(page.getByRole("heading", { name: pregunta })).toHaveCount(0);
  await hilo.click();
  await expect(page.getByRole("heading", { name: pregunta })).toHaveCount(1);
  await expect(page.getByText("Cita literal comprobada", { exact: true })).toHaveCount(4);
});

test("el acceso permanece abierto al cambiar de escritorio a móvil y conserva lo escrito hasta cerrar", async ({
  page,
}) => {
  const direccion = correo();
  await page.goto("/mesa");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const dialogo = page.getByRole("dialog", { name: "Iniciar sesión" });
  const campo = dialogo.getByLabel("Correo electrónico", { exact: true });
  await campo.fill(direccion);
  for (const width of [390, 1024, 760, 761]) {
    await page.setViewportSize({ width, height: 760 });
    await expect(dialogo).toBeVisible();
    await expect(campo).toHaveValue(direccion);
    await expect(campo).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  await expect(campo).toHaveValue("");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 720 });
  await page.getByRole("button", { name: "Abrir expedientes" }).click();
  await page.getByRole("button", { name: "Crear cuenta", exact: true }).click();
  const alta = page.getByRole("dialog", { name: "Crear cuenta" });
  await alta.getByLabel("Correo electrónico", { exact: true }).fill(direccion);
  await page.setViewportSize({ width: 1024, height: 760 });
  await expect(alta).toBeVisible();
  await expect(alta.getByLabel("Correo electrónico", { exact: true })).toHaveValue(direccion);
  await page.keyboard.press("Escape");
  await expect(alta).toHaveCount(0);
});

test("el acceso desde otra pestaña solo abre el diálogo local y no se repite al recargar", async ({
  page,
}) => {
  const entradas: string[] = [];
  page.on("request", (p) => {
    const url = new URL(p.url());
    if (p.method() !== "GET" || url.pathname.startsWith("/api/auth/signin/"))
      entradas.push(url.pathname);
  });
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto("/mesa#iniciar-sesion");
  const acceso = page.getByRole("dialog", { name: "Iniciar sesión" });
  await expect(acceso).toBeVisible();
  await expect(acceso.getByLabel("Correo electrónico", { exact: true })).toBeFocused();
  await expect(page).toHaveURL(/\/mesa$/);
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByRole("button", { name: "Acceda a su cuenta" })).toBeVisible();
  await expect(acceso).toHaveCount(0);
  expect(entradas).toEqual([]);
});
