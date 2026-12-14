import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { accesible, captura } from "./utiles";

const centro = "/metodo/confianza";
const descarga = "Descargar ficha para el comité (TXT)";
const legales = [
  ["Aviso legal", "aviso"],
  ["Privacidad", "privacidad"],
  ["Condiciones", "condiciones"],
] as const;

async function vigilar(page: Page, baseURL: string | undefined) {
  if (!baseURL) throw Error("Falta la URL local del recorrido.");
  const origen = new URL(baseURL).origin;
  const prohibidas: string[] = [];
  await page.context().route("**/*", (ruta) => {
    const url = new URL(ruta.request().url());
    if (
      url.origin !== origen ||
      /^\/(?:api\/)?chat(?:\/|$)/.test(url.pathname)
    ) {
      prohibidas.push(url.origin + url.pathname);
      return ruta.abort();
    }
    return ruta.continue();
  });
  return prohibidas;
}

async function tabular(page: Page, destino: Locator) {
  await page.keyboard.press("Tab");
  await expect(destino).toBeFocused();
  await expect(destino).toBeInViewport({ ratio: 1 });
  expect(
    await destino.evaluate((el) => {
      const estilo = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const centro = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      return (
        el.matches(":focus-visible") &&
        estilo.outlineStyle !== "none" &&
        parseFloat(estilo.outlineWidth) > 0 &&
        el.contains(centro)
      );
    }),
  ).toBe(true);
}

async function saltar(page: Page) {
  await tabular(page, page.getByRole("link", { name: "Saltar al contenido" }));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contenido$/);
  await expect(page.getByRole("main")).toBeFocused();
}

async function desdeMetodo(page: Page) {
  await page.goto("/metodo");
  await expect(page.getByText(/No incluye jurisprudencia/)).toBeVisible();
  await expect(
    page.getByText(/La marca más reciente de la copia/),
  ).toBeVisible();
  await expect(page.getByText(/La fecha del caso determina/)).toBeVisible();
  await saltar(page);
  await tabular(page, page.getByRole("link", { name: /cotejo del alquiler/ }));
  await tabular(page, page.getByRole("link", { name: "Consultar una norma" }));
  const pie = page
    .getByRole("contentinfo")
    .getByRole("navigation", { name: "Información legal" });
  await tabular(page, pie.getByRole("link", { name: "Cómo verificamos" }));
  await tabular(page, pie.getByRole("link", { name: "Centro de confianza" }));
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(centro);
  await expect(page).toHaveTitle("Centro de confianza · Cotejo");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
}

async function leerFicha(page: Page) {
  const articulo = page.getByRole("article");
  const titulo = articulo.getByRole("heading", { level: 1 });
  const aviso = articulo.getByText(
    "Borrador para evaluación. No envíe expedientes ni datos personales.",
    { exact: true },
  );
  const corte = articulo
    .locator("header p")
    .filter({ has: page.locator("time") });
  await expect(titulo).toHaveText("Centro de confianza");
  await expect(aviso).toBeVisible();
  await expect(corte).toHaveText("Fecha de corte de la ficha · 2026-12-14");
  const bloques = [
    [
      await titulo.innerText(),
      await aviso.innerText(),
      await corte.innerText(),
    ].join("\n"),
  ];
  const secciones = articulo.getByRole("region");
  await expect(secciones).toHaveCount(10);
  const verificar = "Pendiente de verificar";
  const aprobar = "Pendiente de aprobación";
  const estados = [
    verificar,
    verificar,
    verificar,
    verificar,
    "Comprobado en local",
    aprobar,
    aprobar,
    aprobar,
    verificar,
    verificar,
  ];
  for (const [i, estado] of estados.entries()) {
    const seccion = secciones.nth(i);
    const lineas = seccion.locator("h2, p");
    await expect(lineas).toHaveCount(3);
    await expect(seccion.getByText(estado, { exact: true })).toBeVisible();
    for (const linea of await lineas.all()) await expect(linea).toBeVisible();
    bloques.push((await lineas.allInnerTexts()).join("\n"));
  }
  return bloques.join("\n\n") + "\n";
}

async function descargar(page: Page) {
  const visible = await leerFicha(page);
  await saltar(page);
  const enlace = page.getByRole("link", { name: descarga });
  await tabular(page, enlace);
  const esperando = page.waitForEvent("download");
  await page.keyboard.press("Enter");
  const fichero = await esperando;
  expect(fichero.suggestedFilename()).toBe("cotejo-confianza.txt");
  expect(await readFile(await fichero.path())).toEqual(
    Buffer.from(visible, "utf8"),
  );
}

for (const tema of ["claro", "oscuro"]) {
  for (const width of [1440, 1024, 390, 320]) {
    test(`centro sin cuenta, tema ${tema} a ${width} px`, async ({
      page,
      baseURL,
    }) => {
      const prohibidas = await vigilar(page, baseURL);
      await page.setViewportSize({ width, height: width <= 390 ? 740 : 900 });
      await page
        .context()
        .addCookies([{ name: "tema", value: tema, url: baseURL }]);
      await desdeMetodo(page);
      await expect(page.locator("html")).toHaveAttribute("data-tema", tema);
      await accesible(page);
      await captura(page, `confianza-${tema}-${width}`);
      await descargar(page);
      const nav = page.getByRole("navigation", {
        name: "Método y borradores legales",
      });
      await tabular(page, nav.getByRole("link", { name: "Cómo verificamos" }));
      for (const [titulo] of legales) {
        await tabular(
          page,
          nav.getByRole("link", { name: titulo + " (borrador)" }),
        );
      }
      expect(prohibidas).toEqual([]);
    });
  }
}

test("cada texto legal sigue en borrador y se rechaza una página desconocida", async ({
  page,
  baseURL,
}) => {
  const prohibidas = await vigilar(page, baseURL);
  for (const [titulo, slug] of legales) {
    await page.goto(centro);
    await page.getByRole("link", { name: titulo + " (borrador)" }).click();
    await expect(page).toHaveURL("/legal/" + slug);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(titulo);
    await expect(
      page.getByText("Borrador pendiente de revisión del propietario"),
    ).toBeVisible();
  }
  const respuesta = await page.goto("/legal/desconocido");
  expect(respuesta?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "No se encontró la página",
  );
  expect(prohibidas).toEqual([]);
});

test("el despacho lee y descarga sin JavaScript", async ({
  browser,
  baseURL,
}) => {
  const contexto = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    serviceWorkers: "block",
    viewport: { width: 320, height: 740 },
  });
  try {
    const page = await contexto.newPage();
    const prohibidas = await vigilar(page, baseURL);
    await desdeMetodo(page);
    await captura(page, "confianza-sin-js-320");
    await descargar(page);
    expect(prohibidas).toEqual([]);
  } finally {
    await contexto.close();
  }
});
