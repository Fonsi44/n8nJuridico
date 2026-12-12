import { test, expect, type Locator, type Page } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";

const visible = process.env.PRUEBA_CONEXIONES === "1";

async function abrirExpediente(page: Page) {
  await conCuenta(page);
  const { id } = await (
    await page.request.post("/api/expedientes", { data: { nombre: "Importación individual" } })
  ).json();
  await page.goto("/expedientes/" + id);
  return id as string;
}
async function comprobarDestino(page: Page, dialogo: Locator, servicio: string, nombre: string) {
  const link = dialogo.getByRole("link", { name: /Conexiones/ });
  const nueva = page
    .context()
    .waitForEvent("page", { timeout: 5500 })
    .catch(() => undefined);
  await link.click();
  const panel = await nueva;
  await expect(dialogo).toBeVisible({ timeout: 1400 });
  expect(panel).toBeDefined();
  if (!panel) throw Error("Falta la pestaña de permisos.");
  await expect(link).toHaveAttribute("href", "/integraciones#servicio-" + servicio);
  await expect(link).toHaveAttribute("rel", /noreferrer/);
  await panel.waitForLoadState("domcontentloaded");
  await expect(panel).toHaveURL(new RegExp("/integraciones#servicio-" + servicio + "$"));
  expect(await panel.evaluate(() => window.opener === null && document.referrer === "")).toBe(true);
  const fila = panel.getByRole("listitem").filter({
    has: panel.getByRole("heading", { name: nombre, exact: true }),
  });
  await expect(fila).toBeFocused();
  const titulo = fila.getByRole("heading");
  await expect(titulo).toBeInViewport();
  const margen = await titulo.evaluate((h) => {
    const fila = h.closest("li");
    return fila ? h.getBoundingClientRect().left - fila.getBoundingClientRect().left : 0;
  });
  expect(margen).toBeGreaterThanOrEqual(8);
  if (servicio === "gmail") {
    await accesible(panel);
    await captura(panel, "permiso-gmail");
  }
  await panel.close();
  await expect(dialogo).toBeVisible();
  await expect(link).toBeFocused();
}

for (const [titulo, campo, valor, opciones] of [
  [
    "Importar correo",
    "Identificador del mensaje",
    "<mensaje@ejemplo.test>",
    [
      ["Gmail", "gmail", "Gmail"],
      ["Outlook", "outlook", "Correo de Outlook"],
    ],
  ],
  [
    "Añadir cliente",
    "Correo del cliente",
    "cuenta@ejemplo.test",
    [
      ["Google", "people", "Contactos de Google"],
      ["Outlook", "contactos", "Contactos de Outlook"],
    ],
  ],
] as const) {
  test(titulo + " conserva el formulario al revisar cada permiso en otra pestaña", async ({ page }) => {
    const id = await abrirExpediente(page);
    await page.getByRole("button", { name: titulo, exact: true }).click();
    const d = page.getByRole("dialog", { name: titulo });
    if (!visible) {
      await expect(d.getByRole("link", { name: /Conexiones/ })).toHaveCount(0);
      return;
    }
    const origenes = d.getByRole("group", { name: "Origen" });
    await expect(origenes.locator("label svg[aria-hidden=true]")).toHaveCount(3, { timeout: 2500 });
    for (const [radio, servicio, nombre] of opciones) {
      await d.getByRole("radio", { name: radio, exact: true }).check();
      const origen = d.getByLabel(campo);
      await origen.fill(valor);
      await d.getByRole("checkbox").check();
      await comprobarDestino(page, d, servicio, nombre);
      await expect(origen).toHaveValue(valor);
      await expect(d.getByRole("checkbox")).not.toBeChecked();
      await expect(page).toHaveURL(new RegExp("/expedientes/" + id + "$"));
    }
  });
}

test("un selector sin permiso no abandona el expediente ni empieza una autorización automática", async ({
  page,
}) => {
  const id = await abrirExpediente(page);
  const abrir = page.getByRole("button", { name: "Importar de la nube" });
  if (!visible) {
    await expect(abrir).toHaveCount(0);
    return;
  }
  const inicios: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") inicios.push(new URL(r.url()).pathname);
  });
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Importar de la nube" });
  for (const [nombre, servicio, ruta] of [
    ["Google Drive", "drive", "google/drive"],
    ["OneDrive personal", "onedrive", "microsoft/onedrive"],
  ]) {
    await d.getByRole("radio", { name: nombre }).check();
    const elegir = d.getByRole("button", { name: "Elegir en " + nombre, exact: true });
    const imagen = elegir.locator("img");
    if (servicio === "drive") {
      await expect(elegir).toHaveAttribute("title", "Elegir en Google Drive");
      await expect(imagen).toHaveAttribute("src", "/proveedores/google-drive.png");
      await expect(imagen).toHaveAttribute("alt", "");
      await imagen.evaluate((img: HTMLImageElement) => img.decode());
    } else {
      await expect(imagen).toHaveCount(0);
    }
    const campo = d.getByLabel(/Título del documento/);
    await campo.fill("Anexo de la consulta");
    const confirmar = d.getByRole("checkbox");
    await confirmar.check();
    await elegir.click();
    await expect(d.getByRole("alert")).toContainText(/permiso/i);
    await expect(campo).toHaveValue("Anexo de la consulta");
    await expect(confirmar).not.toBeChecked();
    await expect(page).toHaveURL(new RegExp("/expedientes/" + id + "$"));
    expect(inicios.splice(0)).toEqual(["/api/integraciones/" + ruta + "/token"]);
    await comprobarDestino(page, d, servicio, nombre);
    await expect(campo).toHaveValue("Anexo de la consulta");
    await expect(confirmar).not.toBeChecked();
    if (servicio === "drive") {
      for (const width of [1440, 1024, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await accesible(page);
        await captura(page, "pendiente-drive-" + width);
      }
    }
  }
  await page.keyboard.press("Escape");
  await abrir.click();
  await expect(d.getByLabel(/Título del documento/)).toHaveValue("");
  await expect(d.getByRole("alert")).toHaveCount(0);
});

test("puedo cancelar la espera del selector sin iniciar otro permiso ni recuperar el título al reabrir", async ({
  page,
}) => {
  await abrirExpediente(page);
  const abrir = page.getByRole("button", { name: "Importar de la nube" });
  if (!visible) {
    await expect(abrir).toHaveCount(0);
    return;
  }
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Importar de la nube" });
  await d.getByLabel(/Título del documento/).fill("Anexo cancelado");
  await d.getByRole("checkbox").check();
  const token = "/api/integraciones/google/drive/token";
  const { promise: espera, resolve: continuar } = Promise.withResolvers<void>();
  // Solo se demora la comunicación local. No se fabrica una respuesta de Drive.
  await page.route("**" + token, async (interceptada) => {
    await espera;
    await interceptada.continue();
  });
  const peticiones: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") peticiones.push(new URL(r.url()).pathname);
  });
  try {
    const inicio = page.waitForRequest("**" + token);
    await d.getByRole("button", { name: /Elegir en/ }).click();
    await inicio;
    await expect(d.getByRole("status")).toContainText("Comprobando");
    await expect(d.getByRole("checkbox")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(d).not.toBeVisible();
    await expect(abrir).toBeEnabled();
  } finally {
    continuar();
  }
  await abrir.click();
  await expect(d.getByLabel(/Título del documento/)).toHaveValue("");
  await expect(d.getByRole("checkbox")).not.toBeChecked();
  await expect(d.getByRole("alert")).toHaveCount(0);
  expect(peticiones).toEqual([token]);
});

test("los símbolos del selector son locales y el teclado permite cambiar de cuenta en tema oscuro", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await abrirExpediente(page);
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  const sitio = new URL(page.url()).origin;
  let externas = 0;
  await page.route(/^https?:\/\//, (ruta) => {
    if (new URL(ruta.request().url()).origin === sitio) return ruta.continue();
    externas++;
    return ruta.abort();
  });
  const abrir = page.getByRole("button", { name: "Importar de la nube" });
  if (visible) {
    await abrir.click();
    const formulario = page.getByRole("dialog", { name: "Importar de la nube" });
    const drive = formulario.getByRole("radio", { name: "Google Drive", exact: true });
    const personal = formulario.getByRole("radio", { name: "OneDrive personal", exact: true });
    await drive.focus();
    await page.keyboard.press("ArrowRight");
    await expect(personal).toBeChecked();
    await expect(
      formulario.getByRole("button", { name: "Elegir en OneDrive personal" }).locator("img"),
    ).toHaveCount(0);
    await page.keyboard.press("ArrowLeft");
    await expect(drive).toBeChecked();
    await formulario.getByRole("checkbox").check();
    const elegir = formulario.getByRole("button", { name: "Elegir en Google Drive" });
    await expect(elegir).toBeEnabled();
    await elegir.locator("img").evaluate((imagen: HTMLImageElement) => imagen.decode());
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: width < 400 ? 765 : 900 });
      await elegir.scrollIntoViewIfNeeded();
      await accesible(page);
      await captura(page, "drive-oscuro-" + width);
    }
    await page.keyboard.press("Escape");
  } else {
    await expect(abrir).toHaveCount(0);
  }
  await page.goto("/integraciones");
  const panel = page.getByRole("list", { name: "Servicios de la cuenta" });
  await expect(panel.locator("img")).toHaveCount(visible ? 1 : 0);
  await accesible(page);
  await captura(page, "panel-oscuro");
  expect(externas).toBe(0);
});
