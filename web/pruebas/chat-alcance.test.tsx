// @vitest-environment jsdom
import { StrictMode } from "react";
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Resultado } from "../componentes/chat/Resultado";
import { FechaCopia } from "../componentes/chat/FechaCopia";
import { Hoja } from "../componentes/chat/Folios";
import { decodificar } from "../lib/chat/flujo";
import { foliar } from "../lib/chat/folios";

const titulo = "Alcance de la consulta";
const cobertura =
  "Legislación consolidada del BOE disponible en la copia local. No incluye jurisprudencia.";
const aviso =
  "El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.";
const espera = "Actualizando la fecha de la copia…";
const sello = "2024-02-29";
const pedir = vi.fn<typeof fetch>();
const opciones = { timeout: 35_000 };

function grabacion(nombre: string) {
  const resultado = decodificar()(readFileSync("fixtures/chat-" + nombre + ".sse"));
  if (!resultado) throw Error(nombre);
  return resultado;
}

beforeEach(() => {
  pedir.mockReset().mockImplementation(async () => Response.json({ fecha: sello }));
  vi.stubGlobal("fetch", pedir);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test(
  "cada grabación conserva los avisos en orden y tiene su propio alcance visible",
  opciones,
  async () => {
    const datos = ["respuesta", "abstencion", "abstencion-auditoria"].map(grabacion);
    render(
      <>
        {datos.map((resultado, i) => (
          <Resultado
            key={i}
            turno={{ pregunta: "Pregunta " + i, resultado }}
            seleccionar={vi.fn()}
          />
        ))}
      </>,
    );
    const ids = new Set<string>();
    const articulos = screen.getAllByRole("article");
    expect(articulos).toHaveLength(3);
    for (const [i, articulo] of articulos.entries()) {
      const turno = within(articulo);
      const region = turno.getByRole("region", { name: titulo });
      const alcance = within(region);
      const h = alcance.getByRole("heading", { name: titulo, level: 3 });
      expect(h.id).toBeTruthy();
      expect(region.getAttribute("aria-labelledby")).toBe(h.id);
      expect(document.getElementById(h.id)).toBe(h);
      ids.add(h.id);
      expect(alcance.getByText(cobertura)).toBeTruthy();
      expect(
        alcance.getByText("Las fechas de copia se consultan al mostrar el turno."),
      ).toBeTruthy();
      const avisos = turno.getByRole("heading", {
        name: "Avisos de la consulta",
      }).parentElement!;
      expect(Array.from(avisos.querySelectorAll("p"), (p) => p.textContent)).toEqual(
        datos[i].notices,
      );
      expect(avisos.contains(turno.getByText(aviso))).toBe(true);
      const resultado = datos[i];
      if (resultado.kind === "answer") {
        expect(alcance.getByText(resultado.evidence[0].norma.id)).toBeTruthy();
      } else {
        expect(turno.getByText(resultado.message)).toBeTruthy();
        expect(
          turno.getByRole("heading", {
            name:
              resultado.reason === "auditoria"
                ? "La respuesta no superó el cotejo"
                : "Sin evidencia suficiente",
          }),
        ).toBeTruthy();
        expect(turno.getByText("Qué se buscó")).toBeTruthy();
        expect(turno.queryByRole("button", { name: "Reformular" })).toBeNull();
        expect(alcance.getByRole("link", { name: resultado.candidates[0].titulo })).toBeTruthy();
      }
      expect(await alcance.findByText("29 de febrero de 2024")).toBe(turno.getByRole("time"));
      expect(articulo.querySelectorAll(".fuente")).toHaveLength(1);
    }
    expect(ids.size).toBe(3);
  },
);

function rutas() {
  return pedir.mock.calls.map(([url, init]) => [init?.method ?? "GET", url]);
}

test("solo cita las normas de folios válidos, por primera aparición", opciones, async () => {
  const resultado = grabacion("respuesta");
  if (resultado.kind !== "answer") throw Error();
  const base = resultado.evidence[0];
  const ids = ["BOE-A-2000-3", "BOE-A-2000-1"];
  resultado.evidence = [...ids, ids[0], "BOE-A-2000-4", "BOE-A-2000-5"].map((id, i) => ({
    ...base,
    ref: "E" + (i + 1),
    norma: { ...base.norma, id },
    block: { ...base.block, normaId: id },
    version: { ...base.version, idNorma: "BOE-A-2026-20823" },
  }));
  resultado.audit.sentences = [
    { kind: "ok", text: "Texto [E2] [E1] [E3]", refs: ["E2", "E1", "E3"] },
    { kind: "removed", text: "Retirada [E4]", reason: "no_vigente" },
  ];
  resultado.notices = ["Primero", "Segundo"];
  const seleccionar = vi.fn();
  pedir.mockResolvedValueOnce(Response.json({ fecha: "2023-02-01" }));
  render(
    <Resultado turno={{ pregunta: "Prueba", resultado, gasto: "0,02 €" }} seleccionar={seleccionar}>
      <span>Hijo</span>
    </Resultado>,
  );
  const region = screen.getByRole("region", { name: titulo });
  const alcance = within(region);
  expect(alcance.getByRole("heading", { name: "Normas citadas", level: 4 })).toBeTruthy();
  expect(alcance.getAllByText(/^BOE-A-/).map((p) => p.textContent)).toEqual(ids);
  expect(alcance.getByText(aviso)).toBe(screen.getByText(aviso));
  expect(screen.getByText("Primero").nextElementSibling?.textContent).toBe("Segundo");
  expect(screen.getByText("Gasto de la consulta · 0,02 €")).toBeTruthy();
  expect(screen.getByText("Hijo")).toBeTruthy();
  await alcance.findByText("29 de febrero de 2024");
  expect(alcance.getByText(ids[0]).parentElement?.querySelector("time")?.dateTime).toBe(
    "2023-02-01",
  );
  expect(alcance.getByText(ids[1]).parentElement?.querySelector("time")?.dateTime).toBe(sello);
  expect(document.querySelectorAll(".fuente")).toHaveLength(2);
  for (const numero of [1, 2]) {
    fireEvent.click(
      screen.getByRole("button", {
        name: new RegExp("Consultar folio F" + numero),
      }),
    );
    expect(seleccionar).toHaveBeenLastCalledWith(
      expect.objectContaining({ numero }),
      foliar(resultado),
    );
  }
  expect(rutas()).toEqual(ids.map((id) => ["GET", "/api/copia/" + id]));
});

test.each([true, false])("candidatas en orden, intentos %s", opciones, async (intentos) => {
  const resultado = grabacion("abstencion");
  if (resultado.kind !== "abstention") throw Error();
  const a = resultado.candidates[0];
  const b = { ...a, id: "BOE-A-1990-1", titulo: "Segunda norma" };
  resultado.candidates = [a, b, { ...a, titulo: "Repetida" }];
  resultado.notices = [];
  if (!intentos) resultado.tried = [];
  const escribir = vi.fn();
  const pregunta = "¿Puedo reformular?";
  render(<Resultado turno={{ pregunta, resultado }} seleccionar={vi.fn()} escribir={escribir} />);
  const region = screen.getByRole("region", { name: titulo });
  const alcance = within(region);
  expect(alcance.getByRole("heading", { name: "Normas candidatas", level: 4 })).toBeTruthy();
  expect(alcance.queryByText("Normas citadas")).toBeNull();
  expect(alcance.getByText(aviso)).toBe(screen.getByText(aviso));
  expect(screen.queryByText("Avisos de la consulta")).toBeNull();
  expect(region.contains(screen.getByText("Sin evidencia suficiente"))).toBe(false);
  expect(region.contains(screen.getByText(resultado.message))).toBe(false);
  expect(Boolean(screen.queryByText("Qué se buscó"))).toBe(intentos);
  if (intentos) {
    expect(region.contains(screen.getByText("Qué se buscó"))).toBe(false);
    expect(screen.getAllByRole("listitem", { hidden: true }).map((li) => li.textContent)).toEqual(
      resultado.tried.map((t) => "BOE · " + t.terms),
    );
  }
  const enlaces = alcance.getAllByRole("link");
  expect(enlaces).toHaveLength(2);
  for (const [i, n] of [a, b].entries()) {
    expect(alcance.getByRole("link", { name: n.titulo })).toBe(enlaces[i]);
    expect(enlaces[i].getAttribute("href")).toBe("/normas/" + n.id);
    await within(enlaces[i].parentElement!).findByText("29 de febrero de 2024");
  }
  expect(document.querySelectorAll(".fuente")).toHaveLength(2);
  const boton = screen.getByRole("button", { name: "Reformular" });
  expect(region.contains(boton)).toBe(false);
  fireEvent.click(boton);
  expect(escribir).toHaveBeenCalledWith(pregunta);
  expect(rutas()).toEqual([a, b].map((n) => ["GET", "/api/copia/" + n.id]));
});

test.each([
  ["fuente_no_disponible", "Fuente no disponible"],
  ["llm_no_disponible", "Servicio de respuesta no disponible"],
  ["presupuesto", "Límite de consulta alcanzado"],
  ["fecha_por_precisar", "Falta precisar la fecha"],
] as const)("sin búsqueda por %s", opciones, async (reason, motivo) => {
  const datos = grabacion("abstencion");
  if (datos.kind !== "abstention") throw Error();
  const resultado = {
    ...datos,
    reason,
    message: "Consulta interrumpida",
    candidates: [],
    tried: [],
    causaTecnica: "privada",
  };
  render(<Resultado turno={{ pregunta: "Prueba", resultado }} seleccionar={vi.fn()} />);
  expect(screen.getByRole("heading", { name: motivo })).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/busc|privada|Normas candidatas|Normas citadas/i);
  const alcance = within(screen.getByRole("region", { name: titulo }));
  expect(
    alcance.getByText(
      "Sin norma identificada. La fecha más reciente de la copia del BOE no acredita que todas sus normas estén actualizadas.",
    ),
  ).toBeTruthy();
  await alcance.findByText("29 de febrero de 2024");
  expect(rutas()).toEqual([["GET", "/api/copia"]]);
});

test.each(["null", "imposible", "503", "red", "json"])(
  "ausencia explícita ante %s",
  opciones,
  async (caso) => {
    if (caso === "red") pedir.mockRejectedValueOnce(Error("privado"));
    else
      pedir.mockResolvedValueOnce(
        caso === "json"
          ? new Response("{")
          : Response.json(
              {
                fecha: caso === "null" ? null : caso === "503" ? sello : "2025-02-29",
              },
              { status: caso === "503" ? 503 : 200 },
            ),
      );
    render(<FechaCopia id="A/B ?" />);
    expect(screen.getByText(espera)).toBeTruthy();
    const fuente = await screen.findByText(/Fecha de la copia no disponible/);
    expect(fuente.textContent).toContain("Fuente: Agencia Estatal Boletín Oficial del Estado");
    expect(document.querySelector("time")).toBeNull();
    expect(rutas()).toEqual([["GET", "/api/copia/A%2FB%20%3F"]]);
  },
);

test(
  "al volver a A no recupera el sello anterior y aborta B incluso leyendo JSON",
  opciones,
  async () => {
    const json = Promise.withResolvers<unknown>();
    const b = Response.json({});
    const leer = vi.spyOn(b, "json").mockReturnValue(json.promise);
    const nueva = Promise.withResolvers<Response>();
    pedir
      .mockResolvedValueOnce(Response.json({ fecha: "2020-01-01" }))
      .mockResolvedValueOnce(b)
      .mockReturnValueOnce(nueva.promise);
    const vista = render(<FechaCopia id="A" />);
    await screen.findByText("1 de enero de 2020");
    await act(async () => vista.rerender(<FechaCopia id="B" />));
    expect(leer).toHaveBeenCalledOnce();
    expect(screen.getByText(espera)).toBeTruthy();
    vista.rerender(<FechaCopia id="A" />);
    expect(screen.getByText(espera)).toBeTruthy();
    expect(pedir.mock.calls[1][1]?.signal?.aborted).toBe(true);
    await act(async () => nueva.resolve(Response.json({ fecha: sello })));
    await act(async () => json.resolve({ fecha: "2022-10-10" }));
    expect(screen.getByText("29 de febrero de 2024").getAttribute("datetime")).toBe(sello);
    expect(rutas()).toEqual(["A", "B", "A"].map((id) => ["GET", "/api/copia/" + id]));
  },
);

test("descarta HTTP tardío de la primera A y aborta al desmontar", opciones, async () => {
  const vieja = Promise.withResolvers<Response>();
  const nueva = Promise.withResolvers<Response>();
  pedir
    .mockReturnValueOnce(vieja.promise)
    .mockReturnValueOnce(nueva.promise)
    .mockReturnValueOnce(nueva.promise);
  const vista = render(<FechaCopia id="A" />);
  vista.rerender(<FechaCopia id="B" />);
  vista.rerender(<FechaCopia id="A" />);
  const r = Response.json({ fecha: sello });
  const leer = vi.spyOn(r, "json");
  await act(async () => vieja.resolve(r));
  expect(leer).not.toHaveBeenCalled();
  expect(screen.getByText(espera)).toBeTruthy();
  vista.unmount();
  expect(pedir.mock.calls.map(([, init]) => init?.signal?.aborted)).toEqual([true, true, true]);
  await act(async () => nueva.reject(Error("cancelada")));
  expect(document.body.textContent).toBe("");
  expect(rutas()).toEqual(["A", "B", "A"].map((id) => ["GET", "/api/copia/" + id]));
});

test("el cambio de folio lee la copia de su norma sin reenviar la consulta", opciones, async () => {
  const [primero] = foliar(grabacion("respuesta"));
  const { evidencia } = primero;
  const id = "BOE-A-2000-2";
  const segundo = {
    numero: 2,
    evidencia: {
      ...evidencia,
      norma: { ...evidencia.norma, id },
      block: { ...evidencia.block, normaId: id },
    },
  };
  const anterior = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
  try {
    pedir.mockImplementation(async (url) =>
      String(url).startsWith("/api/normas/")
        ? Response.json({})
        : Response.json({ fecha: String(url).endsWith(id) ? null : sello }),
    );
    const vista = render(<Hoja folio={primero} />);
    const time = await screen.findByText("29 de febrero de 2024");
    expect(time.getAttribute("datetime")).toBe(sello);
    expect([evidencia.refDate, evidencia.version.fechaVigencia]).not.toContain(sello);
    expect(screen.getByText("12 de diciembre de 2026")).toBeTruthy();
    expect(screen.getByText("8 de octubre de 2026")).toBeTruthy();
    vista.rerender(<Hoja folio={segundo} />);
    expect(screen.getByText(espera)).toBeTruthy();
    await screen.findByText(/Fecha de la copia no disponible/);
    expect(document.querySelector("time")).toBeNull();
    expect(rutas().filter(([, url]) => !String(url).startsWith("/api/normas/"))).toEqual([
      ["GET", "/api/copia/" + evidencia.norma.id],
      ["GET", "/api/copia/" + id],
    ]);
  } finally {
    if (anterior) Object.defineProperty(HTMLElement.prototype, "scrollIntoView", anterior);
    else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  }
});

test(
  "el rechazo de un efecto cancelado no borra el sello del efecto activo",
  opciones,
  async () => {
    const pendiente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(pendiente.promise);
    render(
      <StrictMode>
        <FechaCopia id="A" />
      </StrictMode>,
    );
    await screen.findByText("29 de febrero de 2024");
    expect(pedir.mock.calls.map(([, init]) => init?.signal?.aborted)).toEqual([true, false]);
    await act(async () => pendiente.reject(new DOMException("Cancelada", "AbortError")));
    expect(screen.getByText("29 de febrero de 2024").getAttribute("datetime")).toBe(sello);
    expect(rutas()).toEqual([
      ["GET", "/api/copia/A"],
      ["GET", "/api/copia/A"],
    ]);
  },
);
