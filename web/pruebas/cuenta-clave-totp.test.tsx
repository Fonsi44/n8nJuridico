// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { Activity, StrictMode, Suspense } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  act,
  cleanup,
  configure,
  getConfig,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { encode } from "uqr";
import { ClaveTotp } from "../componentes/cuenta/ClaveTotp";

// El espía delega en el paquete real salvo durante la prueba de excepción.
vi.mock("uqr", { spy: true });
// Stryker incorpora el fuente de las pruebas al informe. Construir los datos en ejecución.
const dominio = ["example", "invalid"].join(".");
const correo = "ana+uno@" + dominio;
const otra = "l'ana@" + dominio;
const largo =
  "a".repeat(64) +
  "@" +
  "b".repeat(62) +
  "." +
  "c".repeat(62) +
  "." +
  "d".repeat(58) +
  ".test";
const cuentaEscapada = ["ana", "uno"].join("%2B") + "%40" + dominio;
const semilla = "AZ27".repeat(8);
const segunda = "BZ73".repeat(8);
const permutada = semilla[1] + semilla[0] + semilla.slice(2);
const distinta = semilla.slice(0, -1) + semilla[0];
const nombre = "Código QR para configurar el segundo factor";
const etiqueta = "Clave de configuración";
const escaneo = "Escanee el código QR para añadir esta cuenta";
const manual = "¿No puede escanear? Introduzca esta clave";
const aviso =
  "No se pudo generar el código QR. Introduzca la clave manualmente";
const marca = ["excepción interna", "de prueba"].join(" ");
const original = getConfig().getElementError;
const ubicacion = location.href;
const prohibido = vi.fn();
const portapapeles = Object.getOwnPropertyDescriptor(navigator, "clipboard");
const baliza = Object.getOwnPropertyDescriptor(navigator, "sendBeacon");
const comando = Object.getOwnPropertyDescriptor(document, "execCommand");
const foco = document.createElement("button");

beforeEach(() => {
  configure({ getElementError: () => Error("Estructura inesperada") });
  document.body.append(foco);
  foco.focus();
  prohibido.mockClear();
  vi.mocked(encode).mockClear();
  vi.stubGlobal("fetch", prohibido);
  vi.stubGlobal("WebSocket", prohibido);
  vi.stubGlobal("open", prohibido);
  vi.stubGlobal("EventSource", prohibido);
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: prohibido,
  });
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    value: prohibido,
  });
  vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(prohibido);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(prohibido);
  vi.spyOn(history, "pushState").mockImplementation(prohibido);
  vi.spyOn(history, "replaceState").mockImplementation(prohibido);
  for (const metodo of [
    "log",
    "warn",
    "info",
    "error",
    "debug",
    "trace",
  ] as const) {
    vi.spyOn(console, metodo).mockImplementation(prohibido);
  }
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { write: prohibido, writeText: prohibido },
  });
});

afterEach(() => {
  try {
    cleanup();
    expect(prohibido.mock.calls.length === 0).toBe(true);
    expect(location.href === ubicacion && document.activeElement === foco).toBe(
      true,
    );
    expect(localStorage.length + sessionStorage.length === 0).toBe(true);
  } finally {
    foco.remove();
    localStorage.clear();
    sessionStorage.clear();
    if (baliza) Object.defineProperty(navigator, "sendBeacon", baliza);
    else Reflect.deleteProperty(navigator, "sendBeacon");
    if (comando) Object.defineProperty(document, "execCommand", comando);
    else Reflect.deleteProperty(document, "execCommand");
    if (portapapeles)
      Object.defineProperty(navigator, "clipboard", portapapeles);
    else Reflect.deleteProperty(navigator, "clipboard");
    configure({ getElementError: original });
    vi.mocked(encode).mockReset();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});

function vista(c = correo, s = semilla) {
  return (
    <StrictMode>
      <ClaveTotp correo={c} semilla={s} />
    </StrictMode>
  );
}

function esperada(c: string, s: string) {
  const cuenta =
    c === correo
      ? cuentaEscapada
      : c === otra
        ? ["l", "ana"].join("%27") + "%40" + dominio
        : largo.replace("@", "%40");
  return (
    "otpauth://totp/Cotejo:" +
    cuenta +
    "?secret=" +
    s +
    "&issuer=Cotejo&algorithm=SHA1&digits=6&period=30"
  );
}

function sinFiltraciones(html: string) {
  for (const dato of [
    correo,
    otra,
    largo,
    dominio,
    "ana%2B",
    "l%27",
    semilla,
    segunda,
    permutada,
    distinta,
    "otpauth",
    "secret=",
    marca,
    "h1v1h-1z",
    "data:",
    "https:",
    "http:",
  ]) {
    expect(html.includes(dato)).toBe(false);
  }
}

function comprobarDom() {
  const copia = document.body.cloneNode(true) as HTMLElement;
  copia.querySelectorAll("code").forEach((n) => {
    n.textContent = "";
  });
  copia.querySelectorAll("svg path").forEach((n) => n.removeAttribute("d"));
  sinFiltraciones(copia.innerHTML);
  expect(
    document.querySelector(
      "a, input, img, title, canvas, [tabindex], [autofocus]",
    ) === null,
  ).toBe(true);
  expect(
    document.querySelectorAll("button").length === 1 &&
      document.activeElement === foco,
  ).toBe(true);
}

function reconstruir(d: string, lado: number) {
  const matriz = Array.from({ length: lado }, () =>
    Array<boolean>(lado).fill(false),
  );
  const piezas = [...d.matchAll(/M(\d+) (\d+)h1v1h-1z/g)];
  expect(piezas.map(([pieza]) => pieza).join("") === d).toBe(true);
  let previa = -1;
  for (const [pieza, columna, fila] of piezas) {
    const x = Number(columna),
      y = Number(fila);
    if (
      x >= lado ||
      y >= lado ||
      matriz[y][x] ||
      y * lado + x <= previa ||
      pieza !== `M${x} ${y}h1v1h-1z`
    )
      throw Error("Coordenadas inesperadas");
    matriz[y][x] = true;
    previa = y * lado + x;
  }
  return matriz;
}

function comprobarSvg(lado: number) {
  const svg = screen.getByRole("img", {
    name: nombre,
  }) as unknown as SVGSVGElement;
  expect(
    svg.localName === "svg" && svg.getAttribute("focusable") === "false",
  ).toBe(true);
  expect(svg.getAttribute("aria-label") === nombre).toBe(true);
  expect(svg.getAttribute("viewBox") === `0 0 ${lado} ${lado}`).toBe(true);
  expect(svg.getAttribute("width") === String(4 * lado)).toBe(true);
  expect(svg.style.maxWidth === "100%" && svg.style.height === "auto").toBe(
    true,
  );
  expect(
    svg.style.display === "block" && svg.style.marginInline === "auto",
  ).toBe(true);
  expect(svg.getAttribute("shape-rendering") === "crispEdges").toBe(true);
  expect([...svg.children].map((n) => n.localName).join() === "rect,path").toBe(
    true,
  );
  const [fondo, trazo] = svg.children;
  expect(
    fondo.getAttribute("width") === "100%" &&
      fondo.getAttribute("height") === "100%",
  ).toBe(true);
  expect(
    fondo.getAttribute("fill") === "var(--fondo-acceso, #fff)" &&
      trazo.getAttribute("fill") === "initial",
  ).toBe(true);
  expect(trazo.getAttribute("stroke") === "none").toBe(true);
  expect(
    svg.querySelector(
      "[transform], [opacity], [filter], [mask], [clip-path]",
    ) === null,
  ).toBe(true);
  return trazo.getAttribute("d") ?? "";
}

function comprobarMatriz(c: string, s: string) {
  const uri = esperada(c, s);
  const { size, data } = encode(uri, { ecc: "M", border: 4 });
  const sin = encode(uri, { ecc: "M", border: 0 });
  const mapa = reconstruir(comprobarSvg(size), size);
  expect(size === sin.size + 8).toBe(true);
  expect(
    mapa.every((fila, y) =>
      fila.every((v, x) => v === (sin.data[y - 4]?.[x - 4] ?? false)),
    ),
  ).toBe(true);
  const coincide = (control: boolean[][]) =>
    JSON.stringify(mapa) === JSON.stringify(control);
  expect(coincide(data)).toBe(true);
  expect(coincide(encode(uri).data)).toBe(false);
  expect(coincide(encode(uri, { ecc: "L", border: 4 }).data)).toBe(false);
  expect(
    coincide(
      encode(esperada(c, s === semilla ? segunda : semilla), {
        ecc: "M",
        border: 4,
      }).data,
    ),
  ).toBe(false);
  comprobarClave(s);
}

function comprobarClave(s: string) {
  const dd = screen.getByRole("definition", { name: etiqueta });
  expect(
    dd.style.margin === "0px" && dd.parentElement?.style.margin === "0px",
  ).toBe(true);
  expect(screen.getByLabelText(etiqueta) === dd && dd.textContent === s).toBe(
    true,
  );
  const codigo = dd.querySelector("code");
  expect(
    document.querySelectorAll("code").length === 1 && codigo?.textContent === s,
  ).toBe(true);
  expect(
    codigo?.style.userSelect === "all" &&
      codigo.style.overflowWrap === "anywhere",
  ).toBe(true);
  comprobarDom();
}

test("el mapa completo cambia con la cuenta y con la clave y conserva su margen", () => {
  const { rerender } = render(vista());
  comprobarMatriz(correo, semilla);
  rerender(vista(otra));
  comprobarMatriz(otra, semilla);
  rerender(vista(otra, segunda));
  comprobarMatriz(otra, segunda);
  rerender(vista(largo));
  comprobarMatriz(largo, semilla);
});

test("cada instancia conserva su orden de lectura, su nombre y su definición", () => {
  render(
    <StrictMode>
      {vista()}
      {vista(otra, segunda)}
    </StrictMode>,
  );
  const dibujos = screen.getAllByRole("img", { name: nombre });
  const definiciones = screen.getAllByRole("definition", { name: etiqueta });
  const terminos = screen.getAllByText(etiqueta);
  expect(terminos.length === 2 && terminos[0].id !== terminos[1].id).toBe(true);
  expect(dibujos.length === 2 && definiciones.length === 2).toBe(true);
  const orden = [...document.querySelectorAll("p, svg, dt, dd")];
  const instrucciones = screen.getAllByText(escaneo);
  const alternativas = screen.getAllByText(manual);
  for (const [i, valor] of [semilla, segunda].entries()) {
    const dt = terminos[i],
      dd = definiciones[i];
    expect(dt.id !== "" && dt.localName === "dt" && dd.localName === "dd").toBe(
      true,
    );
    expect(
      dt.parentElement?.matches("dl.cuenta-campo") &&
        dt.parentElement === dd.parentElement,
    ).toBe(true);
    expect(
      dd.getAttribute("aria-labelledby") === dt.id && dd.textContent === valor,
    ).toBe(true);
    expect(screen.getAllByLabelText(etiqueta)[i] === dd).toBe(true);
    const grupo = [instrucciones[i], dibujos[i], alternativas[i], dt, dd];
    expect(grupo.every((elemento, j) => orden[5 * i + j] === elemento)).toBe(
      true,
    );
  }
  expect(screen.queryByText(/aplicación autenticadora/i) === null).toBe(true);
  comprobarDom();
});

function sinDibujo() {
  expect(document.querySelector("svg, path, [role=img]") === null).toBe(true);
  expect(
    screen.queryByText(escaneo) === null && screen.queryByText(manual) === null,
  ).toBe(true);
  comprobarDom();
}

test("los datos inválidos no llegan al codificador y la base admite otro reto válido", () => {
  const { rerender } = render(vista());
  const anterior = document.querySelector("path")!;
  vi.mocked(encode).mockClear();
  for (const c of ["", "incorrecto", correo + "\n"]) {
    rerender(vista(c, segunda));
    sinDibujo();
    expect(
      !anterior.hasAttribute("d") &&
        screen.getByRole("alert").textContent === aviso,
    ).toBe(true);
    comprobarClave(segunda);
  }
  const clave = document.querySelector("code")!;
  rerender(vista(correo, semilla + "="));
  sinDibujo();
  expect(
    clave.textContent === "" && document.querySelector("code, dl") === null,
  ).toBe(true);
  expect(
    screen.getByRole("alert").textContent === "Configuración inválida",
  ).toBe(true);
  expect(vi.mocked(encode).mock.calls.length === 0).toBe(true);
  rerender(vista());
  comprobarMatriz(correo, semilla);
  expect(screen.queryByRole("alert") === null).toBe(true);
});

test("un fallo local retira el dibujo anterior y permite solo la entrada manual", () => {
  const { rerender } = render(vista());
  const anterior = document.querySelector("path")!;
  const codificar = vi.mocked(encode);
  codificar.mockClear();
  codificar.mockImplementation(() => {
    throw Error(marca);
  });
  rerender(vista(otra, segunda));
  sinDibujo();
  expect(codificar.mock.calls.length === 1).toBe(true);
  expect(
    !anterior.hasAttribute("d") &&
      screen.getByRole("alert").textContent === aviso,
  ).toBe(true);
  comprobarClave(segunda);
  codificar.mockReset();
  rerender(vista());
  comprobarMatriz(correo, semilla);
});

test("el servidor no genera credenciales ni trazado", () => {
  const html = renderToStaticMarkup(vista());
  sinFiltraciones(html);
  expect(
    !html.includes(" d=") && vi.mocked(encode).mock.calls.length === 0,
  ).toBe(true);
});

const espera = new Promise<never>(() => {});

function Hermano({ pausa }: { pausa: boolean }) {
  if (pausa) throw espera;
  return null;
}

function frontera(tipo: string, pausa: boolean, s = semilla, c = correo) {
  const reto = <ClaveTotp correo={c} semilla={s} />;
  return (
    <StrictMode>
      {tipo === "Suspense" ? (
        <Suspense fallback={null}>
          {reto}
          <Hermano pausa={pausa} />
        </Suspense>
      ) : (
        <Activity mode={pausa ? "hidden" : "visible"}>{reto}</Activity>
      )}
    </StrictMode>
  );
}

function salir() {
  act(() => {
    window.dispatchEvent(new Event("pagehide"));
  });
  act(() => {
    window.dispatchEvent(new Event("pageshow"));
  });
}

for (const tipo of ["Suspense", "Activity"]) {
  test(`${tipo} mantiene una escucha hasta desmontar durante la pausa`, () => {
    const altas = vi.spyOn(window, "addEventListener");
    const bajas = vi.spyOn(window, "removeEventListener");
    const { rerender, unmount } = render(frontera(tipo, false));
    for (const pausa of [true, false, true]) {
      rerender(frontera(tipo, pausa));
      const activas =
        altas.mock.calls.filter(([tipo]) => tipo === "pagehide").length -
        bajas.mock.calls.filter(([tipo]) => tipo === "pagehide").length;
      expect(activas === 1).toBe(true);
    }
    unmount();
    const instaladas = altas.mock.calls.filter(([tipo]) => tipo === "pagehide");
    const eliminadas = bajas.mock.calls.filter(([tipo]) => tipo === "pagehide");
    expect(
      instaladas.length === eliminadas.length &&
        instaladas.every(([, fn], i) => eliminadas[i][1] === fn),
    ).toBe(true);
  });

  test(`${tipo} permite reanudar el reto vigente sin salida`, () => {
    const { rerender } = render(frontera(tipo, false));
    const vacios = referencias();
    rerender(frontera(tipo, true));
    vacios();
    rerender(frontera(tipo, false));
    comprobarMatriz(correo, semilla);
  });

  test(`${tipo} no reactiva el reto descartado durante una pausa`, () => {
    const { rerender } = render(frontera(tipo, false));
    const vacios = referencias();
    rerender(frontera(tipo, true));
    vacios();
    vi.mocked(encode).mockClear();
    salir();
    for (const pausa of [false, false, true, false]) {
      rerender(frontera(tipo, pausa));
      vacios();
      expect(document.querySelector("code, svg") === null).toBe(true);
    }
    expect(vi.mocked(encode).mock.calls.length === 0).toBe(true);
    rerender(frontera(tipo, false, segunda));
    comprobarMatriz(correo, segunda);
  });
}

test.each(["visible", "Activity", "Suspense"])(
  "el descarte en %s persiste tras intervalos inválidos y cambios de correo",
  (tipo) => {
    const { rerender } = render(frontera(tipo, false));
    const { texto, atributo } = hojas();
    if (tipo !== "visible") rerender(frontera(tipo, true));
    salir();
    expect(texto.data === "" && atributo.value === "").toBe(true);
    vi.mocked(encode).mockClear();
    rerender(frontera(tipo, false, ""));
    rerender(frontera(tipo, false));
    expect(document.querySelector("code, svg") === null).toBe(true);
    rerender(frontera(tipo, false, semilla + "="));
    rerender(frontera(tipo, false, semilla, otra));
    expect(document.querySelector("code, svg") === null).toBe(true);
    expect(vi.mocked(encode).mock.calls.length === 0).toBe(true);
    rerender(frontera(tipo, false, segunda));
    comprobarMatriz(correo, segunda);
    rerender(frontera(tipo, false));
    expect(document.querySelector("code, svg") === null).toBe(true);
  },
);

test("cada descarte distingue la posición y el último símbolo de la clave", () => {
  const { rerender } = render(vista());
  salir();
  rerender(vista(correo, permutada));
  comprobarMatriz(correo, permutada);
  salir();
  rerender(vista(correo, distinta));
  comprobarMatriz(correo, distinta);
  for (const anterior of [semilla, permutada]) {
    rerender(vista(otra, anterior));
    expect(document.querySelector("code, svg") === null).toBe(true);
  }
});

test("el descarte se limita a las instancias presentes al salir", () => {
  const primera = render(vista());
  salir();
  primera.rerender(vista(correo, ""));
  const nueva = render(vista());
  const { texto, atributo } = hojas();
  primera.rerender(vista());
  expect(primera.container.querySelector("code, svg") === null).toBe(true);
  comprobarMatriz(correo, semilla);
  primera.rerender(vista(correo, segunda));
  expect(document.querySelectorAll("path[d]").length === 2).toBe(true);
  salir();
  expect(texto.data === "" && atributo.value === "").toBe(true);
  nueva.rerender(vista());
  primera.rerender(vista(correo, segunda));
  expect(document.querySelector("code, svg") === null).toBe(true);
});

test.each(["Activity", "Suspense"])(
  "%s conserva la alternativa manual tras un único intento fallido",
  (tipo) => {
    const codificar = vi.mocked(encode);
    codificar.mockImplementationOnce(() => {
      throw Error(marca);
    });
    const { rerender } = render(frontera(tipo, false));
    const texto = document.querySelector("code")?.firstChild;
    expect(texto?.textContent === semilla).toBe(true);
    rerender(frontera(tipo, true));
    expect(texto?.textContent === "").toBe(true);
    rerender(frontera(tipo, false));
    expect(codificar.mock.calls.length).toBe(1);
    sinDibujo();
    comprobarClave(semilla);
    expect(screen.getByRole("alert").textContent === aviso).toBe(true);
    const nueva = render(vista());
    expect(nueva.container.querySelector("path[d]") !== null).toBe(true);
    nueva.unmount();
    rerender(frontera(tipo, false, segunda));
    comprobarMatriz(correo, segunda);
  },
);

test("una salida visible descarta la clave aunque cambie el correo y admite otra clave", () => {
  const { rerender } = render(vista());
  salir();
  rerender(vista(otra));
  expect(document.querySelector("code, svg") === null).toBe(true);
  rerender(vista(otra, segunda));
  comprobarMatriz(otra, segunda);
});

function hojas() {
  const codigo = document.querySelector("code")!;
  const texto = codigo.firstChild;
  const atributo = document.querySelector("path")!.getAttributeNode("d");
  if (!(texto instanceof Text) || !atributo)
    throw Error("Faltan hojas del reto");
  expect(texto.data === semilla && !!atributo.value).toBe(true);
  return { codigo, texto, atributo };
}

test("una representación idéntica mantiene la clave y la geometría vigentes", () => {
  const { rerender } = render(vista());
  const { codigo, texto, atributo } = hojas();
  rerender(vista());
  expect(codigo.firstChild === texto && texto.textContent === semilla).toBe(
    true,
  );
  expect(
    atributo.value === document.querySelector("path")?.getAttribute("d") &&
      !!atributo.value,
  ).toBe(true);
  comprobarMatriz(correo, semilla);
});

test.each([
  "correo",
  "clave",
  "invalidar",
  "salir",
  "desmontar",
  "Activity",
  "Suspense",
])("vacía Text y Attr y los nodos observados al retirar por %s", (motivo) => {
  const pausa = motivo === "Activity" || motivo === "Suspense";
  const { rerender, unmount } = render(
    pausa ? frontera(motivo, false) : vista(),
  );
  const { codigo, texto, atributo } = hojas();
  const observador = new MutationObserver(() => {});
  observador.observe(document.body, { childList: true, subtree: true });
  try {
    if (pausa) rerender(frontera(motivo, true));
    else if (motivo === "desmontar") unmount();
    else if (motivo === "salir") salir();
    else if (motivo === "correo") rerender(vista(otra));
    else rerender(vista(correo, motivo === "clave" ? segunda : ""));
    const retirados = observador
      .takeRecords()
      .flatMap(({ target, removedNodes }) =>
        [...removedNodes].flatMap((n) =>
          target === codigo ? [n] : n.contains(codigo) ? [codigo] : [],
        ),
      );
    expect.soft(texto.textContent === "").toBe(true);
    expect.soft(atributo.value === "").toBe(true);
    expect(texto.parentNode === null && atributo.ownerElement === null).toBe(
      true,
    );
    expect(retirados.length > 0).toBe(true);
    expect(retirados.every((n) => n.textContent === "")).toBe(true);
  } finally {
    observador.disconnect();
  }
});

test("la retirada local respeta la otra instancia y la salida afecta a ambas", () => {
  const primera = render(vista());
  const anterior = referencias();
  const otraVista = render(vista(otra, segunda));
  const texto = otraVista.container.querySelector("code")!.firstChild;
  const d = otraVista.container.querySelector("path")!.getAttributeNode("d");
  primera.rerender(vista(correo, ""));
  anterior();
  expect(texto?.textContent === segunda && !!d?.value).toBe(true);
  primera.rerender(vista());
  const actual = referencias();
  salir();
  actual();
  expect(texto?.textContent === "" && d?.value === "").toBe(true);
  expect(document.querySelector("code, svg") === null).toBe(true);
});

function referencias() {
  const trazo = document.querySelector("path")!;
  const codigo = document.querySelector("code")!;
  expect(trazo.hasAttribute("d") && codigo.textContent === semilla).toBe(true);
  return () => {
    expect(!trazo.hasAttribute("d") && codigo.textContent === "").toBe(true);
  };
}

test("al salir vacía incluso los nodos retirados y equilibra las escuchas en modo estricto", () => {
  const altas = vi.spyOn(window, "addEventListener");
  const bajas = vi.spyOn(window, "removeEventListener");
  const { rerender, unmount } = render(vista());
  const vacios = referencias();
  act(() => {
    window.dispatchEvent(new Event("pagehide"));
    vacios();
  });
  const cambios = (llamadas: [string, ...unknown[]][]) =>
    llamadas.filter(([tipo]) => tipo === "pagehide").length;
  expect(cambios(altas.mock.calls) === cambios(bajas.mock.calls)).toBe(true);
  vacios();
  act(() => {
    window.dispatchEvent(new Event("pageshow"));
  });
  rerender(vista());
  vacios();
  sinDibujo();
  expect(document.querySelector("code") === null).toBe(true);
  unmount();
  const nueva = render(vista());
  const retirados = referencias();
  nueva.unmount();
  retirados();
  const instaladas = altas.mock.calls.filter(([tipo]) => tipo === "pagehide");
  const eliminadas = bajas.mock.calls.filter(([tipo]) => tipo === "pagehide");
  expect(instaladas.length > 0 && instaladas.length === eliminadas.length).toBe(
    true,
  );
  expect(instaladas.every(([, fn], i) => eliminadas[i][1] === fn)).toBe(true);
});

test("el montaje doble no reintenta un fallo inicial ni reactiva el reto descartado", () => {
  const codificar = vi.mocked(encode);
  codificar.mockImplementationOnce(() => {
    throw Error(marca);
  });
  const { rerender } = render(vista());
  rerender(vista());
  expect(codificar.mock.calls.length === 1).toBe(true);
  sinDibujo();
  expect(screen.getByRole("alert").textContent === aviso).toBe(true);
  comprobarClave(semilla);
  const clave = document.querySelector("code")!;
  act(() => {
    window.dispatchEvent(new Event("pagehide"));
    expect(clave.textContent === "").toBe(true);
  });
  act(() => {
    window.dispatchEvent(new Event("pageshow"));
  });
  rerender(vista());
  expect(document.querySelector("code, svg, [role=alert]") === null).toBe(true);
  expect(codificar.mock.calls.length === 1).toBe(true);
});

test("el fondo de acceso sigue siendo blanco en ambos temas", () => {
  const tokens = readFileSync("app/tokens.css", "utf8");
  expect(/--fondo-acceso:\s*#ffffff;/.test(tokens)).toBe(true);
});

test("sustituir el reto por una clave inválida limpia los dos nodos ya retirados", () => {
  const { rerender } = render(vista());
  const vacios = referencias();
  rerender(vista(correo, ""));
  vacios();
  sinDibujo();
  expect(document.querySelector("code") === null).toBe(true);
  const codificar = vi.mocked(encode);
  codificar.mockClear();
  rerender(vista(otra, segunda));
  expect(codificar.mock.calls.length === 1).toBe(true);
  comprobarMatriz(otra, segunda);
});
