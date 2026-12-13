import { esquemaPrueba, transaccion } from "../lib/bd/conexion";
import { guardarConexion } from "../lib/integraciones/boveda";
import { randomBytes, randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
const activas = process.env.PRUEBA_CONEXIONES === "1";

test("documentos de la nube solo aparecen si están configurados y autorizados", async ({ page }) => {
  await conCuenta(page);
  let bloqueos = 0;
  page.on("console", (e) => {
    if (e.type() === "error" && e.text().includes("Content Security Policy")) bloqueos++;
  });
  const alta = await page.request.post("/api/expedientes", {
    data: { nombre: "Documentos de trabajo" },
  });
  const { id, acceso } = await alta.json();
  const ruta = "/expedientes/" + id;
  await page.goto(ruta);
  const abrir = page.getByRole("button", { name: "Importar de la nube" });
  if (!activas) await expect(abrir).toHaveCount(0);
  for (const servicio of ["google-drive", "onedrive"]) {
    const data = {
      ...(servicio === "google-drive"
        ? { archivo: randomUUID() }
        : { disco: randomUUID(), elemento: randomUUID() }),
      titulo: null,
      compartidoEsperado: false,
      accesoEsperado: acceso,
      usoAutorizado: true,
      sinTerceros: true,
    };
    const enviar = (exp: string, d: unknown) =>
      page.request
        .post("/api/expedientes/" + exp + "/importar/" + servicio, { data: d })
        .then((r) => r.status());
    expect(await enviar(id, { ...data, sinTerceros: false })).toBe(activas ? 400 : 404);
    expect(await enviar(randomUUID(), data)).toBe(404);
    expect(await enviar(id, { ...data, accesoEsperado: randomUUID() })).toBe(activas ? 409 : 404);
    expect(await enviar(id, data)).toBe(activas ? 409 : 404);
  }
  if (!activas) return;
  await abrir.click();
  const d = page.getByRole("dialog", { name: "Importar de la nube" });
  const boton = d.getByRole("button", { name: /Elegir en/ });
  await expect(boton).toBeDisabled();
  expect.soft(bloqueos).toBe(0);
  expect.soft(await boton.locator("img").getAttribute("style")).toBeNull();
  await d.getByRole("radio", { name: /OneDrive/ }).check();
  await expect(d.getByText(/permiso de lectura/)).toBeVisible();
  await d.getByRole("checkbox", { name: /público o propio/ }).check();
  await expect(boton).toBeEnabled();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "nube-" + width);
    const lineas = await d.getByRole("radio").evaluateAll((origenes) =>
      origenes.map((control) => {
        const nombre = control.closest("label")?.querySelector("span");
        if (!nombre) return 0;
        const texto = document.createRange();
        texto.selectNodeContents(nombre);
        return texto.getClientRects().length;
      }),
    );
    expect.soft(lineas).toEqual([1, 1]);
  }
  await page.keyboard.press("Escape");
  await abrir.click();
  await expect(boton).toBeDisabled();
});

test("puedo consultar los permisos desde mi cuenta y entiendo por qué se denegó una conexión", async ({
  page,
}) => {
  const catalogo = await page.request.get("/api/auth/providers");
  expect(catalogo.status()).toBe(200);
  expect(await catalogo.json()).toEqual({});
  expect((await page.request.get("/api/auth/csrf")).status()).toBe(404);
  const r = await page.goto("/integraciones");
  expect(r?.url()).toContain("/mesa");
  await page.goto("/mesa?acceso=denegado");
  await expect(
    page.getByRole("alert").filter({ hasText: "No se pudo verificar la cuenta externa" }),
  ).toBeVisible();
  await conCuenta(page);
  await page.goto("/mesa");
  await page.getByRole("link", { name: "Conexiones", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Conexiones" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Google Drive" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "OneDrive personal" })).toBeVisible();
  if (!activas) await expect(page.getByRole("button", { name: /^Conectar/ })).toHaveCount(0);
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "conexiones-" + width);
  }
  await page.goto("/integraciones?resultado=cancelada");
  await expect(page.getByRole("status").filter({ hasText: "Se canceló" })).toHaveCount(0);
  for (const servicio of ["google/drive", "microsoft/onedrive"]) {
    const ruta = "/api/integraciones/" + servicio;
    expect(
      (await page.request.post(ruta, { headers: { origin: "https://ejemplo.test" } })).status(),
    ).toBe(activas ? 403 : 404);
    const retiro = await page.request.delete(ruta);
    expect(retiro.status()).toBe(200);
    expect(await retiro.json()).toMatchObject({ conectada: false, revocada: null });
    expect((await page.request.post(ruta + "/token")).status()).toBe(activas ? 409 : 404);
  }
  expect((await page.request.post("/api/integraciones/google/ajeno")).status()).toBe(404);
  await page.request.delete("/api/sesion");
  expect((await page.request.delete("/api/integraciones/google/drive")).status()).toBe(401);
});

test("puedo quitar un permiso antiguo con el servicio apagado y distinguir una revocación pendiente", async ({
  page,
}) => {
  const cuenta = await conCuenta(page);
  // Una concesión local anterior al enlace de identidad, sin respuesta de un proveedor.
  // El esquema de pruebas bloquea toda solicitud de revocación externa.
  esquemaPrueba.parse(process.env.WEB_ESQUEMA_PRUEBA);
  await transaccion(async (c) => {
    const r = await c.query<{ id: string }>("SELECT id FROM cuentas WHERE correo=$1", [cuenta.correo]);
    for (const proveedor of ["google", "microsoft"] as const) {
      await guardarConexion(c, randomBytes(32), r.rows[0].id, {
        proveedor,
        servicio: proveedor === "google" ? "drive" : "onedrive",
        alcances: [],
        acceso: randomUUID(),
        renovacion: randomUUID(),
        vence: new Date(0),
      });
    }
  });
  await page.goto("/integraciones");
  await expect(page.getByText("Requiere reconexión", { exact: true })).toHaveCount(2);
  for (const nombre of ["Google Drive", "OneDrive personal"]) {
    const quitar = page.getByRole("button", { name: "Desconectar " + nombre });
    await quitar.click();
    const modal = page.getByRole("dialog", { name: "Desconectar " + nombre });
    await modal.getByRole("button", { name: "Cancelar" }).click();
    await expect(quitar).toBeVisible();
    await quitar.click();
    await accesible(page);
    await modal.getByRole("button", { name: "Confirmar desconexión" }).click();
    await expect(quitar).toHaveCount(0);
  }
  await expect(page.getByText("Revocación pendiente", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/Complete la retirada del permiso en su cuenta de Microsoft/),
  ).toBeVisible();
  const repetir = await page.request.delete("/api/integraciones/google/drive");
  expect(await repetir.json()).toMatchObject({ revocada: false });
  await page.reload();
  const reintentar = page.getByRole("button", { name: "Reintentar retirada de Google Drive" });
  await expect(reintentar).toBeVisible();
  await transaccion((c) =>
    c.query(
      "UPDATE revocaciones_google SET vence=now() WHERE cuenta_id=(SELECT id FROM cuentas WHERE correo=$1)",
      [cuenta.correo],
    ),
  );
  await page.reload();
  await expect(reintentar).toHaveCount(0);
  await expect(page.getByText("Revocación sin confirmar", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "su cuenta de Google" })).toHaveAttribute(
    "href",
    "https://myaccount.google.com/connections",
  );
  await accesible(page);
});

test("la retirada de Outlook deja instrucciones aunque su fila desaparezca al actualizar", async ({
  page,
}) => {
  const cuenta = await conCuenta(page);
  esquemaPrueba.parse(process.env.WEB_ESQUEMA_PRUEBA);
  await transaccion(async (c) => {
    const r = await c.query<{ id: string }>("SELECT id FROM cuentas WHERE correo=$1", [cuenta.correo]);
    for (const servicio of ["outlook", "onedrive"]) {
      await guardarConexion(c, randomBytes(32), r.rows[0].id, {
        proveedor: "microsoft",
        servicio,
        alcances: [],
        acceso: randomUUID(),
        vence: new Date(0),
      });
    }
  });
  await page.goto("/integraciones");
  const quitar = page.getByRole("button", { name: "Desconectar Correo de Outlook", exact: true });
  const otra = page.getByRole("button", { name: "Desconectar OneDrive personal" });
  const google = page.getByRole("radio", { name: "Google", exact: true });
  await expect(page.getByText("2 permisos guardados")).toBeVisible();
  await quitar.click();
  await transaccion(async (c) => {
    // Mantener abierta la operación real en PostgreSQL hasta comprobar el panel.
    await c.query("SELECT id FROM cuentas WHERE correo=$1 FOR UPDATE", [cuenta.correo]);
    const inicio = page.waitForRequest(
      (p) => p.method() === "DELETE" && p.url().endsWith("/microsoft/outlook"),
      { timeout: 3000 },
    );
    await page.getByRole("button", { name: "Confirmar desconexión" }).click();
    await inicio;
    await expect(quitar).toBeDisabled({ timeout: 1500 });
    await expect.soft(google).toBeDisabled({ timeout: 1500 });
    await expect.soft(otra).toBeDisabled({ timeout: 1500 });
  });
  await expect(quitar).toHaveCount(0);
  await expect(otra).toBeEnabled();
  await expect(page.getByText("Un permiso guardado", { exact: true })).toBeVisible();
  const fila = page.getByRole("heading", { name: "Correo de Outlook", exact: true });
  await expect(fila).toHaveCount(activas ? 1 : 0);
  const aviso = page
    .getByRole("status")
    .filter({ hasText: "Complete la retirada del permiso en su cuenta de Microsoft" });
  await expect(aviso).toBeVisible();
  await expect(aviso).toContainText("Correo de Outlook");
  await expect(aviso.getByRole("link", { name: "Microsoft personal" })).toHaveAttribute(
    "href",
    "https://account.live.com/consent/Manage",
  );
  await expect(aviso.getByRole("link", { name: "Microsoft de trabajo" })).toHaveAttribute(
    "href",
    "https://myapps.microsoft.com/",
  );
  await expect(aviso).toBeFocused();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "retirada-outlook-" + width);
  }
  await page.reload();
  await expect(aviso).toHaveCount(0);
});

test("puedo distinguir mis permisos y recorrer solo las conexiones de un proveedor", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/integraciones");
  await expect(page.getByText("Ningún permiso guardado", { exact: true })).toBeVisible();
  const lista = page.getByRole("list", { name: "Servicios de la cuenta" });
  await expect(lista.getByRole("listitem")).toHaveCount(activas ? 14 : 2);
  const proveedores = page.getByRole("group", { name: "Filtrar por proveedor" });
  if (!activas) {
    await expect(proveedores).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Sin conectar otra cuenta" })).toBeVisible();
    await expect(lista.getByText("Desactivado", { exact: true })).toHaveCount(2);
    await page.setViewportSize({ width: 390, height: 575 });
    const region = page.getByRole("region", { name: "Conexiones", exact: true });
    await region.focus();
    await expect(region).toBeFocused();
    const ayuda = region.getByText(/Durante las pruebas/);
    await expect(ayuda).not.toBeInViewport();
    await page.keyboard.press("End");
    await expect(ayuda).toBeInViewport();
    await accesible(page);
    return;
  }
  const filtrar = (nombre: string) => proveedores.getByRole("radio", { name: nombre, exact: true });
  await expect(filtrar("Todos")).toBeChecked();
  const google = [
    "Google Drive",
    "Google Calendar",
    "Gmail",
    "Google Docs",
    "Contactos de Google",
    "Google Tasks",
    "Google Meet",
  ];
  const microsoft = [
    "OneDrive personal",
    "Calendario de Outlook",
    "Correo de Outlook",
    "Word en OneDrive",
    "Contactos de Outlook",
    "Microsoft To Do",
    "Microsoft Teams",
  ];
  const encabezados = lista.getByRole("heading");
  await filtrar("Todos").focus();
  await page.keyboard.press("ArrowRight");
  await expect(filtrar("Google")).toBeChecked();
  await expect(encabezados).toHaveText(google);
  await expect(lista.getByText("Desactivado", { exact: true })).toHaveCount(4);
  await expect(lista.getByRole("button", { name: /^Conectar/ })).toHaveCount(3);
  await page.keyboard.press("ArrowRight");
  await expect(filtrar("Microsoft")).toBeChecked();
  await expect(encabezados).toHaveText(microsoft);
  await expect(lista.getByText("Desactivado", { exact: true })).toHaveCount(4);
  await expect(lista.getByRole("button", { name: /^Conectar/ })).toHaveCount(3);
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await accesible(page);
    await captura(page, "permisos-microsoft-" + width);
  }
  await filtrar("Todos").check({ timeout: 2000 });
  await expect(encabezados).toHaveCount(14);
  await expect(page.getByText("Ningún permiso guardado", { exact: true })).toBeVisible();
});

test("cada servicio conserva su nombre y tiene un símbolo propio al recorrer las conexiones", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/integraciones");
  const lista = page.getByRole("list", { name: "Servicios de la cuenta" });
  const titulos = lista.getByRole("heading", { level: 2 });
  await expect(titulos).toHaveCount(activas ? 14 : 2);
  const vistos = new Set<string>();
  for (const titulo of await titulos.all()) {
    await expect(titulo).toHaveAccessibleName(await titulo.innerText());
    const icono = titulo.locator("svg");
    await expect(icono).toBeVisible();
    await expect(icono).toHaveAttribute("aria-hidden", "true");
    // La rasterización depende de la posición fraccionaria de cada fila.
    // Medir la silueta que dibuja el navegador sin depender del nombre del recurso.
    const forma = await icono.evaluate((svg) =>
      Array.from(svg.children)
        .filter((trazo): trazo is SVGGeometryElement => trazo instanceof SVGGeometryElement)
        .map((trazo) => {
          const { x, y, width, height } = trazo.getBBox();
          return [x, y, width, height, trazo.getTotalLength()];
        }),
    );
    expect(forma.length).toBeGreaterThan(0);
    vistos.add(JSON.stringify(forma));
  }
  expect(vistos.size).toBe(await titulos.count());
  await expect(lista.locator("img")).toHaveCount(activas ? 1 : 0);
  if (!activas) return;
  const conectar = lista.getByRole("button", { name: "Conectar Google Drive", exact: true });
  await expect(conectar).toHaveAttribute("title", "Conectar Google Drive");
  const drive = conectar.locator("img");
  await expect(drive).toHaveAttribute("src", "/proveedores/google-drive.png");
  await expect(drive).toHaveAttribute("alt", "");
  expect(await drive.getAttribute("style")).toBeNull();
  await drive.evaluate((img: HTMLImageElement) => img.decode());
});

test("desde el enlace de un servicio llego a su acción con el teclado y puedo cambiar de proveedor", async ({
  page,
}) => {
  await conCuenta(page);
  await page.goto("/integraciones#servicio-drive");
  const fila = page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Google Drive", exact: true }),
  });
  await expect(fila).toBeFocused();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await expect(fila.getByRole("heading")).toBeInViewport();
    await accesible(page);
    await captura(page, "fila-drive-" + width);
  }
  if (!activas) {
    await expect(fila.getByRole("button")).toHaveCount(0);
    return;
  }
  const posicionTitulo = (await fila.getByRole("heading").boundingBox())?.x;
  await page.keyboard.press("Tab");
  await expect(fila.getByRole("button", { name: "Conectar Google Drive" })).toBeFocused();
  expect((await fila.getByRole("heading").boundingBox())?.x).toBe(posicionTitulo);
  await page.getByRole("radio", { name: "Microsoft" }).check();
  await expect(fila).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "OneDrive personal" })).toBeVisible();
});
