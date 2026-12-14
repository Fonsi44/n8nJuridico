// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import Raiz, { metadata as general } from "../app/layout";
import Portada, { metadata } from "../app/page";
import { Publica } from "../componentes/Publica";
import { SelectorTema } from "../componentes/Tema";
import { leerBloque } from "../lib/boe/normas";
import { actualizacion } from "../lib/boe/copia";
import * as ejemplo from "../lib/ejemplo";
import { decodificar } from "../lib/chat/flujo";
import { foliar } from "../lib/chat/folios";

const entorno = vi.hoisted(() => ({ tema: undefined as string | undefined }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (clave: string) => (clave === "tema" && entorno.tema ? { value: entorno.tema } : undefined),
  }),
}));
vi.mock("../app/fuentes", () => ({
  interfaz: { variable: "controles" },
  lectura: { variable: "texto" },
  accesoGoogle: { variable: "acceso" },
}));
// El HTML final no expone si Next va a anticipar una petición al enfocar el enlace.
const enlaces = vi.hoisted(() => vi.fn());
vi.mock("next/link", async (original) => {
  const { default: Link } = await original<typeof import("next/link")>();
  return {
    default: (props: React.ComponentProps<typeof Link>) => {
      enlaces(props.children, props.href, props.prefetch);
      return <Link {...props} />;
    },
  };
});
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("../lib/boe/normas", () => ({ leerBloque: vi.fn() }));
vi.mock("../lib/boe/copia", async (original) => ({
  ...(await original<typeof import("../lib/boe/copia")>()),
  actualizacion: vi.fn(),
}));

const respuesta = decodificar()(readFileSync("fixtures/chat-respuesta.sse"));
if (respuesta?.kind !== "answer") throw Error("Falta la grabación");
const { version } = foliar(respuesta)[0].evidencia;
const bloque = { id: "a9", titulo: "Artículo 9", versiones: [version] };
const titulo = "Asunto ficticio 024 · Alquiler de vivienda";
const cita = "«o de siete años si el arrendador fuese persona jurídica»";
const fuente = "Artículo 9 de la Ley 29/1994 · BOE";
const ruta = "/normas/BOE-A-1994-26003?bloque=a9&redaccion=2026-10-08&fijada=BOE-A-2026-20823#articulo";
const boe = "https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9";
const limite = "La cita no respalda la palabra “siempre”. Queda por revisar qué régimen corresponde.";
const pendientes = [
  "¿Cuándo se firmó el contrato y cuándo se puso la vivienda a disposición del arrendatario?",
  "¿De qué fechas son la notificación y el escrito?",
  "¿Qué fecha debe tomarse como referencia y por qué?",
  "¿Es el arrendador una persona física o jurídica?",
  "¿Se cumplen las condiciones de la prórroga?",
  "¿Hay alguna regla transitoria aplicable?",
];
const fechas = [
  ["Publicación", "2026-10-07", "7 de octubre de 2026"],
  ["Inicio de vigencia de la redacción", "2026-10-08", "8 de octubre de 2026"],
  ["Referencia de la grabación", "2026-12-12", "12 de diciembre de 2026"],
  ["Consolidación grabada", "2026-11-13", "13 de noviembre de 2026"],
  ["Actualización de la copia de la norma", "2026-12-14", "14 de diciembre de 2026"],
];
const credito = "Fuente: Agencia Estatal Boletín Oficial del Estado";
const advertencia =
  "La coincidencia se comprobó al cargar la portada. El enlace no garantiza que se conserve el texto.";
const descarga = "Descargar informe de muestra (TXT)";
const sinRuta = "No se pudo identificar esta redacción en la copia";

beforeEach(() => {
  entorno.tema = undefined;
  vi.resetAllMocks();
  vi.mocked(leerBloque).mockResolvedValue(bloque);
  vi.mocked(actualizacion).mockImplementation(async (id) => (id ? "2026-12-14" : "2026-12-31"));
});

test("los dos metadatos describen la copia disponible y conservan sus títulos", () => {
  const description =
    "Consulte la legislación consolidada disponible en la copia del BOE y compare redacciones de un artículo";
  expect(metadata).toEqual({ title: "Cotejo · Asistente jurídico con citas del BOE", description });
  expect(general).toEqual({
    title: { default: "Cotejo · Consulta jurídica", template: "%s · Cotejo" },
    description,
  });
});

async function documento(children: React.ReactNode) {
  const html = renderToStaticMarkup(await Raiz({ children }));
  return new DOMParser().parseFromString(html, "text/html");
}

test.each([
  [undefined, "claro"],
  ["inexistente", "claro"],
  ["oscuro", "oscuro"],
  ["sistema", "sistema"],
])("raíz, salto y preferencia con cookie %s", async (valor, tema) => {
  entorno.tema = valor;
  const doc = await documento(
    <>
      <SelectorTema />
      <main id="contenido">Contenido hijo</main>
    </>,
  );
  expect(doc.documentElement.lang).toBe("es");
  expect(doc.documentElement.dataset.tema).toBe(tema);
  expect(doc.documentElement.className).toBe("controles texto acceso");
  const salto = doc.body.firstElementChild;
  expect(salto?.outerHTML).toBe('<a class="saltar" href="#contenido">Saltar al contenido</a>');
  expect(doc.querySelector("select")?.value).toBe(tema);
  expect(doc.getElementById("contenido")?.textContent).toBe("Contenido hijo");
});

async function abrir(sello: string | undefined = "2026-12-14") {
  const lectura = vi.spyOn(ejemplo, "leerEjemplo");
  const pagina = await Portada();
  expect(lectura).toHaveBeenCalledTimes(1);
  expect(pagina.type).toBe(Publica);
  expect(pagina.props.sello).toBe(sello === "global" ? undefined : sello);
  const doc = await documento(await Publica(pagina.props));
  document.body.replaceChildren(...Array.from(doc.body.childNodes));
  const body = within(document.body);
  const main = body.getByRole("main");
  const vista = within(main);
  const formulario = vista.getByRole("search");
  expect(formulario.getAttribute("action")).toBe("/normas");
  expect(formulario.getAttribute("method")).toBe("get");
  expect(formulario.parentElement?.textContent).toMatch(
    /normas estatales y autonómicas.*cobertura es parcial.*título, número o año/i,
  );
  const q = vista.getByRole("searchbox", { name: "Título de la norma" });
  expect(["name", "minlength", "maxlength", "autocomplete"].map((k) => q.getAttribute(k))).toEqual([
    "q",
    "2",
    "170",
    "off",
  ]);
  expect(q.hasAttribute("required")).toBe(true);
  expect(within(formulario).getByRole("button", { name: "Buscar" }).getAttribute("type")).toBe(
    "submit",
  );
  expect(vista.getByRole("link", { name: "Abrir la mesa" }).getAttribute("href")).toBe("/mesa");
  return { main, vista, pie: body.getByRole("contentinfo") };
}

test("un avance seleccionable precede al visor, la ficha y los límites", async () => {
  const { main, vista, pie } = await abrir();
  expect(leerBloque).toHaveBeenCalledExactlyOnceWith("BOE-A-1994-26003", "a9");
  expect(pie.querySelector("time")?.dateTime).toBe("2026-12-14");
  const apertura = main.querySelector("header")!;
  const avance = within(apertura);
  expect(avance.getByRole("heading", { level: 1 }).textContent).toBe("¿Dónde lo dice la ley?");
  expect(avance.getByText("Alquiler de vivienda · Respuesta grabada")).toBeDefined();
  expect(avance.getByText(cita)).toBeDefined();
  // Al copiar la procedencia junto con la fecha no deben pegarse las dos palabras.
  expect(avance.getByText(fuente).parentElement?.textContent).toBe(
    "Artículo 9 de la Ley 29/1994 · BOE Referencia del 12 de diciembre de 2026",
  );
  expect(avance.getByText("12 de diciembre de 2026").getAttribute("datetime")).toBe("2026-12-12");
  expect(avance.getByText("Sin registro")).toBeDefined();
  expect(avance.getByRole("link", { name: "Ver un cotejo real" }).getAttribute("href")).toBe(
    "#ejemplo",
  );
  const visor = vista.getByRole("region", { name: "Ejemplo de cotejo" });
  expect(visor.id).toBe("ejemplo");
  expect(within(visor).getByRole("button", { name: "Ver una abstención" })).toBeDefined();
  expect(main.querySelectorAll("mark")).toHaveLength(1);
  expect(vista.getByText("Fecha de referencia · 12 de diciembre de 2026")).toBeDefined();
  const informe = vista.getByRole("region", { name: titulo });
  const base = vista.getByRole("heading", { name: "Cotejo y su base jurídica" });
  for (const [a, b] of [
    [apertura, visor],
    [visor, informe],
    [informe, base],
  ]) {
    expect(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  }
  expect(base.parentElement?.textContent).toMatch(
    /leer un pasaje.*comparar redacciones.*cobertura.*parcial.*interpretación.*jurisprudencia/i,
  );
  expect(enlaces).toHaveBeenCalledWith("Límites de la demostración", "/metodo", false);
  expect(enlaces).toHaveBeenCalledWith("Leer el borrador de privacidad", "/legal/privacidad", false);
  expect(vista.getByRole("link", { name: "Límites de la demostración" }).getAttribute("href")).toBe(
    "/metodo",
  );
  expect(vista.getByRole("link", { name: "Leer el borrador de privacidad" }).getAttribute("href")).toBe(
    "/legal/privacidad",
  );
});

function contenido(enlace: HTMLElement) {
  const prefijo = "data:text/plain;charset=utf-8,";
  const href = enlace.getAttribute("href")!;
  expect(enlace.getAttribute("download")).toBe("asunto-024-alquiler.txt");
  expect(href.startsWith(prefijo)).toBe(true);
  const texto = decodeURIComponent(href.slice(prefijo.length));
  expect(href).toBe(prefijo + encodeURIComponent(texto));
  return texto;
}

test("la sección y el TXT conservan el borrador, los límites, la procedencia y todas las dudas", async () => {
  const { vista } = await abrir();
  const region = vista.getByRole("region", { name: titulo });
  const ficha = within(region);
  const borrador = "«El contrato dura siempre siete años»";
  const disposicion = "Disposición de la redacción · BOE-A-2026-20823";
  const oficial = "Consultar el artículo en el BOE";
  const copia = "Abrir esta redacción en la copia";
  for (const texto of [
    titulo,
    "Borrador",
    borrador,
    "Cita literal",
    cita,
    limite,
    "Procedencia y fechas",
    fuente,
    disposicion,
    credito,
    advertencia,
    "Preguntas pendientes",
  ]) {
    expect(ficha.getByText(texto)).toBeDefined();
  }
  expect(ficha.getAllByRole("listitem").map((n) => n.textContent)).toEqual(pendientes);
  expect(Array.from(region.querySelectorAll("time"), (t) => [t.dateTime, t.textContent])).toEqual(
    fechas.map(([, iso, visible]) => [iso, visible]),
  );
  for (const [rotulo, , visible] of fechas) {
    expect(ficha.getByText(visible).parentElement?.textContent).toContain(rotulo);
  }
  expect(ficha.getByRole("link", { name: oficial }).getAttribute("href")).toBe(boe);
  expect(ficha.getByRole("link", { name: copia }).getAttribute("href")).toBe(ruta);
  expect(region.textContent).toContain(
    "Ejemplo fijo de la grabación. El informe se mantiene al explorar otras frases, versiones o la abstención.",
  );
  const texto = contenido(ficha.getByRole("link", { name: descarga }));
  const esperado = [
    titulo,
    "",
    "Borrador",
    borrador,
    "",
    "Cita literal",
    cita,
    "",
    limite,
    "",
    "Procedencia y fechas",
    fuente,
    disposicion,
    ...fechas.map(([rotulo, , visible]) => rotulo + " · " + visible),
    credito,
    oficial + " · " + boe,
    copia + " (ruta relativa) · " + ruta,
    advertencia,
    "",
    "Preguntas pendientes",
    ...pendientes.map((p) => "- " + p),
    "",
  ].join("\n");
  expect(Buffer.from(texto)).toEqual(Buffer.from(esperado));
});

test("sello nulo en la norma, con máximo global disponible", async () => {
  vi.mocked(actualizacion).mockImplementation(async (id) => (id ? null : "2026-12-31"));
  const { vista, pie } = await abrir("");
  expect(actualizacion).not.toHaveBeenCalledWith();
  expect(pie.textContent).toContain("Fecha de la copia no disponible");
  const informe = vista.getByRole("region", { name: titulo });
  expect(informe.textContent).toContain("Fecha de la copia no disponible");
  expect(informe.querySelectorAll("time")).toHaveLength(4);
  expect(contenido(vista.getByRole("link", { name: descarga }))).toContain(
    "Fecha de la copia no disponible",
  );
});

test("otra publicación impide fijar la ruta, pero se conserva la cita y su enlace oficial", async () => {
  vi.mocked(leerBloque).mockResolvedValue({
    ...bloque,
    versiones: [{ ...version, fechaPublicacion: "2026-10-06" }],
  });
  const { vista } = await abrir();
  const ficha = within(vista.getByRole("region", { name: titulo }));
  expect(ficha.getByText(sinRuta)).toBeDefined();
  expect(ficha.getByText(cita)).toBeDefined();
  expect(ficha.queryByRole("link", { name: /Abrir esta redacción/ })).toBeNull();
  expect(ficha.getByRole("link", { name: /Consultar el artículo/ }).getAttribute("href")).toBe(boe);
  expect(contenido(ficha.getByRole("link", { name: descarga }))).toContain(sinRuta);
});

test.each(["ausente", "rechazo", "inválida"])("alternativa con grabación %s", async (modo) => {
  if (modo === "rechazo") vi.mocked(leerBloque).mockRejectedValue(Error("Fallo de lectura"));
  if (modo === "ausente") vi.mocked(leerBloque).mockResolvedValue(undefined);
  if (modo === "inválida") {
    const real = await ejemplo.leerEjemplo();
    if (!real) throw Error();
    vi.spyOn(ejemplo, "leerEjemplo").mockResolvedValueOnce({ ...real, refDate: "2026-12-11" });
  }
  const { main, vista } = await abrir(modo === "inválida" ? "2026-12-14" : "global");
  expect(
    vista.getByText("Consulte una norma y compare sus redacciones en la copia del BOE"),
  ).toBeDefined();
  expect(main.querySelector("a[download]")).toBeNull();
  expect(vista.queryByText(cita)).toBeNull();
  expect(vista.queryByRole("region", { name: titulo })).toBeNull();
  expect(
    vista.queryByRole("link", { name: /Consultar el artículo en el BOE|Abrir esta redacción/ }),
  ).toBeNull();
  if (modo === "inválida") {
    expect(vista.getByText("El informe de muestra no está disponible.")).toBeDefined();
    expect(vista.getByRole("region", { name: "Ejemplo de cotejo" })).toBeDefined();
    expect(vista.getByRole("link", { name: "Ver un cotejo real" })).toBeDefined();
  } else {
    expect(vista.getByRole("link", { name: "Buscar normas" }).getAttribute("href")).toBe("/normas");
    expect(vista.getByRole("status").textContent).toBe(
      "No se pudo cargar el ejemplo. Puede buscar una norma o volver a intentarlo en unos instantes.",
    );
    expect(main.querySelector("#ejemplo")).toBeNull();
  }
});
