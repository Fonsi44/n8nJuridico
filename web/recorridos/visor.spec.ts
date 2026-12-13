import { expect, test, type Page } from "@playwright/test";
import { accesible, captura, conCuenta } from "./utiles";
import { pdfDePrueba } from "../pruebas/archivos";

async function abrir(page: Page) {
  await conCuenta(page);
  const res = await page.request.post("/api/expedientes", { data: { nombre: "Alquiler de vivienda" } });
  const ruta = "/expedientes/" + (await res.json()).id;
  const respuesta = await page.request.post("/api" + ruta + "/documentos", {
    data: await pdfDePrueba(),
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Uso-Autorizado": "1",
      "X-Compartido-Esperado": "0",
      "X-Documento-Titulo": encodeURIComponent("Cláusulas del contrato"),
    },
  });
  expect(respuesta.status()).toBe(201);
  await page.goto(ruta);
  await page.getByRole("link", { name: /Abrir PDF · Cláusulas del contrato/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Cláusulas del contrato" })).toBeVisible();
}

async function seleccionar(page: Page, fragmento: string) {
  const texto = page.getByRole("region", { name: "Texto seleccionable del PDF" });
  await expect(texto).toContainText(fragmento);
  await texto.evaluate((elemento, parte) => {
    const lector = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT);
    let nodo;
    while ((nodo = lector.nextNode())) {
      const pos = nodo.textContent?.indexOf(parte) ?? -1;
      if (pos < 0) continue;
      const rango = new Range();
      rango.setStart(nodo, pos);
      rango.setEnd(nodo, pos + parte.length);
      const seleccion = document.getSelection()!;
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
      return;
    }
    throw Error("El texto del PDF no se puede seleccionar");
  }, fragmento);
}
for (const width of [1440, 1024, 390]) {
  test(
    "solo la referencia seleccionada viaja a la copia local desde el PDF a " + width + " px",
    async ({ page }) => {
      const errores: string[] = [],
        peticiones: string[] = [];
      page.on("response", (r) => {
        if (r.status() >= 400) errores.push(r.status() + " " + new URL(r.url()).pathname);
      });
      page.on("pageerror", (e) => errores.push(e.message.slice(0, 160)));
      page.on("console", (e) => {
        if (e.type() === "error") errores.push(e.text().slice(0, 160) + " " + e.location().url);
      });
      page.on("request", (r) => {
        if (new URL(r.url()).hostname !== "[::1]" && !r.url().startsWith("blob:"))
          errores.push("Petición fuera de la web.");
        if (r.method() === "POST") peticiones.push(r.url().split("/").at(-1) + " " + r.postData());
      });
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await abrir(page);
      await expect(page.getByText("Preguntar al chat")).toHaveCount(0);
      await seleccionar(page, "Consulte el artículo 9 de la Ley 29/1994 sobre el plazo del alquiler.");
      const buscar = page.getByRole("button", { name: "Buscar la norma citada", exact: true });
      await expect(buscar).toBeEnabled();
      await expect(page.getByText("Artículo 9 · Ley 29/1994", { exact: true })).toBeVisible();
      await captura(page, "visor-" + width);
      await accesible(page);
      expect(peticiones).toEqual([]);
      await buscar.click();
      await expect(page).toHaveURL(/\/normas\/BOE-A-1994-26003\?bloque=a9#articulo$/);
      await expect(
        page.getByRole("heading", { level: 2, name: "Artículo 9", exact: true }),
      ).toBeVisible();
      expect(peticiones).toEqual(['norma {"clase":"Ley","numero":"29/1994","articulo":"9"}']);
      expect(errores).toEqual([]);
    },
  );
}
test("puedo ampliar, leer sin ratón y cambiar de página sin arrastrar una selección antigua", async ({
  page,
}) => {
  await abrir(page);
  await seleccionar(page, "Anexo de lectura");
  const buscar = page.getByRole("button", { name: "Buscar la norma citada" });
  await buscar.click();
  await expect(page.getByText(/No se reconoce una ley/)).toBeVisible();
  await page.getByRole("button", { name: "Ampliar página" }).click();
  await expect(page.getByText("125 %")).toBeVisible();
  await page.getByRole("button", { name: "Página siguiente" }).click();
  await expect(buscar).toBeDisabled();
  await page.getByRole("button", { name: "Leer como texto" }).click();
  await expect(page.getByRole("region", { name: "Lectura en texto" })).toContainText("Segunda página");
  await page.getByRole("button", { name: "Seleccionar página" }).click();
  await buscar.click();
  await expect(page.getByRole("heading", { level: 2, name: "Artículo 38", exact: true })).toBeVisible();
});

test("puedo arrastrar el puntero sobre la línea impresa y quitar la selección", async ({ page }) => {
  await abrir(page);
  const capa = page.getByRole("region", { name: "Texto seleccionable del PDF" });
  const frase = capa.getByText(/^Consulte el artículo/);
  await expect(frase).toBeVisible();
  const caja = await frase.boundingBox();
  if (!caja) throw Error("Falta la línea");
  const y = caja.y + caja.height / 2;
  await page.mouse.move(caja.x + 1, y);
  await page.mouse.down();
  await page.mouse.move(caja.x + caja.width - 1, y, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByText("Artículo 9 · Ley 29/1994", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Quitar selección" }).click();
  await expect(page.getByRole("button", { name: "Buscar la norma citada" })).toBeDisabled();
  await page.getByRole("spinbutton", { name: "Ir a la página" }).press("Enter");
  await expect(page.getByRole("button", { name: "Seleccionar página" })).toBeEnabled();
});

test("privacidad explica qué se consulta desde el visor y limita las subidas a la demostración", async ({
  page,
}) => {
  await page.goto("/legal/privacidad");
  await expect(page.getByText(/El visor no envía fragmentos al chat/)).toBeVisible();
  await expect(page.getByText(/propios sin datos de terceros/)).toBeVisible();
});

test("si se seleccionan dos leyes se puede elegir en móvil la que se desea consultar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await abrir(page);
  await page.getByRole("button", { name: "Seleccionar página" }).click();
  const elegir = page.getByRole("button", { name: "Buscar la norma citada" });
  await expect(elegir).toBeInViewport();
  await elegir.click();
  const dialogo = page.getByRole("dialog", { name: "Elija la referencia" });
  await expect(dialogo.getByRole("button", { name: "Artículo 9 · Ley 29/1994" })).toBeVisible();
  await accesible(page);
  await dialogo.getByRole("button", { name: "Artículo 12 · Ley Orgánica 3/2018" }).click();
  await expect(page).toHaveURL(/BOE-A-2018-16673\?bloque=a1-4#articulo/);
});
