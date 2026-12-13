// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { FichaAsunto } from "../componentes/expedientes/FichaAsunto";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const cliente = { id: crypto.randomUUID(), nombre: "Ada Ficticia" };
const datos = {
  organo: "Juzgado 1",
  procedimiento: "Ordinario",
  cuantiaCentimos: 100,
  partes: [{ nombre: "Eva", papel: "otro", clienteId: null }],
  cuestiones: [{ titulo: "Plazo", fecha: "2021-02-01", fundamento: "Demanda" }],
};
const permiso = {
  accesoEsperado: crypto.randomUUID(),
  compartidoEsperado: false,
  version: crypto.randomUUID(),
};
const ficha = {
  ...permiso,
  datos,
  clientes: [cliente],
  cronologia: [
    {
      autor: "a@test",
      fecha: "2026-03-01T10:00:00.000Z",
      detalle: "Creó el expediente.",
    },
    datos.cuestiones[0],
  ],
};
const url = "/api/expedientes/abc/ficha";
const pulsar = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const campo = (label: string) => screen.getByLabelText<HTMLInputElement>(label);
const editar = (label: string, value: string) =>
  fireEvent.change(campo(label), { target: { value } });
function montar() {
  const pedir = vi.fn();
  vi.stubGlobal("fetch", pedir);
  render(<FichaAsunto id="abc" />);
  return pedir;
}
test("muestra la ficha, enlaza un cliente y guarda cuestiones conservando la versión", async () => {
  const pedir = montar().mockResolvedValueOnce(Response.json(ficha));
  pulsar("Ficha del asunto");
  await screen.findByDisplayValue("Juzgado 1");
  expect(pedir).toHaveBeenCalledWith(url);
  expect(screen.getByText("Asunto privado.")).toBeTruthy();
  expect(screen.getByText("Partes")).toBeTruthy();
  expect(screen.getByText("Cuestiones")).toBeTruthy();
  expect(screen.getByText("Cronología guardada")).toBeTruthy();
  expect(
    screen.getByText("Indique la fecha que determina la norma aplicable y por qué."),
  ).toBeTruthy();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(campo("Procedimiento").value).toBe("Ordinario");
  expect(campo("Cuantía en céntimos").value).toBe("100");
  expect(campo("Nombre 1").value).toBe("Eva");
  expect(campo("Papel 1").value).toBe("otro");
  expect(campo("Fecha jurídica 1").value).toBe("2021-02-01");
  expect(campo("Cuestión 1").value).toBe("Plazo");
  expect(campo("Fundamento 1").value).toBe("Demanda");
  expect(screen.getByRole("list").textContent).toBe(
    "1 mar 2026, 11:00 · Creó el expediente. · a@test1 de febrero de 2021 · Plazo · Demanda",
  );
  editar("Órgano", "Sala 2");
  editar("Procedimiento", "Verbal");
  editar("Cuantía en céntimos", "0");
  editar("Papel 1", "contrario");
  editar("Nombre 1", "Mar");
  pulsar("Añadir parte");
  expect(campo("Nombre 2").value).toBe("");
  expect(campo("Papel 2").value).toBe("otro");
  editar("Papel 2", "cliente");
  editar("Cliente 2", cliente.id);
  expect(campo("Nombre 2").disabled).toBe(true);
  expect(campo("Nombre 2").value).toBe(cliente.nombre);
  pulsar("Añadir cuestión");
  editar("Cuestión 2", "Contrato");
  editar("Fecha jurídica 2", "2020-05-01");
  editar("Fundamento 2", "Firma");
  pulsar("Quitar cuestión 1");
  const salida = {
    organo: "Sala 2",
    procedimiento: "Verbal",
    cuantiaCentimos: 0,
    partes: [
      { papel: "contrario", nombre: "Mar", clienteId: null },
      { papel: "cliente", nombre: cliente.nombre, clienteId: cliente.id },
    ],
    cuestiones: [{ titulo: "Contrato", fecha: "2020-05-01", fundamento: "Firma" }],
  };
  const version = crypto.randomUUID();
  pedir.mockResolvedValueOnce(Response.json({ ...ficha, datos: salida, version, cronologia: [] }));
  pulsar("Guardar ficha");
  await screen.findByText("Ficha guardada.");
  expect(pedir).toHaveBeenLastCalledWith(url, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: expect.any(String),
  });

  expect(JSON.parse(pedir.mock.calls[1][1].body)).toEqual({
    ...permiso,
    datos: salida,
  });
  expect(screen.queryByText(/Creó el expediente/)).toBeNull();
  editar("Cliente 2", "");
  expect(campo("Nombre 2").disabled).toBe(false);
  pulsar("Quitar parte 2");
  editar("Cuantía en céntimos", "");
  pedir.mockResolvedValueOnce(Response.json({ message: "Conflicto" }, { status: 409 }));
  pulsar("Guardar ficha");
  await screen.findByText("Conflicto");
  expect(JSON.parse(pedir.mock.calls[2][1].body)).toEqual({
    ...permiso,
    version,
    datos: {
      ...salida,
      cuantiaCentimos: null,
      partes: salida.partes.slice(0, 1),
    },
  });
  expect(campo("Nombre 1").value).toBe("Mar");
  pulsar("Cerrar ficha");
  expect(screen.queryByLabelText("Nombre 1")).toBeNull();
});
test("fallos de carga y guardado permiten reintentar sin perder el borrador", async () => {
  montar()
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce(Response.json({ message: "Sin acceso" }, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ ...ficha, datos: { ...datos, cuantiaCentimos: null } }))
    .mockRejectedValueOnce(Error());
  pulsar("Ficha del asunto");
  await screen.findByText("No se pudo consultar o guardar la ficha. Inténtelo de nuevo.");
  pulsar("Ficha del asunto");
  await screen.findByText("Sin acceso");
  pulsar("Ficha del asunto");
  await screen.findByLabelText("Órgano");
  expect(campo("Cuantía en céntimos").value).toBe("");
  editar("Nombre 1", "Borrador");
  pulsar("Guardar ficha");
  await waitFor(() =>
    expect(screen.getByRole("alert").textContent).toBe(
      "No se pudo consultar o guardar la ficha. Inténtelo de nuevo.",
    ),
  );
  expect(campo("Nombre 1").value).toBe("Borrador");
});
test("indica el alcance, los límites del formulario y el estado de guardado", async () => {
  const pendiente = Promise.withResolvers<Response>();
  const pedir = montar()
    .mockResolvedValueOnce(Response.json({ ...ficha, compartidoEsperado: true }))
    .mockReturnValueOnce(pendiente.promise);
  pulsar("Ficha del asunto");
  await screen.findByText("Visible para los miembros asignados.");
  expect(screen.queryByRole("status")).toBeNull();
  for (const campoBreve of ["Órgano", "Procedimiento", "Nombre 1"])
    expect(campo(campoBreve).maxLength).toBe(120);
  expect(campo("Cuantía en céntimos").min).toBe("0");
  expect(campo("Cuantía en céntimos").step).toBe("1");
  expect(campo("Cuestión 1").maxLength).toBe(200);
  expect(campo("Fecha jurídica 1").type).toBe("date");
  expect(campo("Fundamento 1").maxLength).toBe(400);
  pulsar("Añadir cuestión");
  expect(campo("Cuestión 2").value).toBe("");
  expect(campo("Fecha jurídica 2").value).toBe("");
  expect(campo("Fundamento 2").value).toBe("");
  pulsar("Quitar cuestión 2");
  pulsar("Guardar ficha");
  expect(campo("Órgano").matches(":disabled")).toBe(true);
  expect(pedir).toHaveBeenCalledTimes(2);
  pendiente.resolve(Response.json({ ...ficha, compartidoEsperado: true }));
  await screen.findByText("Ficha guardada.");
  editar("Órgano", "Audiencia");
  expect(screen.queryByRole("status")).toBeNull();
});
