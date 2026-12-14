// @vitest-environment jsdom
import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Equipo } from "../componentes/cuenta/Equipo";

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
const pedir = vi.fn<typeof fetch>();
const correo = "pendiente@ejemplo.test";
const codigo = "aB0_-" + "X".repeat(38);
const marcador = "ERROR_INTERNO";
const aceptada = "Se ha incorporado al despacho.";
const invalida = "La invitación no es válida o ha caducado.";
const fallo = "No se pudo aceptar la invitación. Inténtelo más tarde.";
const titular = { id: "1", correo: "titular@ejemplo.test", rol: "titular" } as const;

beforeEach(() => {
  vi.clearAllMocks();
  pedir.mockReset();
  vi.stubGlobal("fetch", pedir);
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function montar() {
  return render(
    <StrictMode>
      <Equipo nombre="Estudio" integrantes={[titular]} />
    </StrictMode>,
  );
}

function boton(name: string) {
  return screen.getByRole("button", { name });
}

function emitir() {
  const campo = screen.getByLabelText<HTMLInputElement>("Correo del miembro");
  fireEvent.change(campo, { target: { value: correo } });
  fireEvent.click(boton("Crear invitación"));
  return campo;
}

function canjear(valor = codigo) {
  const campo = screen.getByLabelText<HTMLInputElement>("Código de invitación");
  fireEvent.change(campo, { target: { value: valor } });
  fireEvent.click(boton("Aceptar invitación"));
  return campo;
}

function aplazar() {
  let entregar!: (respuesta: Response) => void;
  pedir.mockReturnValueOnce(new Promise<Response>((resolver) => (entregar = resolver)));
  return async (message: string) => {
    await act(async () => entregar(Response.json({ message })));
  };
}

test("el titular crea una invitación sin dar acceso y solo borra el correo al recibir el código", async () => {
  montar();
  const resolver = aplazar();
  const campo = emitir();
  expect(screen.getByRole("status").textContent).toBe("");
  expect(fireEvent.submit(campo.form!)).toBe(false);
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(pedir).toHaveBeenCalledWith(
    "/api/despacho",
    expect.objectContaining({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accion: "incorporar", correo }),
    }),
  );
  expect(campo.getAttribute("spellcheck")).toBe("false");
  expect(campo.value).toBe(correo);
  expect(campo.readOnly).toBe(true);
  expect(boton("Crear invitación").hasAttribute("disabled")).toBe(true);
  await resolver(codigo);
  expect(campo.value).toBe("");
  expect(
    screen.getByText(
      "Se genera un código de un solo uso para que la persona lo acepte con su cuenta",
    ),
  ).toBeTruthy();
  expect(
    screen.queryByText(/Miembro añadido|El acceso se activa al añadirla|cuenta registrada/),
  ).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByText(titular.correo)).toBeTruthy();
  expect(screen.queryByText(correo)).toBeNull();
  expect(router.refresh).not.toHaveBeenCalled();
  const dialogo = screen.getByRole("dialog", { name: "Invitación creada" });
  expect(
    within(dialogo).getByText(
      "Comparta el código con la persona invitada. Caduca en 24 horas. Crear otra invitación para el mismo correo anula la anterior",
    ),
  ).toBeTruthy();
  const compartir = within(dialogo).getByLabelText<HTMLInputElement>("Código para compartir");
  expect(document.activeElement).toBe(compartir);
  expect(compartir.getAttribute("spellcheck")).toBe("false");
  expect(within(dialogo).getByRole("status").textContent).toBe("");
  expect(compartir.readOnly).toBe(true);
  expect(compartir.autocomplete).toBe("off");
  expect(compartir.value === codigo).toBe(true);
  expect(document.body.textContent?.includes(codigo)).toBe(false);
  expect(screen.queryByRole("button", { name: codigo })).toBeNull();
  const cierre = vi.fn();
  dialogo.addEventListener("close", cierre);
  fireEvent.keyDown(compartir, { key: "Tab" });
  expect(cierre).not.toHaveBeenCalled();
  expect(fireEvent.keyDown(compartir, { key: "Escape" })).toBe(false);
  expect(cierre).toHaveBeenCalledOnce();
  expect(compartir.value.length).toBe(0);
  expect(screen.queryByLabelText("Código para compartir")).toBeNull();
  expect(document.activeElement).toBe(boton("Crear invitación"));
  expect(location.href.includes(codigo)).toBe(false);
  expect(localStorage.length + sessionStorage.length).toBe(0);
});

test.each([
  [201, { message: codigo }],
  [403, { message: marcador }],
  [200, {}],
  [200, { message: codigo, extra: marcador }],
  [200, { message: marcador }],
  [200, { message: codigo.slice(1) }],
  [200, { message: codigo + "x" }],
  [200, { message: "!" + codigo.slice(1) }],
  [200, { message: codigo.slice(1) + "/" }],
] as const)("la emisión rechaza el resultado incorrecto #%#", async (status, datos) => {
  montar();
  pedir.mockResolvedValueOnce(Response.json(datos, { status }));
  const campo = emitir();
  expect((await screen.findByRole("alert")).textContent).toBe(
    "No se pudo crear la invitación. Inténtelo más tarde.",
  );
  expect(document.body.textContent).not.toContain(marcador);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(campo.value).toBe(correo);
  expect(router.refresh).not.toHaveBeenCalled();
});

test("si se corta la conexión conserva el correo y permite repetir", async () => {
  montar();
  pedir.mockRejectedValueOnce(Error(marcador));
  const campo = emitir();
  expect((await screen.findByRole("alert")).textContent).toBe(
    "No se pudo crear la invitación. Inténtelo más tarde.",
  );
  expect(campo.value).toBe(correo);
  pedir.mockResolvedValueOnce(Response.json({ message: codigo }));
  fireEvent.click(boton("Crear invitación"));
  await screen.findByRole("dialog");
  expect(screen.queryByRole("alert")).toBeNull();
});

test("copia explícita, selección manual si se rechaza y cierre sin conservar el código", async () => {
  const copiar = vi.fn().mockRejectedValueOnce(Error(marcador)).mockResolvedValueOnce(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText: copiar } });
  montar();
  pedir.mockResolvedValueOnce(Response.json({ message: codigo }));
  emitir();
  const dialogo = await screen.findByRole("dialog");
  expect(copiar).not.toHaveBeenCalled();
  fireEvent.click(boton("Copiar código"));
  await within(dialogo).findByText(
    "No se pudo copiar. Seleccione el código y cópielo manualmente.",
  );
  expect(copiar).toHaveBeenCalledWith(codigo);
  const campo = within(dialogo).getByLabelText<HTMLInputElement>("Código para compartir");
  expect(campo.selectionStart).toBe(0);
  expect(campo.selectionEnd).toBe(43);
  fireEvent.click(boton("Copiar código"));
  await within(dialogo).findByText("Código copiado.");
  fireEvent.click(boton("Cerrar"));
  expect(screen.queryByLabelText("Código para compartir")).toBeNull();
  expect(document.activeElement).toBe(boton("Crear invitación"));
});

test("otra emisión descarta inmediatamente la anterior y desmontar olvida el diálogo", async () => {
  const vista = montar();
  pedir.mockResolvedValueOnce(Response.json({ message: codigo }));
  emitir();
  await screen.findByRole("dialog");
  const resolver = aplazar();
  emitir();
  expect(screen.queryByLabelText("Código para compartir")).toBeNull();
  const nuevo = "Z".repeat(43);
  await resolver(nuevo);
  expect(screen.getByLabelText<HTMLInputElement>("Código para compartir").value === nuevo).toBe(
    true,
  );
  vista.unmount();
  montar();
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("al reintentar el canje desaparece el aviso mientras llega la respuesta", { timeout: 35_000 }, async () => {
  montar();
  const formulario = within(screen.getByRole("form", { name: "Aceptar invitación" }));
  canjear("inválido");
  expect(formulario.getByRole("alert").textContent).toBe(invalida);

  const resolver = aplazar();
  const campo = canjear();
  try {
    expect(pedir).toHaveBeenCalledOnce();
    expect(formulario.queryByRole("alert")).toBeNull();
    expect(formulario.queryByRole("status")).toBeNull();
    expect(formulario.queryByText(aceptada)).toBeNull();
    expect(boton("Aceptar invitación").hasAttribute("disabled")).toBe(true);
    expect(router.refresh).not.toHaveBeenCalled();
  } finally {
    await resolver(aceptada);
  }
  expect(formulario.getByRole("status").textContent).toBe(aceptada);
  expect(formulario.queryByRole("alert")).toBeNull();
  expect(campo.value).toBe("");
  expect(boton("Aceptar invitación").hasAttribute("disabled")).toBe(false);
  expect(router.refresh).toHaveBeenCalledOnce();
});

test("canje único, recortado y con confirmación estricta antes de refrescar", async () => {
  montar();
  const resolver = aplazar();
  const campo = canjear("  " + codigo + " ");
  expect(campo.autocomplete).toBe("off");
  expect(campo.getAttribute("spellcheck")).toBe("false");
  expect(campo.form?.getAttribute("aria-label")).toBe("Aceptar invitación");
  expect(campo.readOnly).toBe(true);
  expect(boton("Aceptar invitación").hasAttribute("disabled")).toBe(true);
  expect(fireEvent.submit(campo.form!)).toBe(false);
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(pedir).toHaveBeenCalledWith(
    "/api/cuenta/invitaciones",
    expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo }),
    }),
  );
  expect(router.refresh).not.toHaveBeenCalled();
  await resolver(aceptada);
  expect(campo.value).toBe("");
  expect(screen.getByText(aceptada).getAttribute("role")).toBe("status");
  expect(router.refresh).toHaveBeenCalledOnce();
  pedir.mockResolvedValueOnce(Response.json({ message: marcador }, { status: 400 }));
  canjear();
  expect((await screen.findByRole("alert")).textContent).toBe(invalida);
  expect(screen.queryByText(aceptada)).toBeNull();
  expect(router.refresh).toHaveBeenCalledOnce();
});

test.each([
  "",
  "  ",
  codigo.slice(1),
  codigo + "a",
  "/" + codigo.slice(1),
  codigo.slice(1) + "!",
  " ".repeat(5) + ".".repeat(43),
])("rechaza localmente el formato #%#", (valor) => {
  montar();
  const campo = canjear(valor);
  expect(screen.getByRole("alert").textContent).toBe(invalida);
  expect(campo.value).toBe("");
  expect(pedir).not.toHaveBeenCalled();
});

test.each([
  [400, { message: marcador }],
  [401, { message: marcador }],
  [403, { message: marcador }],
  [503, { message: marcador }],
  [201, { message: aceptada }],
  [200, { message: marcador }],
  [200, { message: aceptada, extra: marcador }],
  [200, {}],
] as const)("el canje no muestra datos libres del servidor #%#", async (status, datos) => {
  montar();
  pedir.mockResolvedValueOnce(Response.json(datos, { status }));
  const campo = canjear();
  expect((await screen.findByRole("alert")).textContent).toBe(status === 400 ? invalida : fallo);
  expect(campo.value).toBe("");
  expect(document.body.textContent).not.toContain(marcador);
  expect(screen.queryByText(aceptada)).toBeNull();
  expect(router.refresh).not.toHaveBeenCalled();
});

test("fallos de red y JSON en el canje", async () => {
  montar();
  pedir.mockRejectedValueOnce(Error(marcador));
  const campo = canjear();
  expect((await screen.findByRole("alert")).textContent).toBe(fallo);
  expect(campo.value).toBe("");
  pedir.mockResolvedValueOnce(new Response(marcador));
  canjear();
  expect((await screen.findByRole("alert")).textContent).toBe(fallo);
  expect(campo.value).toBe("");
  expect(router.refresh).not.toHaveBeenCalled();
});

test("cancelar vacía el campo y una respuesta tardía no interfiere con el siguiente intento", async () => {
  montar();
  const resolver = aplazar();
  const campo = canjear();
  fireEvent.click(boton("Cancelar"));
  expect(campo.value).toBe("");
  expect(document.activeElement).toBe(campo);
  expect(screen.queryByRole("alert")).toBeNull();
  const segundo = aplazar();
  canjear();
  await resolver(aceptada);
  expect(router.refresh).not.toHaveBeenCalled();
  expect(campo.readOnly).toBe(true);
  await segundo(aceptada);
  expect(router.refresh).toHaveBeenCalledOnce();
});

test("desmontar invalida las respuestas de ambas operaciones", async () => {
  const vista = montar();
  const crear = aplazar();
  emitir();
  const aceptar = aplazar();
  canjear();
  vista.unmount();
  await crear(codigo);
  await aceptar(aceptada);
  expect(router.refresh).not.toHaveBeenCalled();
});

test("cada integrante muestra su rol y solo el miembro permite retirada", { timeout: 35_000 }, () => {
  const { container } = render(
    <Equipo nombre="Estudio" integrantes={[titular, { id: "2", correo, rol: "miembro" }]} />,
  );
  const lista = within(container.querySelector<HTMLElement>(".miembros-despacho")!);
  const propietario = within(lista.getByText(titular.correo).closest("li")!);
  const miembro = within(lista.getByText(correo).closest("li")!);
  expect(propietario.getByText("Titular")).toBeTruthy();
  expect(propietario.queryByText("Miembro")).toBeNull();
  expect(propietario.queryByRole("button")).toBeNull();
  expect(miembro.getByText("Miembro")).toBeTruthy();
  expect(miembro.queryByText("Titular")).toBeNull();
  expect(miembro.getByRole("button", { name: "Retirar a " + correo })).toBeTruthy();
});

test("renombrar y retirar conservan sus peticiones, diálogos, anuncios y refrescos", async () => {
  render(<Equipo nombre="Estudio" integrantes={[titular, { id: "2", correo, rol: "miembro" }]} />);
  const nombre = screen.getByLabelText<HTMLInputElement>("Nombre del despacho");
  expect(nombre.value).toBe("Estudio");
  expect(nombre.getAttribute("spellcheck")).toBe("false");
  expect(screen.getByRole("status").textContent).toBe("");
  expect(screen.getByText("Equipo").tabIndex).toBe(-1);
  fireEvent.change(nombre, { target: { value: "  Prado  " } });
  const guardar = aplazar();
  expect(fireEvent.submit(nombre.form!)).toBe(false);
  expect(screen.getByRole("status").textContent).toBe("");
  expect(screen.queryByRole("alert")).toBeNull();
  await guardar("Guardado");
  await screen.findByText("Nombre guardado.");
  expect(pedir.mock.calls[0][1]?.body).toBe(
    JSON.stringify({ accion: "renombrar", nombre: "Prado" }),
  );
  expect(router.refresh).toHaveBeenCalledOnce();
  expect(screen.getByText("Titular")).toBeTruthy();
  expect(screen.getByText("Miembro")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Retirar a " + titular.correo })).toBeNull();
  fireEvent.click(boton("Retirar a " + correo));
  expect(screen.getByText("¿Quiere retirar a " + correo + " del despacho?")).toBeTruthy();
  fireEvent.click(boton("Cancelar"));
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(boton("Retirar a " + correo));
  pedir.mockResolvedValueOnce(Response.json({ message: "Sin acceso" }, { status: 400 }));
  fireEvent.click(boton("Retirar acceso"));
  expect((await screen.findByRole("alert")).textContent).toBe("Sin acceso");
  expect(screen.getByRole("status").textContent).toBe("");
  fireEvent.click(boton("Cancelar"));
  expect(screen.queryByText("¿Quiere retirar a " + correo + " del despacho?")).toBeNull();
  fireEvent.click(boton("Retirar a " + correo));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(router.refresh).toHaveBeenCalledOnce();
  pedir.mockResolvedValueOnce(Response.json({}));
  fireEvent.click(boton("Retirar acceso"));
  await screen.findByText("Acceso retirado.");
  expect(pedir.mock.calls[2][1]?.body).toBe(JSON.stringify({ accion: "retirar", miembro: "2" }));
  expect(router.refresh).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByText("Equipo"));
});

test("renombrar informa de errores sin refrescar", async () => {
  montar();
  pedir.mockResolvedValueOnce(new Response("sin json", { status: 500 }));
  fireEvent.click(boton("Guardar nombre"));
  await screen.findByText("No se pudo guardar el cambio. Inténtelo de nuevo.");
  pedir.mockRejectedValueOnce(Error());
  fireEvent.click(boton("Guardar nombre"));
  await screen.findByText(
    "No se pudo conectar con Cotejo. Revise la conexión e inténtelo de nuevo.",
  );
  expect(router.refresh).not.toHaveBeenCalled();
});

test("al salir de la página se descartan el diálogo y el código escrito antes de volver atrás", async () => {
  montar();
  pedir.mockResolvedValueOnce(Response.json({ message: codigo }));
  emitir();
  await screen.findByRole("dialog");
  fireEvent(window, new Event("pagehide"));
  expect(screen.queryByLabelText("Código para compartir")).toBeNull();
  const campo = screen.getByLabelText<HTMLInputElement>("Código de invitación");
  fireEvent.change(campo, { target: { value: codigo } });
  fireEvent(window, new Event("pagehide"));
  expect(campo.value.length).toBe(0);
});

test("salir durante la emisión o el canje impide que una respuesta tardía restaure datos", async () => {
  montar();
  const crear = aplazar();
  emitir();
  const aceptar = aplazar();
  const campo = canjear();
  fireEvent(window, new Event("pagehide"));
  await crear(codigo);
  await aceptar(aceptada);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(campo.value.length).toBe(0);
  expect(router.refresh).not.toHaveBeenCalled();
});

test("un fallo de red tras cancelar no publica el error ni vacía el siguiente código", async () => {
  montar();
  let rechazar!: () => void;
  pedir.mockReturnValueOnce(new Promise<Response>((_, rechazo) => (rechazar = rechazo)));
  const campo = canjear();
  fireEvent.click(boton("Cancelar"));
  fireEvent.change(campo, { target: { value: codigo } });
  await act(async () => rechazar());
  expect(screen.queryByRole("alert")).toBeNull();
  expect(campo.value.length).toBe(43);
});
