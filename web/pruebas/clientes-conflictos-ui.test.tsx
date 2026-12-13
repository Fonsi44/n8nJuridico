// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Conflictos } from "../componentes/clientes/Conflictos";
import type { Vista } from "../lib/clientes/revision";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const expediente = { id: crypto.randomUUID(), acceso: crypto.randomUUID(), compartido: false };
const revision = "c".repeat(64);
const sencilla: Vista = {
  aviso: { estado: "revision_necesaria", revision_necesaria: true, motivos: [] },
  revision,
};
const coincidencia: Vista = {
  aviso: {
    estado: "posible_coincidencia",
    revision_necesaria: true,
    motivos: ["documento", "nombre", "grupo", "representante"],
  },
  revision,
};
const campo = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const boton = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const editar = (label: string, value: string) =>
  fireEvent.change(campo(label), { target: { value } });
const comprobar = "Comprobar conflicto";
const registrar = "Registrar decisión";
const cerrar = "Cerrar comprobación";
const prueba = "Solo uso datos de prueba, sin datos reales de terceros";
const sinDecision = () => expect(screen.queryByRole("button", { name: registrar })).toBeNull();
function montar() {
  const pedir = vi.fn();
  vi.stubGlobal("fetch", pedir);
  const pagina = render(<Conflictos expediente={expediente} />);
  return { pedir, ...pagina };
}
function abrir() {
  fireEvent.click(boton(comprobar));
  editar("Nombre", "Bosque Azul");
  editar("Papel", "representante");
  fireEvent.click(campo(prueba));
}
function avisos() {
  expect(screen.getByText("Revisión interna necesaria")).toBeTruthy();
  expect(screen.getByText(/El historial de clientes retirados no se conserva/)).toBeTruthy();
  expect(screen.getByText(/Solo se cotejan los asuntos a los que tiene acceso/)).toBeTruthy();
  expect(screen.queryByText(/sin conflicto|puede actuar/i)).toBeNull();
}
test("la página distingue las tres claves, muestra los límites y pide confirmación de datos sintéticos", () => {
  const pagina = readFileSync("app/expedientes/[id]/page.tsx", "utf8");
  expect(pagina).toContain('<FichaAsunto key={"ficha-" + id}');
  expect(pagina).toContain('<Conflictos key={"conflictos-" + id} expediente={expediente} />');
  expect(pagina).toMatch(/<Asunto\s+key=\{id\}/);
  const { pedir } = montar();
  avisos();
  fireEvent.click(boton(comprobar));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByText("Decisión registrada.")).toBeNull();
  expect(campo("Nombre").form?.getAttribute("autocomplete")).toBe("off");
  expect(campo("Nombre").required).toBe(true);
  for (const etiqueta of ["Nombre", "Documento", "Grupo"])
    expect(campo(etiqueta).maxLength).toBe(120);
  expect([...screen.getAllByRole<HTMLOptionElement>("option")].map((o) => o.value)).toEqual([
    "cliente",
    "contrario",
    "procurador",
    "perito",
    "otro",
    "representante",
  ]);
  expect(campo(prueba).checked).toBe(false);
  editar("Nombre", "Ejemplo");
  fireEvent.click(boton(comprobar));
  expect(pedir).not.toHaveBeenCalled();
  sinDecision();
  fireEvent.keyDown(campo("Nombre"), { key: "Tab" });
  fireEvent.keyDown(campo("Nombre"), { key: "Escape" });
  expect(screen.queryByLabelText("Nombre")).toBeNull();
  expect(document.activeElement).toBe(boton(comprobar));
});

test("el envío por teclado muestra motivos y solo una elección expresa permite registrar", async () => {
  const { pedir } = montar();
  pedir
    .mockResolvedValueOnce(Response.json(coincidencia))
    .mockResolvedValueOnce(Response.json({ id: crypto.randomUUID() }, { status: 201 }));
  abrir();
  editar("Documento", "  FIC-32 ");
  editar("Grupo", "  Prado Sol ");
  const form = campo("Nombre").form!;
  act(() => form.requestSubmit());
  expect(await screen.findByText("Posible coincidencia")).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByText("Decisión registrada.")).toBeNull();
  avisos();
  expect(
    screen.getByText("Revise las coincidencias por documento, nombre, grupo, representante."),
  ).toBeTruthy();
  expect(
    screen.getByText(/no acredita autorización escrita ni habilita para actuar o enviar/i),
  ).toBeTruthy();
  const url = "/api/expedientes/" + expediente.id + "/clientes/conflictos";
  const consulta = {
    interviniente: {
      papel: "representante",
      nombre: "Bosque Azul",
      documento: "FIC-32",
      grupo: "Prado Sol",
    },
    compartidoEsperado: false,
    accesoEsperado: expediente.acceso,
    sinTerceros: true,
  };
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(pedir.mock.calls[0][0]).toBe(url);
  expect(pedir.mock.calls[0][1]).toMatchObject({
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
  expect(JSON.parse(pedir.mock.calls[0][1].body)).toEqual({ accion: "comprobar", ...consulta });
  expect(screen.getAllByRole<HTMLInputElement>("radio").every((r) => !r.checked)).toBe(true);
  expect(campo("Referencia escrita (opcional)").maxLength).toBe(120);
  fireEvent.click(boton(registrar));
  expect(pedir).toHaveBeenCalledTimes(1);
  fireEvent.click(campo("Pedir autorización"));
  editar("Referencia escrita (opcional)", "  Anexo ficticio ");
  fireEvent.click(boton(registrar));
  await screen.findByText("Decisión registrada.");
  expect(pedir).toHaveBeenCalledTimes(2);
  expect(pedir.mock.calls[1][0]).toBe(url);
  expect(JSON.parse(pedir.mock.calls[1][1].body)).toEqual({
    ...consulta,
    accion: "decidir",
    decision: "pedir_autorizacion",
    confirmada: true,
    revision,
    referenciaEscrita: "Anexo ficticio",
  });
  sinDecision();
  expect(screen.queryByDisplayValue("Bosque Azul")).toBeNull();
});

test("sin coincidencia también exige decisión y cada edición invalida la revisión", async () => {
  const { pedir } = montar();
  pedir.mockImplementation(async () => Response.json(sencilla));
  abrir();
  for (const [etiqueta, valor] of [
    ["Papel", "perito"],
    ["Documento", "XX"],
    ["Grupo", "El Faro"],
    ["Nombre", "Mar"],
    [prueba, ""],
  ]) {
    fireEvent.click(boton(comprobar));
    await screen.findByText("Revise también los antecedentes que no constan aquí.");
    expect(screen.queryByText("Posible coincidencia")).toBeNull();
    avisos();
    expect(campo("Aceptar").checked).toBe(false);
    fireEvent.click(campo("Aceptar"));
    expect(pedir.mock.calls.at(-1)?.[0]).toBe(
      "/api/expedientes/" + expediente.id + "/clientes/conflictos",
    );
    if (etiqueta === prueba) fireEvent.click(campo(prueba));
    else editar(etiqueta, valor);
    sinDecision();
  }
  expect(JSON.parse(pedir.mock.calls[0][1].body).interviniente).toEqual({
    papel: "representante",
    nombre: "Bosque Azul",
    documento: null,
    grupo: null,
  });
});

test("409 borra la vista y las elecciones, un error interno o de red no expone detalles", async () => {
  const { pedir } = montar();
  const error = (status: number) => Response.json({ message: "Información privada" }, { status });
  pedir
    .mockResolvedValueOnce(Response.json(sencilla))
    .mockResolvedValueOnce(error(409))
    .mockResolvedValueOnce(error(503))
    .mockRejectedValueOnce(Error("Información privada"))
    .mockResolvedValueOnce(Response.json(sencilla))
    .mockResolvedValueOnce(error(404));
  abrir();
  fireEvent.click(boton(comprobar));
  await screen.findByText("Rechazar");
  fireEvent.click(campo("Rechazar"));
  fireEvent.click(boton(registrar));
  await screen.findByText("La revisión o el acceso ha cambiado. Vuelva a comprobar.");
  expect(JSON.parse(pedir.mock.calls[1][1].body)).toMatchObject({
    decision: "rechazar",
    referenciaEscrita: null,
  });
  sinDecision();
  for (let i = 0; i < 2; i++) {
    fireEvent.click(boton(comprobar));
    await screen.findByText("No se pudo completar la comprobación.");
    expect(screen.queryByText(/Información privada/)).toBeNull();
  }
  fireEvent.click(boton(comprobar));
  await screen.findByText("Aceptar");
  fireEvent.click(campo("Aceptar"));
  fireEvent.click(boton(registrar));
  await screen.findByText("No se pudo registrar la decisión.");
  expect(JSON.parse(pedir.mock.calls.at(-1)![1].body).decision).toBe("aceptar");
  expect(screen.queryByText(/Información privada/)).toBeNull();
  sinDecision();
});

test("cerrar y cambiar de expediente descartan las respuestas tardías y los datos", async () => {
  const { pedir, rerender } = montar();
  const primera = Promise.withResolvers<Response>();
  const segunda = Promise.withResolvers<Response>();
  pedir
    .mockReturnValueOnce(primera.promise)
    .mockResolvedValueOnce(Response.json(sencilla))
    .mockReturnValueOnce(segunda.promise);
  abrir();
  fireEvent.click(boton(comprobar));
  expect(boton(comprobar).disabled).toBe(true);
  fireEvent.click(boton(cerrar));
  abrir();
  await act(async () => primera.resolve(Response.json(coincidencia)));
  sinDecision();
  fireEvent.click(boton(comprobar));
  await screen.findByText("Aceptar");
  fireEvent.click(campo("Aceptar"));
  fireEvent.click(boton(registrar));
  expect(boton(registrar).disabled).toBe(true);
  rerender(<Conflictos expediente={{ ...expediente, id: crypto.randomUUID() }} />);
  await act(async () =>
    segunda.resolve(Response.json({ id: crypto.randomUUID() }, { status: 201 })),
  );
  expect(screen.queryByText("Decisión registrada.")).toBeNull();
  expect(screen.queryByLabelText("Nombre")).toBeNull();
  avisos();
});

test("ni el envío directo del formulario ni los valores sin identidad confirman por el profesional", async () => {
  const { pedir } = montar();
  pedir.mockImplementation(async () => Response.json(sencilla));
  fireEvent.click(boton(comprobar));
  expect(campo("Papel").value).toBe("contrario");
  editar("Nombre", "Ejemplo");
  expect(fireEvent.submit(campo("Nombre").form!)).toBe(false);
  expect(pedir).not.toHaveBeenCalled();
  fireEvent.click(campo(prueba));
  editar("Nombre", "SL");
  fireEvent.click(boton(comprobar));
  expect(screen.getByRole("alert").textContent).toBe("Revise el nombre, el documento y el grupo.");
  expect(pedir).not.toHaveBeenCalled();
  editar("Nombre", "El Nogal");
  fireEvent.click(boton(comprobar));
  await screen.findByText("Aceptar");
  expect(fireEvent.submit(campo("Aceptar").form!)).toBe(false);
  expect(pedir).toHaveBeenCalledTimes(1);
});

test("cualquier cambio del alcance descarta la comprobación y el formulario", async () => {
  const { pedir, rerender } = montar();
  pedir.mockImplementation(async () => Response.json(sencilla));
  abrir();
  fireEvent.click(boton(comprobar));
  await screen.findByText("Rechazar");
  const compartido = { ...expediente, compartido: true };
  rerender(<Conflictos expediente={compartido} />);
  sinDecision();
  abrir();
  fireEvent.click(boton(comprobar));
  await screen.findByText("Rechazar");
  expect(JSON.parse(pedir.mock.calls[1][1].body).compartidoEsperado).toBe(true);
  rerender(<Conflictos expediente={{ ...compartido, acceso: crypto.randomUUID() }} />);
  sinDecision();
  expect(screen.queryByLabelText("Nombre")).toBeNull();
});

test("al repetir se ocultan el aviso anterior y cualquier error durante la nueva consulta", async () => {
  const { pedir } = montar();
  const pendiente = Promise.withResolvers<Response>();
  pedir
    .mockResolvedValueOnce(Response.json(coincidencia))
    .mockReturnValueOnce(pendiente.promise)
    .mockResolvedValueOnce(Response.json(sencilla));
  abrir();
  fireEvent.click(boton(comprobar));
  await screen.findByText("Posible coincidencia");
  fireEvent.click(boton(comprobar));
  sinDecision();
  expect(screen.queryByText("Posible coincidencia")).toBeNull();
  expect(screen.queryByRole("alert")).toBeNull();
  await act(async () => pendiente.resolve(Response.json({}, { status: 409 })));
  expect(screen.getByRole("alert").textContent).toContain("Vuelva a comprobar");
  fireEvent.click(boton(comprobar));
  await screen.findByText("Aceptar");
  expect(screen.queryByRole("alert")).toBeNull();
});
