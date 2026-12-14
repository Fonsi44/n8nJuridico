// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { cuerpo } from "../lib/http";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import * as jsx from "react/jsx-runtime";
import ts from "typescript";
import { Conflictos } from "../componentes/clientes/Conflictos";
import { FichaAsunto } from "../componentes/expedientes/FichaAsunto";
import { HorasAsunto } from "../componentes/despacho/HorasAsunto";
import type { Expediente } from "../lib/expedientes/contrato";

const expediente: Expediente = {
  id: crypto.randomUUID(),
  acceso: crypto.randomUUID(),
  compartido: true,
  propio: true,
  nombre: "Ejemplo",
  despacho: "Prueba",
  participantes: [],
  notas: [],
  tareas: [],
  guardados: [],
  actividad: [],
};
const { id, acceso, compartido } = expediente;
const alcance = { accesoEsperado: acceso, compartidoEsperado: compartido };
const url = "/api/expedientes/" + id + "/horas";
const leer = vi.fn(() => expediente);
const Asunto = () => null;

// Vitest en jsdom no resuelve los alias @/ de Next. Ejecutamos la página real
// con sus dependencias de servidor sustituidas en memoria.
function cargarPagina(): typeof import("../app/expedientes/[id]/page").default {
  const fuentes: Record<string, unknown> = {
    "react/jsx-runtime": jsx,
    "../../../componentes/expedientes/FichaAsunto": { FichaAsunto },
    "../../../componentes/expedientes/Asunto": { Asunto },
    "../../../componentes/clientes/Conflictos": { Conflictos },
    "../../../componentes/despacho/HorasAsunto": { HorasAsunto },
    "../../../lib/expedientes/api": {
      paginaPrivada: (asunto: string, mostrar: (cuenta: string) => unknown) => {
        expect(asunto).toBe(id);
        return mostrar("autorizada");
      },
    },
    "../../../lib/expedientes/lectura": { leerExpediente: leer },
    "../../../lib/mesa": { perfilDe: vi.fn() },
    "@/lib/clientes/registro": { contarClientes: vi.fn() },
    "@/lib/clientes/contactos": { fuentesVisibles: vi.fn() },
    "@/lib/correo/contrato": { servicioCorreo: { options: [] } },
    "@/lib/salidas/agenda": { opcionesAgendaDe: vi.fn() },
    "@/config/motor": { motorDisponible: vi.fn() },
    "@/lib/documentos": {
      repositorioDocumentos: () => ({ listar: vi.fn(), listarCorreos: vi.fn() }),
    },
    "@/lib/documentos/formatos": { limiteMB: vi.fn() },
    "@/lib/integraciones/activas": { integracionActiva: vi.fn() },
  };
  const archivo = "app/expedientes/[id]/page.tsx";
  const { outputText } = ts.transpileModule(readFileSync(archivo, "utf8"), {
    fileName: archivo,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  });
  return runInNewContext(outputText + "\nexports.default", {
    exports: {},
    process: { env: {} },
    require: (ruta: string) => fuentes[ruta],
  });
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const panel = () => within(screen.getByRole("region", { name: "Registro de horas" }));
const horas = "Horas y minuta";
const boton = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const campo = (nombre: string) => screen.getByLabelText<HTMLInputElement>(nombre);
const editar = (nombre: string, value: string) =>
  fireEvent.change(campo(nombre), { target: { value } });
const pulsar = (nombre: string) => fireEvent.click(boton(nombre));
const responder = (datos: unknown) => Response.json(datos);
const datos = { ...alcance, partes: [] };

test(
  "la página conserva los tres paneles y el foco de conflictos al consultar horas",
  { timeout: 35_000 },
  async () => {
    const pendiente = Promise.withResolvers<Response>();
    const pedir = vi.fn(() => pendiente.promise);
    vi.stubGlobal("fetch", pedir);
    const Pagina = cargarPagina();
    const pagina = await Pagina({ params: Promise.resolve({ id }) });
    expect(leer).toHaveBeenCalledWith("autorizada", id);
    const paneles = pagina.props.children;
    expect(paneles.map((p: React.ReactElement) => p.type)).toEqual([
      FichaAsunto,
      Conflictos,
      Asunto,
      HorasAsunto,
    ]);
    expect(paneles.map((p: React.ReactElement) => p.key)).toEqual([
      "ficha-" + id,
      "conflictos-" + id,
      id,
      "horas-" + id,
    ]);
    expect(paneles[3].props.expediente).toBe(expediente);
    render(pagina);
    const abrir = boton(horas);
    expect(panel().queryByRole("status")).toBeNull();
    expect(screen.queryByText("Recargar horas")).toBeNull();
    expect(abrir.getAttribute("aria-expanded")).toBe("false");
    pulsar("Comprobar conflicto");
    editar("Nombre", "Ejemplo");
    const nombre = campo("Nombre");
    const aviso = screen.getByText(/El historial de clientes retirados/);
    expect(pedir).not.toHaveBeenCalled();
    abrir.focus();
    fireEvent.keyDown(abrir, { key: "Enter" });
    // jsdom no sintetiza el clic nativo de Enter.
    fireEvent.click(abrir, { detail: 0 });
    expect(document.activeElement).toBe(abrir);
    expect(abrir.getAttribute("aria-expanded")).toBe("true");
    expect(pedir).toHaveBeenCalledTimes(1);
    expect(pedir).toHaveBeenCalledWith(url, expect.objectContaining({ cache: "no-store" }));
    expect(panel().getByRole("status").textContent).toBeTruthy();
    nombre.focus();
    await act(async () => pendiente.resolve(responder(datos)));
    expect(screen.getByText("Solo se muestran sus horas de este asunto")).toBeTruthy();
    expect(document.activeElement).toBe(nombre);
    pulsar(horas);
    expect(abrir.getAttribute("aria-expanded")).toBe("false");
    expect(campo("Nombre")).toBe(nombre);
    expect(nombre.value).toBe("Ejemplo");
    expect(screen.getByText(/El historial de clientes retirados/)).toBe(aviso);
    expect(screen.getByText(/Solo se cotejan/)).toBeTruthy();
    expect(screen.getByText("Revisión interna necesaria")).toBeTruthy();
  },
);

const fila = {
  id: crypto.randomUUID(),
  concepto: "Sesión",
  fecha: "2026-03-04",
  tarifaCentimosHora: 1230,
  segundos: 65,
};
const manual = {
  ...fila,
  version: crypto.randomUUID(),
  modalidad: "manual",
  inicio: null,
  fin: null,
};
const inicio = "2026-03-04T10:00:00.000Z";
const activo = {
  ...manual,
  id: crypto.randomUUID(),
  concepto: "Consulta",
  modalidad: "cronometro",
  inicio,
  segundos: null,
};
const otra = {
  ...fila,
  id: crypto.randomUUID(),
  concepto: "Estudio",
  segundos: 120,
  tarifaCentimosHora: 5,
};
const cerrado = {
  ...otra,
  version: crypto.randomUUID(),
  modalidad: "cronometro",
  inicio,
  fin: "2026-03-04T10:02:00.000Z",
};
const lista = { ...alcance, partes: [manual, activo, cerrado] };
const alerta = () => panel().getByRole("alert").textContent;
const sinVista = () => expect(screen.queryByText("Confirmar y descargar")).toBeNull();
const sinDatos = () => {
  sinVista();
  expect(panel().queryAllByText(/Sesión|Consulta|Estudio/)).toHaveLength(0);
  expect(panel().queryByLabelText("Concepto")).toBeNull();
  expect(panel().queryByRole("checkbox")).toBeNull();
};

function montar(props = expediente) {
  const pedir = vi.fn();
  vi.stubGlobal("fetch", pedir);
  return { pedir, ...render(<HorasAsunto expediente={props} />) };
}
async function clic(nombre: string) {
  await act(async () => {
    pulsar(nombre);
  });
}

test.each([{ acceso: crypto.randomUUID() }, { compartido: false }, { id: crypto.randomUUID() }])(
  "descarta la petición pendiente al variar %o",
  { timeout: 35_000 },
  async (cambio) => {
    const { pedir, rerender } = montar();
    const pendiente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(pendiente.promise);
    pulsar(horas);
    rerender(<HorasAsunto expediente={{ ...expediente, ...cambio }} />);
    expect(boton(horas).getAttribute("aria-expanded")).toBe("false");
    expect(pedir.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => pendiente.resolve(responder(lista)));
    sinDatos();
  },
);

test.each([{ accesoEsperado: crypto.randomUUID() }, { compartidoEsperado: false }])(
  "bloquea un GET con alcance distinto %o aun sin cambiar props",
  { timeout: 35_000 },
  async (cambio) => {
    const { pedir } = montar();
    pedir.mockResolvedValueOnce(responder({ ...lista, ...cambio }));
    await clic(horas);
    expect(alerta()).toContain("Recargue la ficha del asunto");
    sinDatos();
    expect(pedir).toHaveBeenCalledTimes(1);
    expect(pedir.mock.calls[0][1].body).toBeUndefined();
  },
);

test.each([
  { ...manual, segundos: null },
  { ...manual, segundos: 0 },
  { ...manual, inicio },
  { ...manual, fin: inicio },
  { ...manual, id: "x" },
  { ...manual, version: "x" },
  { ...manual, concepto: "" },
  { ...manual, fecha: "2026-02-29" },
  { ...manual, tarifaCentimosHora: -1 },
  { ...activo, inicio: "ayer" },
  { ...activo, segundos: 5 },
  { ...activo, fin: inicio },
  { ...cerrado, fin: "hoy" },
  { ...cerrado, segundos: -1 },
  { ...cerrado, modalidad: "manual" },
])("rechaza el parte inválido %# y permite recargar", { timeout: 35_000 }, async (parte) => {
  const { pedir } = montar();
  pedir
    .mockResolvedValueOnce(responder({ ...datos, partes: [parte] }))
    .mockResolvedValueOnce(responder(datos));
  await clic(horas);
  expect(alerta()).toMatch(/intentarlo/);
  sinDatos();
  await clic("Recargar horas");
  expect(panel().queryByRole("alert")).toBeNull();
  expect(screen.getByText("Solo se muestran sus horas de este asunto")).toBeTruthy();
});

const iniciar = "Iniciar cronómetro";
const detener = "Detener cronómetro";
const guardar = "Guardar parte manual";
const tarifa = "Tarifa por hora en euros";
const duracion = "Duración en segundos";
const concepto = "  Ejemplo  ";
const campos = { concepto, tarifa: "12,30" };
const entrada = { ...campos, accion: "manual", fecha: fila.fecha, segundos: 65 };
function rellenar() {
  editar("Concepto", concepto);
  editar(tarifa, campos.tarifa);
  editar("Fecha", fila.fecha);
  editar(duracion, "65");
}
function post(pedir: ReturnType<typeof vi.fn>, i: number, cuerpo: object) {
  const [ruta, opciones] = pedir.mock.calls[i];
  expect(ruta).toBe(url);
  expect(opciones.method).toBe("POST");
  expect(opciones.headers).toEqual({ "Content-Type": "application/json" });
  expect(JSON.parse(opciones.body)).toEqual({ ...alcance, ...cuerpo });
}
async function abrir(con = lista) {
  const montaje = montar();
  montaje.pedir.mockResolvedValueOnce(responder(con));
  await clic(horas);
  return montaje;
}
test(
  "valida los datos civiles, concepto, tarifa textual y segundos antes de dar de alta",
  { timeout: 35_000 },
  async () => {
    const { pedir } = await abrir();
    expect(campo(tarifa).value).toBe("");
    expect(campo(tarifa).type).toBe("text");
    expect(campo("Concepto").maxLength).toBe(120);
    expect(campo("Concepto").form?.getAttribute("autocomplete")).toBe("off");
    for (const [label, valor] of [
      [tarifa, "12.30"],
      [tarifa, "12,300"],
      [tarifa, "12345678"],
      [tarifa, ""],
      ["Concepto", " "],
      ["Concepto", "a".repeat(121)],
      ["Fecha", "2025-02-29"],
      [duracion, "0"],
      [duracion, "-1"],
      [duracion, "1.5"],
      [duracion, "1e2"],
    ]) {
      rellenar();
      editar(label, valor);
      await clic(guardar);
      expect(alerta()).toMatch(/inválidos/);
    }
    expect(pedir).toHaveBeenCalledTimes(1);
  },
);

test(
  "evita dos altas, deduplica tras red, renueva al editar y tras el éxito y relee",
  { timeout: 35_000 },
  async () => {
    const { pedir } = await abrir({ ...lista, partes: [] });
    rellenar();
    const pendiente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(pendiente.promise);
    expect(fireEvent.submit(campo("Concepto").form!)).toBe(false);
    expect(boton(iniciar).getAttribute("aria-disabled")).toBe("false");
    const control = boton(guardar);
    control.focus();
    act(() => {
      control.click();
      control.click();
    });
    expect(document.activeElement).toBe(control);
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(panel().getByRole("status").textContent).toBeTruthy();
    const operacionId = JSON.parse(pedir.mock.calls[1][1].body).operacionId;
    expect(operacionId).toMatch(/^[a-f0-9-]{36}$/);
    post(pedir, 1, { ...entrada, operacionId });
    await act(async () => pendiente.reject(new Error("privado")));
    expect(alerta()).toMatch(/intentarlo/);
    expect(alerta()).not.toContain("privado");
    pedir.mockRejectedValueOnce(new Error());
    await clic(guardar);
    post(pedir, 2, { ...entrada, operacionId });
    editar("Concepto", "Otro");
    editar("Concepto", concepto);
    pedir
      .mockResolvedValueOnce(responder({ parte: manual }))
      .mockResolvedValueOnce(responder(lista));
    await clic(guardar);
    const nuevo = JSON.parse(pedir.mock.calls[3][1].body).operacionId;
    expect(nuevo).not.toBe(operacionId);
    post(pedir, 3, { ...entrada, operacionId: nuevo });
    expect(pedir).toHaveBeenNthCalledWith(5, url, expect.objectContaining({ cache: "no-store" }));
    expect(panel().queryByRole("alert")).toBeNull();
    expect(campo("Concepto").value).toBe("");
    expect(campo(tarifa).value).toBe("");
    rellenar();
    pedir.mockResolvedValueOnce(responder({ parte: {} }));
    await clic(guardar);
    expect(JSON.parse(pedir.mock.calls[5][1].body).operacionId).not.toBe(nuevo);
    expect(alerta()).toMatch(/intentarlo/);
    expect(pedir).toHaveBeenCalledTimes(6);
  },
);

test(
  "inicia, restaura y detiene usando solo el reloj del servidor y libera el intervalo",
  { timeout: 35_000 },
  async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.parse(inicio) + 75000);
    const { pedir, unmount } = await abrir({ ...lista, partes: [] });
    editar("Concepto", concepto);
    editar(tarifa, campos.tarifa);
    pedir
      .mockResolvedValueOnce(responder({ parte: activo }))
      .mockResolvedValueOnce(responder(lista));
    await clic(iniciar);
    post(pedir, 1, {
      accion: "iniciar",
      operacionId: expect.stringMatching(/^[a-f0-9-]{36}$/),
      ...campos,
    });
    expect(boton(iniciar).disabled).toBe(true);
    expect(boton(iniciar).getAttribute("aria-disabled")).toBe("true");
    await clic(iniciar);
    expect(pedir).toHaveBeenCalledTimes(3);
    const reloj = screen.getByText("1 min 15 s");
    expect(reloj.closest('[aria-live], [role="status"]')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(reloj.textContent).toBe("1 min 16 s");
    await clic(horas);
    expect(panel().queryByRole("status")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    pedir.mockResolvedValueOnce(responder(lista));
    await clic(horas);
    expect(screen.getByText("1 min 16 s")).toBeTruthy();
    pedir
      .mockResolvedValueOnce(responder({ parte: cerrado }))
      .mockResolvedValueOnce(responder({ ...datos, partes: [manual] }));
    await clic(detener);
    post(pedir, 4, { accion: "detener", id: activo.id, version: activo.version });
    expect(pedir).toHaveBeenCalledTimes(6);
    expect(screen.queryByText(detener)).toBeNull();
    expect(boton(iniciar).disabled).toBe(false);
    expect(panel().queryByRole("status")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
    await clic(horas);
    pedir.mockResolvedValueOnce(responder(lista));
    await clic(horas);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(screen.queryByRole("region", { name: "Registro de horas" })).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  },
);

test.each([400, 401, 403, 404, 409, 503])(
  "trata GET %i sin mostrar datos ajenos ni reintentar",
  { timeout: 35_000 },
  async (status) => {
    const { pedir } = montar();
    pedir.mockResolvedValueOnce(Response.json(lista, { status }));
    await clic(horas);
    const mensajes: Record<number, RegExp> = {
      400: /inválidos/,
      409: /Recargue.*revisar/,
      503: /intentarlo/,
    };
    expect(alerta()).toMatch(mensajes[status] ?? /acceso/);
    sinDatos();
    expect(pedir).toHaveBeenCalledTimes(1);
  },
);

test("codifica el identificador y reintenta solo al solicitarlo", { timeout: 35_000 }, async () => {
  const { pedir } = montar({ ...expediente, id: "a/b ?" });
  pedir.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(responder(datos));
  await clic(horas);
  expect(pedir).toHaveBeenCalledWith(
    "/api/expedientes/a%2Fb%20%3F/horas",
    expect.objectContaining({ cache: "no-store" }),
  );
  expect(alerta()).toMatch(/intentarlo/);
  expect(pedir).toHaveBeenCalledTimes(1);
  await clic("Recargar horas");
  expect(campo(tarifa).value).toBe("");
});

const revisar = "Revisar minuta";
const confirmar = "Confirmar y descargar";
const revision = "a".repeat(64);
const ids = [manual.id, cerrado.id];
const linea = { ...fila, importeCentimos: 1 };
const segunda = { ...otra, importeCentimos: 9007192438617860 };
const vista = { lineas: [segunda, linea], totalCentimos: 9007192438617861, revision };
const csv = (tipo = "text/csv; charset=utf-8", status = 200) =>
  new Response("contenido", { status, headers: { "Content-Type": tipo } });

function descargas() {
  const crear = vi.fn(() => "blob:local");
  const revocar = vi.fn();
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = crear;
      static revokeObjectURL = revocar;
    },
  );
  const conectado = vi.fn();
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    conectado(document.body.contains(this));
  });
  return { crear, revocar, click, conectado };
}
function seleccionar() {
  fireEvent.click(screen.getByRole("checkbox", { name: /Sesión/ }));
  fireEvent.click(screen.getByRole("checkbox", { name: /Estudio/ }));
}
async function revisada() {
  const descarga = descargas();
  const montaje = await abrir();
  seleccionar();
  montaje.pedir.mockResolvedValueOnce(responder(vista));
  await clic(revisar);
  expect(boton(confirmar)).toBeTruthy();
  return { ...montaje, ...descarga };
}

test(
  "selecciona solo cerrados, acepta otra ordenación y conserva céntimos hasta la descarga expresa",
  { timeout: 35_000 },
  async () => {
    vi.useFakeTimers();
    const persistir = vi.spyOn(Storage.prototype, "setItem");
    const { crear, revocar, click, conectado } = descargas();
    const { pedir } = await abrir();
    const filas = screen.getAllByRole("listitem");
    expect(filas.map((f) => f.textContent)).toEqual([
      expect.stringContaining("Sesión"),
      expect.stringContaining("Consulta"),
      expect.stringContaining("Estudio"),
    ]);
    expect(filas[0].textContent).toContain("1 min 5 s");
    expect(filas[2].textContent).toContain("2 min 0 s");
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    expect(boton(revisar).disabled).toBe(true);
    await clic(revisar);
    expect(pedir).toHaveBeenCalledTimes(1);
    sinVista();
    expect(boton(revisar).getAttribute("aria-disabled")).toBe("true");
    seleccionar();
    expect(boton(revisar).getAttribute("aria-disabled")).toBe("false");
    pedir.mockResolvedValueOnce(responder(vista));
    await clic(revisar);
    post(pedir, 1, { accion: "previsualizar", ids });
    expect(screen.getByText("Minuta de trabajo. No es una factura")).toBeTruthy();
    const tabla = screen.getByRole("table").textContent;
    for (const texto of [
      "Sesión",
      "Estudio",
      fila.fecha,
      "1 min 5 s",
      "2 min 0 s",
      "12,30 €",
      "0,05 €",
      "0,01 €",
      "90071924386178,60 €",
      "90071924386178,61 €",
    ]) {
      expect(tabla).toContain(texto);
    }
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(crear).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole("cell", { name: "Sesión" }).style.whiteSpace).toBe("pre-wrap");
    pedir.mockResolvedValueOnce(csv("Text/CSV ; charset=utf-8"));
    await clic(confirmar);
    post(pedir, 2, { accion: "exportar", ids, revision, confirmada: true });
    expect(panel().queryByRole("alert")).toBeNull();
    expect(conectado).toHaveBeenCalledWith(true);
    expect(pedir).toHaveBeenCalledTimes(3);
    expect(crear).toHaveBeenCalledTimes(1);
    expect(crear).toHaveBeenCalledWith(expect.objectContaining({ size: 9 }));
    expect(click).toHaveBeenCalledTimes(1);
    const enlace = click.mock.instances[0] as unknown as HTMLAnchorElement;
    expect(enlace.download).toBe("minuta.csv");
    expect(enlace.href).toBe("blob:local");
    expect(enlace.isConnected).toBe(false);
    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(revocar).toHaveBeenCalledWith("blob:local");
    expect(persistir).not.toHaveBeenCalled();
    expect(localStorage.length + sessionStorage.length).toBe(0);
    await clic(horas);
    pedir.mockResolvedValueOnce(responder(lista));
    await clic(horas);
    expect(boton(revisar).disabled).toBe(true);
    sinVista();
    expect(click).toHaveBeenCalledTimes(1);
  },
);

test.each(
  [
    { concepto: fila.concepto + " " },
    { fecha: "2026-03-05" },
    { segundos: 66 },
    { tarifaCentimosHora: 1231 },
    { id: crypto.randomUUID() },
    { importeCentimos: -1 },
  ]
    .map((cambio) => ({ ...vista, lineas: [segunda, { ...linea, ...cambio }] }))
    .concat([
      { ...vista, revision: "a".repeat(63) },
      { ...vista, revision: "z".repeat(64) },
      { ...vista, lineas: [linea] },
      { ...vista, lineas: [linea, linea] },
      { ...vista, lineas: [segunda, linea, linea] },
      { ...vista, totalCentimos: -1 },
    ]),
)(
  "retira la revisión anterior ante una vista alterada o parcial %#",
  { timeout: 35_000 },
  async (alterada) => {
    const { pedir, crear, click } = await revisada();
    pedir.mockResolvedValueOnce(responder(alterada));
    await clic(revisar);
    expect(alerta()).toMatch(/intentarlo/);
    sinVista();
    expect(screen.queryByRole("table")).toBeNull();
    expect(pedir).toHaveBeenCalledTimes(3);
    post(pedir, 2, { accion: "previsualizar", ids });
    expect(crear).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  },
);

test(
  "invalida la revisión al desmarcar, volver a marcar y actualizar partes",
  { timeout: 35_000 },
  async () => {
    const { pedir } = await revisada();
    const casilla = screen.getByRole("checkbox", { name: /Sesión/ });
    fireEvent.click(casilla);
    sinVista();
    fireEvent.click(casilla);
    sinVista();
    pedir.mockResolvedValueOnce(responder(vista));
    await clic(revisar);
    expect(boton(confirmar)).toBeTruthy();
    pedir
      .mockResolvedValueOnce(responder({ parte: cerrado }))
      .mockResolvedValueOnce(responder({ ...datos, partes: [manual] }));
    await clic(detener);
    sinVista();
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(boton(revisar).disabled).toBe(true);
  },
);

test.each([{ accesoEsperado: crypto.randomUUID() }, { compartidoEsperado: false }])(
  "un nuevo GET divergente %o borra toda la revisión y bloquea operaciones",
  { timeout: 35_000 },
  async (cambio) => {
    const { pedir } = await revisada();
    pedir
      .mockResolvedValueOnce(responder({ parte: cerrado }))
      .mockResolvedValueOnce(responder({ ...lista, ...cambio }));
    await clic(detener);
    expect(alerta()).toContain("Recargue la ficha del asunto");
    sinDatos();
    expect(pedir).toHaveBeenCalledTimes(4);
    pedir.mockResolvedValueOnce(responder(lista));
    await clic("Recargar horas");
    sinVista();
    expect(boton(revisar).disabled).toBe(true);
    expect(pedir.mock.calls[4][1].body).toBeUndefined();
  },
);

test.each([400, 401, 403, 404, 409, 503, 201])(
  "no descarga en HTTP %i ni repite la operación",
  { timeout: 35_000 },
  async (status) => {
    const { pedir, crear, click } = await revisada();
    pedir.mockResolvedValueOnce(csv("text/csv", status));
    await clic(confirmar);
    expect(alerta()).toBeTruthy();
    if ([401, 403, 404, 409].includes(status)) sinDatos();
    if (status === 409) expect(alerta()).toMatch(/Recargue.*revisar/);
    expect(pedir).toHaveBeenCalledTimes(3);
    expect(crear).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  },
);

test.each(["text/csvx", "application/json", ""])(
  "rechaza el tipo %s sin descargar",
  { timeout: 35_000 },
  async (tipo) => {
    const { pedir, crear, click } = await revisada();
    pedir.mockResolvedValueOnce(csv(tipo));
    await clic(confirmar);
    expect(alerta()).toMatch(/intentarlo/);
    expect(crear).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  },
);

test.each(["cerrar", "desmontar", "acceso", "compartido", "id"])(
  "descarta el blob tardío tras %s, incluso si fetch ya resolvió",
  { timeout: 35_000 },
  async (motivo) => {
    const { pedir, crear, click, rerender, unmount } = await revisada();
    const pendiente = Promise.withResolvers<Blob>();
    const respuesta = csv();
    const blob = vi.spyOn(respuesta, "blob").mockReturnValueOnce(pendiente.promise);
    pedir.mockResolvedValueOnce(respuesta);
    await clic(confirmar);
    expect(blob).toHaveBeenCalledOnce();
    expect(panel().getByRole("status")).toBeTruthy();
    await clic(confirmar);
    expect(pedir).toHaveBeenCalledTimes(3);
    if (motivo === "cerrar") await clic(horas);
    else if (motivo === "desmontar") unmount();
    else
      rerender(
        <HorasAsunto
          expediente={{
            ...expediente,
            [motivo]: motivo === "compartido" ? false : crypto.randomUUID(),
          }}
        />,
      );
    if (motivo === "desmontar")
      expect(screen.queryByRole("region", { name: "Registro de horas" })).toBeNull();
    else sinDatos();
    await act(async () => pendiente.resolve(new Blob(["tarde"])));
    expect(crear).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    if (motivo !== "desmontar") expect(panel().queryByRole("alert")).toBeNull();
  },
);

test(
  "rechaza partes repetidos y permite recargar con un alcance privado concordante",
  { timeout: 35_000 },
  async () => {
    const { pedir } = montar({ ...expediente, compartido: false });
    const privado = { ...datos, compartidoEsperado: false };
    pedir
      .mockResolvedValueOnce(responder({ ...privado, partes: [manual, manual] }))
      .mockResolvedValueOnce(responder({ ...privado, partes: [manual] }));
    await clic(horas);
    expect(alerta()).toMatch(/intentarlo/);
    sinDatos();
    await clic("Recargar horas");
    fireEvent.click(screen.getByRole("checkbox"));
    pedir.mockResolvedValueOnce(responder({ ...vista, lineas: [linea] }));
    await clic(revisar);
    post(pedir, 2, { accion: "previsualizar", ids: [fila.id], compartidoEsperado: false });
    expect(boton(confirmar)).toBeTruthy();
  },
);

test(
  "excluye un parte desmarcado aunque figure en el GET, también durante una revisión diferida",
  { timeout: 35_000 },
  async () => {
    const { pedir } = await abrir();
    seleccionar();
    const casilla = screen.getByRole<HTMLInputElement>("checkbox", { name: /Estudio/ });
    fireEvent.click(casilla);
    expect(casilla.checked).toBe(false);
    const pendiente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(pendiente.promise);
    pulsar(revisar);
    expect(casilla.disabled).toBe(true);
    expect(boton(revisar).getAttribute("aria-disabled")).toBe("true");
    post(pedir, 1, { accion: "previsualizar", ids: [fila.id] });
    await act(async () => pendiente.resolve(responder({ ...vista, lineas: [segunda] })));
    expect(alerta()).toMatch(/intentarlo/);
    sinVista();
    expect(casilla.disabled).toBe(false);
  },
);

test(
  "un GET antiguo al reabrir no sustituye los datos ni libera otra petición en curso",
  { timeout: 35_000 },
  async () => {
    const { pedir } = montar();
    const anterior = Promise.withResolvers<Response>();
    const vigente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(anterior.promise).mockReturnValueOnce(vigente.promise);
    pulsar(horas);
    pulsar(horas);
    pulsar(horas);
    expect(pedir.mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => anterior.resolve(responder(lista)));
    expect(panel().getByRole("status").textContent).toBe("Actualizando horas…");
    expect(panel().queryByRole("alert")).toBeNull();
    expect(panel().queryByRole("checkbox")).toBeNull();
    await act(async () => vigente.resolve(responder(datos)));
    expect(panel().queryByRole("status")).toBeNull();
    expect(campo(tarifa).value).toBe("");
    expect(panel().queryByRole("checkbox")).toBeNull();
  },
);

test(
  "al cerrar durante un alta no procesa la respuesta ni relee el asunto",
  { timeout: 35_000 },
  async () => {
    const { pedir } = await abrir({ ...lista, partes: [] });
    editar("Concepto", concepto);
    editar(tarifa, campos.tarifa);
    const pendiente = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(pendiente.promise);
    pulsar(iniciar);
    await clic(guardar);
    expect(panel().queryByRole("alert")).toBeNull();
    expect(boton(iniciar).getAttribute("aria-disabled")).toBe("true");
    for (const etiqueta of ["Concepto", tarifa, "Fecha", duracion])
      expect(campo(etiqueta).readOnly).toBe(true);
    await clic(horas);
    await act(async () => pendiente.resolve(responder({ parte: activo })));
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(panel().queryByRole("alert")).toBeNull();
    sinDatos();
  },
);

function comprobarFoco(control: HTMLElement) {
  expect(document.activeElement === control, document.activeElement?.tagName).toBe(true);
  expect(control.isConnected).toBe(true);
  expect(control.matches(":disabled")).toBe(false);
}

function activar(control: HTMLButtonElement) {
  control.focus();
  comprobarFoco(control);
  fireEvent.keyDown(control, { key: "Enter" });
  fireEvent.click(control, { detail: 0 });
  comprobarFoco(control);
}

test.each([
  { accion: guardar, parte: manual },
  { accion: iniciar, parte: activo },
  { accion: detener, parte: cerrado },
])("conserva el foco al releer tras $accion", { timeout: 35_000 }, async ({ accion, parte }) => {
  const antes = accion === detener ? lista : { ...lista, partes: [manual, cerrado] };
  const { pedir } = await abrir(antes);
  seleccionar();
  pedir.mockResolvedValueOnce(responder(vista));
  await clic(revisar);
  expect(boton(confirmar)).toBeTruthy();
  rellenar();
  const alta = Promise.withResolvers<Response>();
  const lectura = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(alta.promise).mockReturnValueOnce(lectura.promise);
  const control = boton(accion);
  activar(control);
  fireEvent.click(control);
  comprobarFoco(control);
  expect(pedir).toHaveBeenCalledTimes(3);
  expect(panel().getByRole("status").textContent).toBe("Actualizando horas…");
  sinVista();
  await act(async () => alta.resolve(responder({ parte })));
  sinDatos();
  comprobarFoco(boton(horas));
  expect(panel().getByRole("status").textContent).toBe("Actualizando horas…");
  expect(pedir).toHaveBeenNthCalledWith(4, url, expect.objectContaining({ cache: "no-store" }));
  await act(async () => lectura.resolve(responder({ ...datos, partes: [parte] })));
  comprobarFoco(boton(horas));
  expect(panel().queryByRole("status")).toBeNull();
  expect(boton(accion === iniciar ? detener : iniciar).disabled).toBe(false);
  expect(boton(revisar).disabled).toBe(true);
  sinVista();
  expect(pedir).toHaveBeenCalledTimes(4);
});

test.each([false, true])(
  "limita la revisión a 414 partes exportables con compartido=%s",
  { timeout: 35_000 },
  async (compartidoEsperado) => {
    vi.useFakeTimers();
    const { click } = descargas();
    const { pedir } = montar({ ...expediente, compartido: compartidoEsperado });
    const partes = Array.from({ length: 418 }, () => ({ ...manual, id: crypto.randomUUID() }));
    pedir.mockResolvedValueOnce(responder({ ...alcance, compartidoEsperado, partes }));
    await clic(horas);
    const casillas = Array.from(
      document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    expect(casillas).toHaveLength(418);
    for (const casilla of casillas.slice(0, 414)) fireEvent.click(casilla);
    const elegidos = partes.slice(0, 414).map((p) => p.id);
    const lineas = elegidos.map((id) => ({ ...linea, id }));
    const previa = { lineas, totalCentimos: 414, revision };
    pedir.mockResolvedValueOnce(responder(previa));
    await clic(revisar);
    post(pedir, 1, { accion: "previsualizar", ids: elegidos, compartidoEsperado });
    expect(boton(confirmar)).toBeTruthy();
    for (let n = 415; n <= 418; n++) {
      fireEvent.click(casillas[n - 1]);
      sinVista();
      expect(boton(revisar).disabled).toBe(true);
      expect(boton(revisar).getAttribute("aria-disabled")).toBe("true");
      expect(alerta()).toBe(
        "Seleccione menos partes para revisar y descargar la minuta (máximo 414)",
      );
      await clic(revisar);
      expect(pedir).toHaveBeenCalledTimes(2);
      expect(casillas.filter((c) => c.isConnected && c.checked)).toHaveLength(n);
    }
    for (const casilla of casillas.slice(414)) fireEvent.click(casilla);
    expect(panel().queryByRole("alert")).toBeNull();
    sinVista();
    expect(boton(revisar).disabled).toBe(false);
    const nueva = "bc".repeat(32);
    pedir.mockResolvedValueOnce(responder({ ...previa, revision: nueva }));
    await clic(revisar);
    post(pedir, 2, { accion: "previsualizar", ids: elegidos, compartidoEsperado });
    expect(click).not.toHaveBeenCalled();
    pedir.mockResolvedValueOnce(csv());
    await clic(confirmar);
    post(pedir, 3, {
      accion: "exportar",
      ids: elegidos,
      compartidoEsperado,
      revision: nueva,
      confirmada: true,
    });
    expect(pedir).toHaveBeenCalledTimes(4);
    expect(click).toHaveBeenCalledOnce();
    act(() => {
      vi.advanceTimersByTime(60000);
    });
  },
);

test.each(["POST", "GET"])(
  "respeta el foco trasladado a Nombre durante el %s del alta",
  { timeout: 35_000 },
  async (fase) => {
    render(<Conflictos expediente={expediente} />);
    pulsar("Comprobar conflicto");
    const nombre = campo("Nombre");
    const { pedir } = await abrir();
    rellenar();
    const alta = Promise.withResolvers<Response>();
    const lectura = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(alta.promise).mockReturnValueOnce(lectura.promise);
    activar(boton(guardar));
    if (fase === "POST") nombre.focus();
    await act(async () => alta.resolve(responder({ parte: manual })));
    sinDatos();
    comprobarFoco(fase === "POST" ? nombre : boton(horas));
    if (fase === "GET") nombre.focus();
    await act(async () => lectura.resolve(responder(lista)));
    comprobarFoco(nombre);
    expect(boton(guardar).disabled).toBe(false);
    expect(pedir).toHaveBeenCalledTimes(3);
  },
);

test.each(["fallo", "cierre", "acceso"])(
  "protege los datos y el foco ante %s en la relectura",
  { timeout: 35_000 },
  async (motivo) => {
    render(<Conflictos expediente={expediente} />);
    pulsar("Comprobar conflicto");
    const { pedir, rerender } = await revisada();
    const lectura = Promise.withResolvers<Response>();
    const parada = Promise.withResolvers<Response>();
    pedir.mockReturnValueOnce(parada.promise).mockReturnValueOnce(lectura.promise);
    activar(boton(detener));
    await act(async () => parada.resolve(responder({ parte: cerrado })));
    sinDatos();
    comprobarFoco(boton(horas));
    const signal = pedir.mock.calls[3][1].signal;
    if (motivo === "fallo") {
      await act(async () => lectura.reject(new Error()));
      comprobarFoco(boton(horas));
      sinDatos();
      expect(alerta()).toMatch(/intentarlo/);
      expect(pedir).toHaveBeenCalledTimes(4);
      pedir.mockResolvedValueOnce(responder(datos));
      await clic("Recargar horas");
      expect(pedir.mock.calls[4][1].cache).toBe("no-store");
      expect(pedir).toHaveBeenCalledTimes(5);
      expect(boton(guardar).disabled).toBe(false);
      return;
    }
    const nombre = campo("Nombre");
    nombre.focus();
    if (motivo === "cierre") pulsar(horas);
    else rerender(<HorasAsunto expediente={{ ...expediente, acceso: crypto.randomUUID() }} />);
    expect(signal.aborted).toBe(true);
    comprobarFoco(nombre);
    await act(async () => lectura.resolve(responder(lista)));
    comprobarFoco(nombre);
    sinDatos();
    expect(boton(horas).getAttribute("aria-expanded")).toBe("false");
    expect(pedir).toHaveBeenCalledTimes(4);
  },
);

test.each([false, true])(
  "contrasta los dos cuerpos completos con el lector para 414–418 UUID y compartido=%s",
  { timeout: 35_000 },
  async (compartidoEsperado) => {
    const todos = Array.from({ length: 418 }, () => crypto.randomUUID());
    for (let n = 414; n <= 418; n++) {
      const seleccion = { ...alcance, compartidoEsperado, ids: todos.slice(0, n) };
      for (const mensaje of [
        { ...seleccion, accion: "previsualizar" },
        { ...seleccion, accion: "exportar", revision, confirmada: true },
      ]) {
        const body = JSON.stringify(mensaje);
        const vista = mensaje.accion === "previsualizar";
        const bytes = (vista ? 16263 : 16354) + 39 * (n - 414) - Number(compartidoEsperado);
        expect(Buffer.byteLength(body)).toBe(bytes);
        const peticion = new Request("https://ejemplo.test" + url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        expect(await cuerpo(peticion, z.unknown())).toEqual(
          n <= (vista ? 417 : 414) ? mensaje : undefined,
        );
      }
    }
  },
);

test("rechaza dos partes con el mismo UUID aunque varíe la caja", { timeout: 35_000 }, async () => {
  const uno = { ...manual, id: "abcdefab-0123-4abc-8123-abcdefabcdef" };
  const { pedir } = await abrir({ ...lista, partes: [uno, { ...uno, id: uno.id.toUpperCase() }] });
  sinDatos();
  expect(alerta()).toMatch(/intentarlo/);
  expect(pedir).toHaveBeenCalledTimes(1);
});
