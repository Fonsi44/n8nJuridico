import { test, expect, type BrowserContext, type Locator, type Page } from "@playwright/test";
import { accesible, captura } from "./utiles";

const ip = "http://127.0.0.1:3100";
const nombre = "http://localhost:3100";
const ruta = "/api/auth/providers";

async function soloVista(contexto: BrowserContext) {
  let bloqueadas = 0;
  await contexto.route("**/*", (rutaNavegador) => {
    const peticion = rutaNavegador.request();
    const u = new URL(peticion.url());
    if (
      [ip, nombre].includes(u.origin) &&
      peticion.method() === "GET" &&
      (!u.pathname.startsWith("/api/") || u.pathname === ruta)
    ) {
      return rutaNavegador.continue();
    }
    bloqueadas++;
    return rutaNavegador.abort();
  });
  return () => bloqueadas;
}

async function comprobarMarca(accion: Locator, nombre: string) {
  const marca = accion.locator("img");
  await expect(marca).toBeVisible({ timeout: 2500 });
  await expect(marca).toHaveAttribute("alt", "");
  expect(await marca.getAttribute("style")).toBeNull();
  await expect(marca).toHaveAttribute("src", "/proveedores/" + nombre + ".png");
  await marca.evaluate((img: HTMLImageElement) => img.decode());
  expect(await marca.evaluate((img) => img.getBoundingClientRect().width)).toBeGreaterThanOrEqual(19);
}

async function comprobarFila(accion: Locator) {
  await expect(accion).toBeInViewport();
  const caja = await accion.boundingBox();
  const icono = await accion.locator("img").boundingBox();
  const lineas = await accion.locator("span").evaluate((etiqueta) => {
    const texto = document.createRange();
    texto.selectNodeContents(etiqueta);
    return texto.getClientRects().length;
  });
  expect.soft(lineas).toBe(1);
  expect(await accion.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  if (!caja || !icono) throw Error("Falta el botón o el símbolo de acceso.");
  expect.soft(Math.round(icono.x - caja.x)).toBe(12);
}

async function comprobarCatalogo(page: Page, origen: string) {
  const catalogo = page.waitForResponse((r) => r.url() === origen + ruta);
  await page.goto(origen + "/mesa");
  const servicios = await (await catalogo).json();
  expect(servicios.google?.signinUrl).toBe(origen + "/api/auth/signin/google");
  expect(servicios.google?.callbackUrl).toBe(origen + "/api/auth/callback/google");
  const ms = servicios["microsoft-entra-id"];
  expect(ms?.signinUrl).toBe(nombre + "/api/auth/signin/microsoft-entra-id");
  expect(ms?.callbackUrl).toBe(nombre + "/api/auth/callback/microsoft-entra-id");
}

// El catálogo lo construye la aplicación local. No se pulsa ningún botón
// de autorización ni se accede a perfiles personales.
for (const origen of [ip, nombre]) {
  test("el acceso anuncia los retornos registrados desde " + origen, async ({ context, page }) => {
    const bloqueadas = await soloVista(context);
    await comprobarCatalogo(page, origen);
    await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
    const d = page.getByRole("dialog", { name: "Iniciar sesión" });
    await expect(d.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
    await comprobarMarca(d.getByRole("button", { name: "Continuar con Google" }), "google");
    const directo = d.getByRole("button", { name: "Iniciar sesión con Microsoft", exact: true });
    const abrir = d.getByRole("link", { name: "Iniciar sesión con Microsoft", exact: true });
    await expect(directo).toHaveCount(origen === nombre ? 1 : 0);
    await expect(abrir).toHaveCount(origen === ip ? 1 : 0);
    await comprobarMarca(origen === ip ? abrir : directo, "microsoft");
    for (const width of [1440, 1024, 390, 320]) {
      await page.setViewportSize({ width, height: width === 320 ? 740 : 900 });
      await expect(d).toBeVisible();
      await expect(d.getByRole("button", { name: "Continuar con Google" })).toBeVisible();
      await accesible(page);
      await captura(page, "acceso-" + (origen === ip ? "ip" : "nombre") + "-" + width);
      await expect(d.getByRole("button", { name: "Crear cuenta", exact: true })).toBeInViewport({
        ratio: 1,
        timeout: 1500,
      });
    }
    if (origen === ip) {
      await expect(abrir).toHaveAccessibleDescription(/otra pestaña.*localhost/i);
      await expect(abrir).toHaveAttribute("href", nombre + "/mesa#iniciar-sesion");
      await expect(abrir).toHaveAttribute("rel", /noreferrer/);
      const nueva = page.waitForEvent("popup");
      await abrir.click();
      const otra = await nueva;
      await otra.setViewportSize({ width: 390, height: 740 });
      await expect(otra.getByRole("dialog", { name: "Iniciar sesión" })).toBeVisible();
      await expect(otra).toHaveURL(nombre + "/mesa");
      await expect(otra.getByRole("button", { name: "Iniciar sesión con Microsoft" })).toBeVisible();
      await accesible(otra);
      await captura(otra, "acceso-enlace-390");
      await expect(d).toBeVisible();
    }
    expect(bloqueadas()).toBe(0);
  });
}

test("ambos accesos se distinguen en modo oscuro y conservan sus nombres al cambiar de tamaño", async ({
  context,
  page,
}) => {
  const bloqueadas = await soloVista(context);
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto(nombre + "/mesa");
  await page.getByLabel("Tema de la interfaz").selectOption("sistema");
  await page.getByRole("button", { name: "Iniciar sesión", exact: true }).click();
  const d = page.getByRole("dialog", { name: "Iniciar sesión" });
  const google = d.getByRole("button", { name: "Continuar con Google", exact: true });
  const microsoft = d.getByRole("button", { name: "Iniciar sesión con Microsoft", exact: true });
  await comprobarMarca(google, "google");
  await comprobarMarca(microsoft, "microsoft");
  await google.focus();
  await page.keyboard.press("Tab");
  await expect(microsoft).toBeFocused();
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: width <= 390 ? 740 : 900 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await comprobarFila(google);
    await comprobarFila(microsoft);
    await accesible(page);
    await captura(page, "acceso-oscuro-" + width);
  }
  expect(bloqueadas()).toBe(0);
});

// Las peticiones de identificación se bloquean en el navegador antes de
// tocar el servidor. No se entrega al formulario ninguna respuesta inventada.
test("un fallo de acceso queda en el diálogo en el que se produjo", async ({ context, page }) => {
  const bloqueadas = await soloVista(context);
  await page.goto(ip + "/mesa#iniciar-sesion");
  const d = page.getByRole("dialog", { name: "Iniciar sesión" });
  const google = d.getByRole("button", { name: "Continuar con Google" });
  await google.click();
  await expect(d.getByRole("alert")).toContainText("No se pudo abrir el acceso externo");
  expect(bloqueadas()).toBe(1);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Acceda a su cuenta" }).click();
  await expect(google).toBeEnabled();
  await expect(d.getByRole("alert")).toHaveCount(0, { timeout: 1500 });
  await expect(page).toHaveURL(ip + "/mesa");
  expect(bloqueadas()).toBe(1);
});

test("cerrar mientras se abre el acceso cancela la espera y permite volver a intentarlo", async ({
  context,
  page,
}) => {
  const bloqueadas = await soloVista(context);
  const local = ip + "/api/auth/csrf";
  const retenida = Promise.withResolvers<void>();
  await page.route(local, async (r) => {
    await retenida.promise;
    await r.abort();
  });
  await page.goto(ip + "/mesa#iniciar-sesion");
  const d = page.getByRole("dialog", { name: "Iniciar sesión" });
  const inicio = page.waitForRequest(local);
  const fallo = page.waitForEvent("requestfailed", (r) => r.url() === local);
  try {
    await d.getByRole("button", { name: "Continuar con Google" }).click();
    await inicio;
    await expect(d.getByRole("button", { name: "Abriendo Google" })).toBeDisabled();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Acceda a su cuenta" }).click();
    await expect(d.getByRole("button", { name: "Continuar con Google" })).toBeEnabled({ timeout: 1500 });
  } finally {
    retenida.resolve();
    await fallo;
  }
  await expect(d.getByRole("alert")).toHaveCount(0);
  await expect(page).toHaveURL(ip + "/mesa");
  expect(bloqueadas()).toBe(0);
});
