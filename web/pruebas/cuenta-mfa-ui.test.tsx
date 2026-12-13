// @vitest-environment jsdom
import { StrictMode, useRef } from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import PaginaMfa from "../app/cuenta/mfa/page";
import { useAcceso } from "../componentes/cuenta/Acceso";

const router = vi.hoisted(() => ({ refresh: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../componentes/cuenta/AccesoExterno", () => ({
  AccesoExterno: () => <button>Continuar con Google</button>,
}));

const titulo = "Verificación en dos pasos";
const etiqueta = "Código de verificación";
const correo = "prueba@ejemplo.test";
const clave = "solo-para-pruebas";
const identidad = { id: "01234567-89ab-4cde-89ab-0123456789ab", correo };
const alta = { modo: "alta", semilla: "AZ27".repeat(8) };
const verificar = { modo: "verificar" };
const reto = { mfa: true };
const pedir = vi.fn<typeof fetch>();
function respuesta(datos: unknown, status = 200) {
  pedir.mockResolvedValueOnce(Response.json(datos, { status }));
}

beforeEach(() => {
  vi.clearAllMocks();
  pedir.mockReset();
  vi.stubGlobal("fetch", pedir);
  // jsdom no implementa el ciclo modal nativo.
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

function Mesa({ activa, externa }: { activa?: boolean; externa?: boolean }) {
  const solicitud = useRef<HTMLDialogElement>(null);
  const { cuenta, formulario } = useAcceso({
    correo: activa ? correo : undefined,
    solicitud: externa ? solicitud : undefined,
  });
  return (
    <main>
      <textarea aria-label="Consulta jurídica" defaultValue="Pregunta pendiente" />
      {cuenta}
      {formulario}
    </main>
  );
}

function abrir(modo = "Iniciar sesión") {
  fireEvent.click(screen.getByRole("button", { name: modo }));
  return screen.getByRole("dialog", { name: modo });
}

function credenciales(modo = "Iniciar sesión") {
  const dialogo = abrir(modo);
  const vista = within(dialogo);
  const email = vista.getByLabelText("Correo electrónico");
  expect(document.activeElement).toBe(email);
  expect(vista.queryByRole("alert")).toBeNull();
  fireEvent.change(email, { target: { value: correo } });
  fireEvent.change(vista.getByLabelText("Contraseña"), { target: { value: clave } });
  fireEvent.click(vista.getByRole("button", { name: modo }));
  return dialogo;
}

const mfa = "/api/cuenta/mfa";
const post = (body: object) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const preparar = { ...post({ accion: "preparar" }), cache: "no-store" };
const boton = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const campo = () => screen.getByRole("textbox", { name: etiqueta }) as HTMLInputElement;

function escribir(value: string) {
  fireEvent.change(campo(), { target: { value } });
}

async function enviar(codigo = "012345") {
  escribir(codigo);
  await act(async () => {
    fireEvent.click(boton("Verificar"));
  });
}

async function pagina(modo = verificar) {
  respuesta(modo);
  const vista = render(
    <StrictMode>
      <PaginaMfa />
    </StrictMode>,
  );
  await act(async () => {});
  return vista;
}

test.each([
  ["Crear cuenta", "/api/cuenta", alta],
  ["Iniciar sesión", "/api/sesion", verificar],
] as const)("%s acepta el reto 202 sin abrir sesión", async (modo, ruta, paso) => {
  respuesta(reto, 202);
  respuesta(paso);
  render(<Mesa />);
  const dialogo = credenciales(modo);
  await act(async () => {});
  expect(screen.getByRole("dialog", { name: titulo })).toBe(dialogo);
  expect(screen.queryByLabelText("Correo electrónico")).toBeNull();
  expect(screen.queryByLabelText("Contraseña")).toBeNull();
  expect(screen.queryByText("Continuar con Google")).toBeNull();
  expect(campo()).toBe(document.activeElement);
  expect(router.refresh).not.toHaveBeenCalled();
  respuesta({ ...identidad, codigosRecuperacion: ["reservado"] });
  await enviar();
  expect(pedir.mock.calls).toEqual([
    [ruta, post({ correo, clave })],
    [mfa, expect.objectContaining(preparar)],
    [
      mfa,
      expect.objectContaining({
        ...post({ accion: "confirmar", codigo: "012345" }),
        cache: "no-store",
      }),
    ],
  ]);
  expect(router.refresh).toHaveBeenCalledTimes(1);
  expect(router.replace).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByDisplayValue("Pregunta pendiente")).toBeTruthy();
  expect(screen.queryByText("reservado")).toBeNull();
  const nuevo = within(abrir());
  expect((nuevo.getByLabelText("Contraseña") as HTMLInputElement).value).toBe("");
  expect((nuevo.getByLabelText("Correo electrónico") as HTMLInputElement).value).toBe("");
});

test.each([
  [200, reto],
  [201, reto],
  [204, null],
  [202, { mfa: false }],
  [202, { mfa: true, extra: 1 }],
  [202, {}],
  [202, "html"],
  [401, reto],
] as const)("rechaza el primer factor imprevisto %i %#", async (status, body) => {
  pedir.mockResolvedValueOnce(
    typeof body === "string" || body === null
      ? new Response(body, { status })
      : Response.json(body, { status }),
  );
  render(<Mesa />);
  credenciales();
  expect((await screen.findByRole("alert")).textContent).toBe(
    "No se pudo completar la solicitud. Inténtelo de nuevo.",
  );
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(router.refresh).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Contraseña")).toBeTruthy();
});

test("avisa del fallo, bloquea el doble envío y permite cambiar de modo", async () => {
  const pendiente = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(pendiente.promise);
  render(<Mesa />);
  const dialogo = credenciales();
  const vista = within(dialogo);
  expect(boton("Un momento…").disabled).toBe(true);
  expect(screen.queryByRole("alert")).toBeNull();
  for (const nombre of ["Correo electrónico", "Contraseña"]) {
    expect((vista.getByLabelText(nombre) as HTMLInputElement).readOnly).toBe(true);
  }
  expect(fireEvent.submit(dialogo.querySelector("form")!)).toBe(false);
  expect(pedir).toHaveBeenCalledTimes(1);
  await act(async () =>
    pendiente.resolve(Response.json({ message: "  Revise sus datos  " }, { status: 401 })),
  );
  expect(screen.getByRole("alert").textContent).toBe("Revise sus datos");
  fireEvent.click(vista.getByRole("button", { name: "Crear cuenta" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(vista.getByText("Continuar con Google")).toBeTruthy();
  expect(vista.getByLabelText("Contraseña").getAttribute("autocomplete")).toBe("new-password");
  fireEvent.change(vista.getByLabelText("Contraseña"), { target: { value: clave } });
  pedir.mockRejectedValueOnce(Error());
  fireEvent.click(vista.getByRole("button", { name: "Crear cuenta" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/conectar con Cotejo/);
  expect(vista.getByRole("button", { name: "Crear cuenta" }).hasAttribute("disabled")).toBe(false);
});

test("el retorno de localhost abre una sola vez y limpia la clave visible al cerrar", () => {
  history.replaceState(null, "", "/mesa?x=1#iniciar-sesion");
  render(<Mesa externa />);
  expect(location.hash).toBe("");
  expect(location.search).toBe("?x=1");
  const dialogo = screen.getByRole("dialog", { name: "Iniciar sesión" });
  expect(document.activeElement).toBe(screen.getByLabelText("Correo electrónico"));
  const entrada = screen.getByLabelText("Contraseña") as HTMLInputElement;
  expect(entrada.autocomplete).toBe("current-password");
  expect(entrada.getAttribute("spellcheck")).toBe("false");
  expect(screen.getByLabelText("Correo electrónico").getAttribute("spellcheck")).toBe("false");
  expect(entrada.getAttribute("aria-describedby")).toBe(
    screen.getByText("De 12 a 128 caracteres.").id,
  );
  expect(entrada.minLength).toBe(12);
  expect(entrada.maxLength).toBe(128);
  expect(entrada.required).toBe(true);
  expect(
    screen.getByRole("textbox", { name: "Correo electrónico" }).getAttribute("autocomplete"),
  ).toBe("username");
  expect(entrada.type).toBe("password");
  fireEvent.change(entrada, { target: { value: clave } });
  fireEvent.click(boton("Mostrar contraseña"));
  expect(entrada.getAttribute("type")).toBe("text");
  expect(boton("Ocultar contraseña")).toBeTruthy();
  fireEvent.click(within(dialogo).getByLabelText("Cerrar"));
  const nueva = within(abrir()).getByLabelText("Contraseña") as HTMLInputElement;
  expect(nueva.value).toBe("");
  expect(nueva.type).toBe("password");
  history.replaceState(null, "", "/");
});

test("cerrar y reabrir descarta un primer factor tardío", async () => {
  const t = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(t.promise);
  render(<Mesa />);
  credenciales();
  fireEvent.click(boton("Cerrar"));
  abrir();
  await act(async () => t.resolve(Response.json(reto, { status: 202 })));
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("Correo electrónico")).toBe(document.activeElement);
});

test("cierre de sesión conserva DELETE, errores y estados de éxito", async () => {
  render(<Mesa activa />);
  expect(screen.getByText(correo)).toBeTruthy();
  expect(screen.getByRole("link", { name: "Conexiones" }).getAttribute("href")).toBe(
    "/integraciones",
  );
  respuesta({ message: "Fallo al salir" }, 503);
  fireEvent.click(boton("Cerrar sesión"));
  expect(boton("Cerrando sesión…").disabled).toBe(true);
  expect((await screen.findByRole("alert")).textContent).toBe("Fallo al salir");
  const replace = vi.fn();
  vi.stubGlobal("window", Object.create(window, { location: { value: { replace } } }));
  for (const status of [200, 204]) {
    pedir.mockResolvedValueOnce(new Response(null, { status }));
    await act(async () => {
      fireEvent.click(boton("Cerrar sesión"));
    });
    expect(pedir).toHaveBeenLastCalledWith("/api/sesion", { method: "DELETE" });
    expect(replace).toHaveBeenLastCalledWith("/mesa");
    replace.mockClear();
  }
});

test.each([alta, verificar])(
  "retorno externo en frío con $modo y envío por teclado",
  async (modo) => {
    await pagina(modo);
    expect(screen.getByRole("heading", { name: titulo, level: 1 })).toBeTruthy();
    const entrada = campo();
    expect(entrada).toBe(document.activeElement);
    expect(entrada.type).toBe("text");
    expect(entrada.inputMode).toBe("numeric");
    expect(entrada.autocomplete).toBe("one-time-code");
    expect(entrada.required).toBe(true);
    expect(entrada.pattern).toBe("[0-9]{6}");
    expect(
      screen.getByRole("textbox", { name: etiqueta, description: /aplicación autenticadora/ }),
    ).toBe(entrada);
    expect(boton("Verificar").type).toBe("submit");
    expect(boton("Cancelar").type).toBe("button");
    expect(pedir.mock.calls).toEqual([[mfa, expect.objectContaining(preparar)]]);
    const configuracion = screen.queryByLabelText("Clave de configuración");
    if (modo === alta) {
      expect(screen.queryByRole("definition", { name: "Clave de configuración" })).toBe(
        configuracion,
      );
      expect(configuracion?.textContent === alta.semilla).toBe(true);
      expect(screen.getByText(/aplicación autenticadora/i)).toBeTruthy();
    } else {
      expect(configuracion).toBeNull();
      expect(screen.queryByText(/Clave de configuración/)).toBeNull();
    }
    respuesta(identidad);
    escribir("000001");
    // Enter activa el submit nativo del formulario.
    await act(async () => {
      fireEvent.submit(entrada.form!);
    });
    expect(pedir).toHaveBeenLastCalledWith(
      mfa,
      expect.objectContaining(post({ accion: "confirmar", codigo: "000001" })),
    );
    expect(router.replace.mock.calls).toEqual([["/mesa"]]);
    expect(router.refresh).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Clave de configuración")).toBeNull();
    expect(screen.queryByLabelText(etiqueta)).toBeNull();
  },
);

test("sin reto en frío vuelve directamente a la entrada", async () => {
  respuesta({ message: "privado" }, 401);
  render(<PaginaMfa />);
  await act(async () => {});
  expect(router.replace.mock.calls).toEqual([["/mesa#iniciar-sesion"]]);
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(pedir).toHaveBeenCalledTimes(1);
});

test.each([
  [201, verificar],
  [200, { modo: "otro" }],
  [200, { ...verificar, semilla: alta.semilla }],
  [200, { ...alta, extra: true }],
  [200, { modo: "alta" }],
  ...["A".repeat(31), "A".repeat(33), "a".repeat(32), "A".repeat(31) + "8", "1".repeat(32)].map(
    (semilla) => [200, { ...alta, semilla }] as const,
  ),
  [403, alta],
  [503, verificar],
  [429, verificar],
  [200, "html"],
  [0, null],
] as const)(
  "preparación inválida %i %#, sin filtraciones y con reintento",
  async (status, datos) => {
    simular(status, datos);
    respuesta(verificar);
    render(<PaginaMfa />);
    const aviso = await screen.findByRole("alert");
    expect(aviso.textContent).toMatch(status === 429 ? /Espere/ : /No se pudo/);
    expect(screen.queryByLabelText("Clave de configuración")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    await act(async () => {
      fireEvent.click(boton("Reintentar"));
    });
    expect(campo()).toBe(document.activeElement);
    expect(pedir).toHaveBeenCalledTimes(2);
    expect(router.replace).not.toHaveBeenCalled();
  },
);

function simular(status: number, datos: unknown) {
  if (!status) pedir.mockRejectedValueOnce(Error("detalle interno"));
  else if (datos === "html") pedir.mockResolvedValueOnce(new Response("html", { status }));
  else respuesta(datos, status);
}

test.each(["", "12345", "1234567", "12345a", "１２３４５６", " 12345", "123456 "])(
  "formato inválido %#",
  async (valor) => {
    await pagina();
    await enviar(valor);
    expect(screen.getByRole("alert").textContent).toMatch(/6 cifras/);
    expect(campo().value).toBe("");
    expect(document.activeElement).toBe(campo());
    expect(pedir).toHaveBeenCalledTimes(1);
  },
);

test.each([
  [200, { ...identidad, id: "x" }],
  [200, { ...identidad, correo: "x" }],
  [200, { correo }],
  [200, { id: identidad.id }],
  [200, "html"],
  [201, identidad],
  [401, identidad],
  [403, identidad],
  [429, identidad],
  [503, { message: "detalle interno" }],
  [0, null],
] as const)("confirmación rechazada %i %#, limpia y permite reintentar", async (status, datos) => {
  await pagina();
  simular(status, datos);
  await enviar();
  const aviso = screen.getByRole("alert").textContent;
  expect(aviso).not.toMatch(/detalle interno/);
  if (status !== 401) expect(aviso).not.toMatch(/caducado/);
  expect(aviso).toMatch(status === 429 ? /Espere/ : status === 401 ? /caducado/ : /No se pudo/);
  expect(campo().value).toBe("");
  expect(document.activeElement).toBe(campo());
  expect(router.replace).not.toHaveBeenCalled();
  respuesta(identidad);
  await enviar();
  expect(router.replace.mock.calls).toEqual([["/mesa"]]);
});

test("cancelar en la página requiere un 200 y solo entonces vuelve a la mesa", async () => {
  await pagina(alta);
  escribir("000001");
  pedir.mockResolvedValueOnce(new Response(null, { status: 204 }));
  await act(async () => {
    fireEvent.click(boton("Cancelar"));
  });
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(campo().value).toBe("");
  expect(router.replace).not.toHaveBeenCalled();
  respuesta({});
  await act(async () => {
    fireEvent.click(boton("Cancelar"));
  });
  expect(pedir).toHaveBeenLastCalledWith(
    "/api/sesion",
    expect.objectContaining({ method: "DELETE" }),
  );
  expect(router.replace.mock.calls).toEqual([["/mesa"]]);
});

test("cancelar en el diálogo restituye el acceso local sin refrescar", async () => {
  respuesta(reto, 202);
  respuesta(alta);
  render(<Mesa />);
  const dialogo = credenciales("Crear cuenta");
  await act(async () => {});
  const t = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(t.promise);
  fireEvent.click(boton("Cancelar"));
  expect(boton("Cancelar").disabled).toBe(true);
  fireEvent.click(boton("Cancelar"));
  expect(pedir).toHaveBeenCalledTimes(3);
  await act(async () => t.resolve(Response.json({})));
  expect(screen.getByRole("dialog", { name: "Iniciar sesión" })).toBe(dialogo);
  expect(document.activeElement).toBe(screen.getByLabelText("Correo electrónico"));
  expect(screen.queryByLabelText("Clave de configuración")).toBeNull();
  expect(screen.getByDisplayValue("Pregunta pendiente")).toBeTruthy();
  expect(router.replace).not.toHaveBeenCalled();
  expect(router.refresh).not.toHaveBeenCalled();
});

test("un submit en curso impide duplicar y cancelar, Escape descarta los datos y la respuesta tardía", async () => {
  respuesta(reto, 202);
  respuesta(alta);
  render(<Mesa />);
  const dialogo = credenciales() as HTMLDialogElement;
  await act(async () => {});
  const t = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(t.promise);
  escribir("012345");
  const form = campo().form!;
  expect(fireEvent.submit(form)).toBe(false);
  fireEvent.submit(form);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(boton("Verificar").disabled).toBe(true);
  expect(boton("Cancelar").disabled).toBe(true);
  expect(campo().readOnly).toBe(true);
  fireEvent.click(boton("Cancelar"));
  // Escape produce cancel y, salvo preventDefault, close en un dialog nativo.
  fireEvent.keyDown(dialogo, { key: "Escape" });
  if (fireEvent(dialogo, new Event("cancel", { cancelable: true }))) act(() => dialogo.close());
  await act(async () => t.resolve(Response.json(identidad)));
  expect(pedir).toHaveBeenCalledTimes(3);
  expect(router.refresh).not.toHaveBeenCalled();
  abrir();
  expect(screen.queryByLabelText(etiqueta)).toBeNull();
  expect(screen.queryByLabelText("Clave de configuración")).toBeNull();
});

test("desmontar durante la preparación ignora un rechazo tardío sin DELETE", async () => {
  const t = Promise.withResolvers<Response>();
  pedir.mockReturnValueOnce(t.promise);
  const vista = render(<PaginaMfa />);
  await act(async () => {});
  expect(screen.getByRole("status")).toBeTruthy();
  expect(boton("Cancelar").disabled).toBe(true);
  vista.unmount();
  await act(async () => t.resolve(new Response(null, { status: 401 })));
  expect(router.replace).not.toHaveBeenCalled();
  expect(pedir).toHaveBeenCalledTimes(1);
});

test("si caduca en el diálogo permite empezar de nuevo sin redirigir", async () => {
  respuesta(reto, 202);
  respuesta({}, 401);
  render(<Mesa />);
  credenciales();
  expect((await screen.findByRole("alert")).textContent).toMatch(/caducado/);
  respuesta({});
  await act(async () => {
    fireEvent.click(boton("Cancelar"));
  });
  expect(router.replace).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Correo electrónico")).toBe(document.activeElement);
});

test("el acceso sin fragmento no se abre y una sesión iniciada tampoco lo reabre", () => {
  history.replaceState(null, "", "/mesa#otra");
  const vista = render(<Mesa externa />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(location.hash).toBe("#otra");
  history.replaceState(null, "", "/mesa#iniciar-sesion");
  vista.rerender(<Mesa externa activa />);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(location.hash).toBe("");
  history.replaceState(null, "", "/");
});

test("las instrucciones de alta y entrada y los límites se corresponden con cada formulario", () => {
  render(<Mesa />);
  const dialogo = within(abrir("Crear cuenta"));
  expect(dialogo.getByText(/Guarde sus consultas/)).toBeTruthy();
  expect(dialogo.getByText(/Ya tiene cuenta/)).toBeTruthy();
  const email = dialogo.getByLabelText("Correo electrónico") as HTMLInputElement;
  expect(email.type).toBe("email");
  expect(email.required).toBe(true);
  expect(email.maxLength).toBe(254);
  fireEvent.click(dialogo.getByRole("button", { name: "Iniciar sesión" }));
  expect(dialogo.getByText(/Retome sus consultas/)).toBeTruthy();
  expect(dialogo.getByText(/Aún no tiene cuenta/)).toBeTruthy();
});

test("el retorno permite saltar al contenido y respeta la CSP sin estilos en línea en el HTML inicial", () => {
  const vista = render(<PaginaMfa />);
  expect(screen.getByRole("main").id).toBe("contenido");
  expect(vista.container.querySelector("[style]")).toBeNull();
  vista.unmount();
});
