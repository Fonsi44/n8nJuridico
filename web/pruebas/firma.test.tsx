// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Exportar } from "../componentes/redaccion/Exportar";
import { readFileSync } from "node:fs";
import { useState, type ComponentProps } from "react";
import { nombreEnDestino, type OpcionEscrito } from "../lib/salidas/contrato";
import { decodificar } from "../lib/chat/flujo";
import { componer, escrito, insertar, reunirCitas, nuevoEscrito } from "../lib/redaccion/escrito";

vi.mock("../componentes/redaccion/Copia", () => ({
  // El alias de Copia no se resuelve en Vitest. El nombre pertenece al montaje
  // y la revisión al destino, como en Copia y RevisionSalida.
  Copia: function Copia({ destino }: { destino: OpcionEscrito }) {
    const [nombre, nombrar] = useState("Escrito");
    return (
      <>
        <label>
          Nombre de la copia
          <input value={nombre} onChange={(e) => nombrar(e.currentTarget.value)} />
        </label>
        <p>{nombreEnDestino(destino.servicio, nombre)}</p>
        <RevisionDoble key={destino.servicio} />
      </>
    );
  },
}));
function RevisionDoble() {
  const [revisada, revisar] = useState(false);
  return revisada ? (
    <button>Autorizar copia</button>
  ) : (
    <button onClick={() => revisar(true)}>Revisar copia</button>
  );
}
const pedir = vi.fn<typeof fetch>();
const crear = vi.fn<(b: Blob) => string>(() => "blob:http://localhost/prueba");
const revocar = vi.fn();
const nombres: string[] = [];
const pesada = { timeout: 35_000 };
const preparar = "Preparar para AutoFirma";
const confirmar = "Confirmar y descargar PDF sin firmar";

const dialogo = HTMLDialogElement.prototype;
const original = { showModal: dialogo.showModal, close: dialogo.close };
beforeEach(() => {
  vi.useFakeTimers();
  pedir.mockReset();
  nombres.length = 0;
  vi.stubGlobal("fetch", pedir);
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = crear;
      static revokeObjectURL = revocar;
    },
  );
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    expect(this.isConnected).toBe(true);
    expect(this.href).toBe("blob:http://localhost/prueba");
    nombres.push(this.download);
  });
  dialogo.showModal = function () {
    this.open = true;
  };
  dialogo.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  for (const [k, v] of Object.entries(original)) {
    if (v) Reflect.set(dialogo, k, v);
    else Reflect.deleteProperty(dialogo, k);
  }
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function ejemplo() {
  const escrito = nuevoEscrito();
  escrito.titulo = "Caso ficticio";
  escrito.apartados[0][0].texto = "Cambio sin guardar";
  return {
    id: "asunto",
    escrito,
    documento: componer(escrito, []),
    ocupado: false,
    nube: { editores: [], acceso: "propio", compartido: false, version: null },
  };
}
function abrir() {
  fireEvent.click(screen.getByRole("button", { name: "Exportar" }));
  return within(screen.getByRole("dialog", { name: "Exportar escrito" }));
}
function montar(props: ComponentProps<typeof Exportar> = ejemplo()) {
  const vista = render(<Exportar {...props} />);
  const d = abrir();
  const boton = (name: string | RegExp) => d.getByRole<HTMLButtonElement>("button", { name });
  const pulsar = (name: string | RegExp) => fireEvent.click(boton(name));
  return { ...vista, d, boton, pulsar };
}
test("abrir y revisar para AutoFirma no descarga nada", pesada, () => {
  const { pulsar, d } = montar();
  expect(pedir).not.toHaveBeenCalled();
  pulsar(preparar);
  expect(d.getByRole("heading", { name: "PDF sin firmar" })).toBe(document.activeElement);
  expect(d.getByText("Cambio sin guardar")).toBeTruthy();
  expect(pedir).not.toHaveBeenCalled();
  expect(crear).not.toHaveBeenCalled();
});

function pdf(tipo = "application/pdf", status = 200, cuerpo = "abc") {
  return new Response(cuerpo, { status, headers: { "Content-Type": tipo } });
}
function diferir<T>() {
  let resolver!: (v: T) => void;
  let rechazar!: (error: Error) => void;
  const promesa = new Promise<T>((r, fallo) => {
    rechazar = fallo;
    resolver = r;
  });
  return { promesa, resolver, rechazar };
}
function solicitud(i = 0) {
  return pedir.mock.calls[i][1]!.signal!;
}
test("confirma una sola vez, conserva el blob y revoca el enlace al minuto", pesada, async () => {
  const props = ejemplo();
  const { pulsar, d, boton, rerender } = montar(props);
  expect(d.getByText("1 apartado · Sin notas al pie")).toBeTruthy();
  pulsar(preparar);
  rerender(<Exportar {...structuredClone(props)} />);
  const r = pdf("Application/PDF ; charset=binary");
  const datos = new Blob(["x"]);
  vi.spyOn(r, "blob").mockResolvedValue(datos);
  const espera = diferir<Response>();
  pedir.mockReturnValueOnce(espera.promesa);
  act(() => {
    pulsar(confirmar);
    pulsar(confirmar);
  });
  expect(boton(confirmar).disabled).toBe(true);
  expect(d.getByRole("status").textContent).toBe("Preparando PDF…");
  expect(pedir).toHaveBeenCalledTimes(1);
  expect(pedir).toHaveBeenCalledWith("/api/expedientes/asunto/exportar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ escrito: props.escrito, formato: "pdf" }),
    signal: expect.any(AbortSignal),
  });
  expect(solicitud().aborted).toBe(false);
  await act(async () => espera.resolver(r));
  expect(crear).toHaveBeenCalledTimes(1);
  expect(crear.mock.calls[0].at(0)).toBe(datos);
  expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
  expect(document.querySelector("a")).toBeNull();
  expect(d.getByRole("status").textContent).toBe("Se ha iniciado la descarga del PDF sin firmar.");
  vi.advanceTimersByTime(59999);
  expect(revocar).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(revocar).toHaveBeenCalledWith("blob:http://localhost/prueba");
  expect(pedir).toHaveBeenCalledTimes(1);
});

const idConsulta = "00000000-0000-4000-8000-000000000001";
function citasDeEjemplo() {
  const resultado = decodificar()(readFileSync("fixtures/chat-respuesta.sse"));
  if (!resultado) throw Error();
  return reunirCitas([
    {
      id: idConsulta,
      autor: "autor@ejemplo.test",
      pregunta: "Pregunta privada",
      resultado,
    },
  ]);
}

function ejemploConCitas() {
  const props = ejemplo();
  const citas = citasDeEjemplo();
  props.escrito.apartados[1][0].texto = "Segundo apartado";
  props.escrito = insertar(props.escrito, { apartado: 0, tramo: 0, posicion: 7 }, citas[0].id);
  props.escrito = insertar(props.escrito, { apartado: 0, tramo: 1, posicion: 4 }, citas[2].id);
  props.documento = componer(props.escrito, citas);
  return props;
}

function reordenar(props: ReturnType<typeof ejemplo>, nivel: string) {
  const original = props.escrito;
  const copia = nivel === "raíz" ? escrito.parse(original) : structuredClone(original);
  if (nivel === "raíz") {
    expect(Object.keys(copia)).not.toEqual(Object.keys(original));
  } else {
    const tramo = original.apartados[0][0];
    copia.apartados[0][0] = { cita: tramo.cita, texto: tramo.texto };
    expect(Object.keys(copia)).toEqual(Object.keys(original));
    expect(Object.keys(copia.apartados[0][0])).not.toEqual(Object.keys(tramo));
  }
  expect(copia).toStrictEqual(original);
  return copia;
}

for (const nivel of ["raíz", "tramo con cita"]) {
  test(`reordenar las claves de ${nivel} conserva la revisión sin descargar`, pesada, () => {
    const props = ejemploConCitas();
    const copia = reordenar(props, nivel);
    const { pulsar, boton, d, rerender } = montar(props);
    pulsar(preparar);
    rerender(<Exportar {...props} escrito={copia} />);
    expect(d.getByRole("heading", { name: "PDF sin firmar" })).toBeTruthy();
    expect(boton(confirmar).disabled).toBe(false);
    expect(pedir).not.toHaveBeenCalled();
    expect(crear).not.toHaveBeenCalled();
    expect(nombres).toEqual([]);
  });

  test.each(["fetch", "blob"])(
    `reordenar las claves de ${nivel} conserva la descarga durante %s`,
    pesada,
    async (fase) => {
      const props = ejemploConCitas();
      const copia = reordenar(props, nivel);
      const { pulsar, boton, d, rerender } = montar(props);
      const respuesta = diferir<Response>();
      const cuerpo = diferir<Blob>();
      const r = pdf();
      const leer = vi.spyOn(r, "blob").mockReturnValue(cuerpo.promesa);
      pedir.mockReturnValueOnce(respuesta.promesa);
      pulsar(preparar);
      pulsar(confirmar);
      const signal = solicitud();
      if (fase === "blob") await act(async () => respuesta.resolver(r));
      expect(leer).toHaveBeenCalledTimes(fase === "blob" ? 1 : 0);
      rerender(<Exportar {...props} escrito={copia} />);
      expect(solicitud()).toBe(signal);
      expect(signal.aborted).toBe(false);
      expect(d.getByRole("status").textContent).toBe("Preparando PDF…");
      expect(boton(confirmar).disabled).toBe(true);
      expect(pedir).toHaveBeenCalledTimes(1);
      expect(pedir.mock.calls[0][1]?.body).toBe(
        JSON.stringify({ escrito: props.escrito, formato: "pdf" }),
      );
      expect(crear).not.toHaveBeenCalled();
      expect(nombres).toEqual([]);
      if (fase === "fetch") await act(async () => respuesta.resolver(r));
      const datos = new Blob(["PDF sintético"]);
      await act(async () => cuerpo.resolver(datos));
      expect(pedir).toHaveBeenCalledTimes(1);
      expect(crear).toHaveBeenCalledTimes(1);
      expect(crear.mock.calls[0][0]).toBe(datos);
      expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
    },
  );
}

test("una cita ausente o undefined conserva la misma revisión", pesada, () => {
  const props = ejemplo();
  const copia = structuredClone(props.escrito);
  copia.apartados[0][0].cita = undefined;
  expect(JSON.stringify(copia)).toBe(JSON.stringify(props.escrito));
  const { pulsar, boton, rerender } = montar(props);
  pulsar(preparar);
  rerender(<Exportar {...props} escrito={copia} />);
  expect(boton(confirmar).disabled).toBe(false);
  expect(pedir).not.toHaveBeenCalled();
});

type Escrito = ReturnType<typeof nuevoEscrito>;
const cambiosDeEscrito: [string, (e: Escrito) => void][] = [
  [
    "el título",
    (e) => {
      e.titulo = "Otro título";
    },
  ],
  [
    "un espacio del título",
    (e) => {
      e.titulo += " ";
    },
  ],
  [
    "la plantilla",
    (e) => {
      e.plantilla = "solicitud";
    },
  ],
  [
    "el texto",
    (e) => {
      e.apartados[0][0].texto += " ";
    },
  ],
  [
    "el identificador de cita",
    (e) => {
      e.apartados[0][0].cita = citasDeEjemplo()[2].id;
    },
  ],
  [
    "el orden de tramos citados",
    (e) => {
      const a = e.apartados[0];
      [a[0], a[1]] = [a[1], a[0]];
    },
  ],
  [
    "el orden de apartados",
    (e) => {
      const a = e.apartados;
      [a[0], a[1]] = [a[1], a[0]];
    },
  ],
];
test.each(cambiosDeEscrito)(
  "con vista fija, cambiar %s invalida la revisión y cancela la descarga",
  pesada,
  async (_, cambiar) => {
    const props = ejemploConCitas();
    const otro = structuredClone(props.escrito);
    cambiar(otro);
    expect(escrito.parse(otro)).not.toStrictEqual(props.escrito);
    const { pulsar, d, boton, rerender } = montar(props);
    pulsar(preparar);
    rerender(<Exportar {...props} escrito={otro} />);
    expect(d.queryByText(confirmar)).toBeNull();
    rerender(<Exportar {...props} />);
    expect(d.queryByText(confirmar)).toBeNull();
    expect(pedir).not.toHaveBeenCalled();
    pulsar(preparar);
    const espera = diferir<Response>();
    pedir.mockReturnValueOnce(espera.promesa);
    pulsar(confirmar);
    expect(solicitud().aborted).toBe(false);
    rerender(<Exportar {...props} escrito={otro} />);
    expect(solicitud().aborted).toBe(true);
    expect(d.queryByText(confirmar)).toBeNull();
    rerender(<Exportar {...props} />);
    await act(async () => espera.resolver(pdf()));
    expect(pedir).toHaveBeenCalledTimes(1);
    expect(crear).not.toHaveBeenCalled();
    expect(nombres).toEqual([]);
    expect(d.queryByText(confirmar)).toBeNull();
    expect(boton(preparar).disabled).toBe(false);
  },
);

test("revisión de varios apartados y notas sin datos privados", pesada, () => {
  const props = ejemplo();
  const id = idConsulta;
  const citas = citasDeEjemplo();
  props.escrito.apartados[2][0].texto = "Fin";
  props.escrito = insertar(props.escrito, { apartado: 0, tramo: 0, posicion: 99 }, citas[0].id);
  props.documento = componer(props.escrito, citas);
  const { d, pulsar, boton, rerender } = montar(props);
  expect(d.getByText("2 apartados · 1 nota al pie")).toBeTruthy();
  pulsar(preparar);
  const fechadas = citas.map((c) => ({
    ...c,
    referencia: c.referencia + " · Copia actualizada el 9 de diciembre de 2026.",
  }));
  rerender(<Exportar {...props} documento={componer(props.escrito, fechadas)} />);
  expect(d.queryByText(confirmar)).toBeNull();
  props.escrito = insertar(props.escrito, { apartado: 2, tramo: 0, posicion: 99 }, citas[2].id);
  props.documento = componer(props.escrito, citas);
  rerender(<Exportar {...props} />);
  expect(d.getByText("2 apartados · 2 notas al pie")).toBeTruthy();
  pulsar(preparar);
  const zona = d.getByRole("region", { name: "Texto y referencias" });
  expect(zona.querySelector("strong")?.textContent).toBe("Caso ficticio");
  expect(zona.querySelectorAll("strong")).toHaveLength(3);
  expect(zona.tabIndex).toBe(0);
  for (const texto of [
    "Caso ficticio",
    "Antecedentes",
    "Cambio sin guardar",
    "Conclusión",
    "Fin",
    "BOE-A-2026-20823",
  ])
    expect(zona.textContent).toContain(texto);
  for (const n of props.documento.notas) {
    expect(zona.textContent).toContain("«" + n.literal + "»");
    expect(zona.textContent).toContain(n.numero + ". " + n.referencia);
  }
  for (const texto of [
    id,
    "Pregunta privada",
    "autor@ejemplo.test",
    props.documento.apartados[0].ayuda,
    "Análisis",
  ])
    expect(zona.textContent).not.toContain(texto);
  expect(d.getByText(/fecha de la copia puede cambiar/).textContent).toContain(
    "referencias y la fecha",
  );
  expect(d.getByText(/en AutoFirma/).textContent).toMatch(/certificado.*valid/i);
  pulsar("Volver");
  expect(boton(preparar)).toBe(document.activeElement);
  expect(pedir).not.toHaveBeenCalled();
});
test("el error de impresión permite volver, sin confirmación", pesada, () => {
  const props = ejemplo();
  props.escrito.apartados[0][0].texto = "x\n".repeat(2501);
  props.documento = componer(props.escrito, []);
  const { d, pulsar } = montar(props);
  pulsar(preparar);
  expect(d.getByRole("alert").textContent).toBe(
    "El escrito tiene demasiados saltos de línea. Redúzcalos y vuelva a intentarlo.",
  );
  expect(d.queryByText(confirmar)).toBeNull();
  pulsar("Volver");
  expect(d.queryByRole("alert")).toBeNull();
  expect(pedir).not.toHaveBeenCalled();
});
test("Word y PDF ordinarios conservan nombre y bloqueos", pesada, async () => {
  const { d, pulsar, boton } = montar();
  for (const [etiqueta, formato] of [
    ["Word", "docx"],
    ["PDF", "pdf"],
  ]) {
    pedir.mockResolvedValueOnce(pdf("application/octet-stream"));
    await act(async () => {
      pulsar(new RegExp("Exportar a " + etiqueta));
    });
    expect(nombres.at(-1)).toBe("escrito." + formato);
    expect(d.getByRole("status").textContent).toBe(
      "Se ha iniciado la descarga de escrito." + formato + ".",
    );
    expect(pedir.mock.calls.at(-1)?.[1]?.body).toBe(
      JSON.stringify({ escrito: ejemplo().escrito, formato }),
    );
  }
  pedir.mockReturnValueOnce(new Promise(() => {}));
  pulsar(/Exportar a Word/);
  expect(d.getByRole("status").textContent).toBe("Preparando Word…");
  for (const nombre of [preparar, /Exportar a PDF/, /Exportar a Word/])
    expect(boton(nombre).disabled).toBe(true);
});
function conEditores(): Props {
  const props: Props = ejemplo();
  props.nube.version = "v1";
  props.nube.editores = [
    { servicio: "docs", nombre: "Google Docs", activa: true, conectada: true },
    { servicio: "word", nombre: "Word en OneDrive", activa: true, conectada: true },
  ];
  return props;
}
test("la nube conserva el nombre pero cada destino exige nueva revisión", pesada, () => {
  const { d, pulsar } = montar(conEditores());
  pulsar(preparar);
  fireEvent.click(d.getByLabelText("Google Docs"));
  expect(d.queryByText(preparar)).toBeNull();
  expect(d.queryByText(confirmar)).toBeNull();
  const campo = () => d.getByLabelText<HTMLInputElement>("Nombre de la copia");
  fireEvent.change(campo(), { target: { value: "Informe de consulta" } });
  expect(d.getByText("Informe de consulta")).toBeTruthy();
  pulsar("Revisar copia");
  expect(d.getByText("Autorizar copia")).toBeTruthy();
  fireEvent.click(d.getByLabelText("Word en OneDrive"));
  expect(campo().value).toBe("Informe de consulta");
  expect(d.getByText("Informe de consulta.docx")).toBeTruthy();
  expect(d.queryByText("Autorizar copia")).toBeNull();
  expect(d.queryByText(preparar)).toBeNull();
  expect(d.queryByText(confirmar)).toBeNull();
  pulsar("Revisar copia");
  fireEvent.click(d.getByLabelText("Google Docs"));
  expect(d.queryByText("Autorizar copia")).toBeNull();
  fireEvent.click(d.getByLabelText("Descargar"));
  expect(d.queryByText(confirmar)).toBeNull();
  pulsar(preparar);
  expect(pedir).not.toHaveBeenCalled();
});
test("el radio seleccionado sigue conectado, marcado y con foco", pesada, () => {
  const { d } = montar(conEditores());
  for (const nombre of ["Google Docs", "Word en OneDrive", "Descargar"]) {
    const radio = d.getByLabelText<HTMLInputElement>(nombre);
    radio.focus();
    fireEvent.click(radio);
    expect(radio.isConnected, nombre).toBe(true);
    expect(radio.checked).toBe(true);
    expect(document.activeElement).toBe(radio);
  }
  expect(pedir).not.toHaveBeenCalled();
});

type Props = ComponentProps<typeof Exportar>;
const cambios: [string, (p: Props) => void][] = [
  [
    "ocupado",
    (p) => {
      p.ocupado = true;
    },
  ],
  [
    "vacío",
    (p) => {
      p.escrito = nuevoEscrito();
      p.documento = componer(p.escrito, []);
    },
  ],
  [
    "expediente",
    (p) => {
      p.id = "otro";
    },
  ],
  [
    "texto",
    (p) => {
      p.escrito.apartados[0][0].texto = "nuevo";
    },
  ],
  [
    "vista",
    (p) => {
      p.documento.titulo = "Otro";
    },
  ],
  [
    "acceso",
    (p) => {
      p.nube.acceso = "lectura";
    },
  ],
  [
    "compartido",
    (p) => {
      p.nube.compartido = true;
    },
  ],
  [
    "versión",
    (p) => {
      p.nube.version = "v2";
    },
  ],
];
test.each(cambios)(
  "invalida antes y durante la petición al cambiar %s",
  pesada,
  async (nombre, cambiar) => {
    const props = ejemplo();
    const otro = ejemplo();
    cambiar(otro);
    const { pulsar, boton, d, rerender } = montar(props);
    pulsar(preparar);
    rerender(<Exportar {...otro} />);
    expect(d.queryByText(confirmar)).toBeNull();
    if (["ocupado", "vacío"].includes(nombre)) {
      for (const n of [preparar, /Exportar a PDF/, /Exportar a Word/])
        expect(boton(n).disabled).toBe(true);
      expect(screen.getByText("Exportar").closest("button")?.disabled).toBe(true);
    }
    rerender(<Exportar {...props} />);
    expect(pedir).not.toHaveBeenCalled();
    pulsar(preparar);
    const espera = diferir<Response>();
    pedir.mockReturnValueOnce(espera.promesa);
    pulsar(confirmar);
    rerender(<Exportar {...otro} />);
    expect(solicitud().aborted).toBe(true);
    expect(d.queryByText(confirmar)).toBeNull();
    rerender(<Exportar {...props} />);
    expect(boton(preparar).disabled).toBe(false);
    await act(async () => espera.resolver(pdf()));
    expect(crear).not.toHaveBeenCalled();
    expect(d.getByRole("status").textContent).toBe("");
  },
);
test.each(["fetch", "blob", "Volver", "desmontar"])(
  "descarta la respuesta anterior y respeta el bloqueo nuevo al cancelar en %s",
  pesada,
  async (fase) => {
    const { pulsar, boton, d, unmount } = montar();
    pulsar(preparar);
    const primera = diferir<Response>(),
      segunda = diferir<Response>(),
      cuerpo = diferir<Blob>();
    const r = pdf();
    const leer = vi.spyOn(r, "blob").mockReturnValue(cuerpo.promesa);
    pedir.mockReturnValueOnce(primera.promesa).mockReturnValueOnce(segunda.promesa);
    pulsar(confirmar);
    if (fase === "blob") {
      await act(async () => primera.resolver(r));
      expect(leer).toHaveBeenCalledOnce();
    }
    if (fase === "desmontar") unmount();
    else if (fase === "Volver") pulsar("Volver");
    else {
      pulsar("Cerrar");
      abrir();
    }
    expect(solicitud().aborted).toBe(true);
    if (fase !== "desmontar") {
      expect(d.queryByText(confirmar)).toBeNull();
      pulsar(preparar);
      pulsar(confirmar);
    }
    await act(async () => {
      primera.resolver(r);
      cuerpo.resolver(new Blob(["tarde"]));
    });
    if (fase !== "blob") expect(leer).not.toHaveBeenCalled();
    expect(crear).not.toHaveBeenCalled();
    if (fase === "desmontar") return;
    expect(boton(confirmar).disabled).toBe(true);
    expect(d.getByRole("status").textContent).toBe("Preparando PDF…");
    expect(solicitud(1).aborted).toBe(false);
    await act(async () => segunda.resolver(pdf()));
    expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
  },
);
test("un rechazo tras Volver no publica un error en la revisión siguiente", pesada, async () => {
  const { d, pulsar, boton } = montar();
  const anterior = diferir<Response>();
  const nueva = diferir<Response>();
  pedir.mockReturnValueOnce(anterior.promesa).mockReturnValueOnce(nueva.promesa);
  pulsar(preparar);
  pulsar(confirmar);
  pulsar("Volver");
  pulsar(preparar);
  pulsar(confirmar);
  await act(async () => anterior.rechazar(Error("tardío")));
  expect(d.queryByRole("alert")).toBeNull();
  expect(d.getByRole("status").textContent).toBe("Preparando PDF…");
  expect(boton(confirmar).disabled).toBe(true);
  expect(solicitud(1).aborted).toBe(false);
  await act(async () => nueva.resolver(pdf()));
  expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
});

function diferirCierre() {
  dialogo.close = function () {
    this.open = false;
    setTimeout(() => this.dispatchEvent(new Event("close")), 0);
  };
}
async function cerrarDurante(fase: string) {
  diferirCierre();
  const montaje = montar(conEditores());
  const primera = diferir<Response>();
  const cuerpo = diferir<Blob>();
  const respuesta = pdf();
  const leer = vi.spyOn(respuesta, "blob").mockReturnValue(cuerpo.promesa);
  pedir.mockReturnValueOnce(primera.promesa);
  montaje.pulsar(preparar);
  montaje.pulsar(confirmar);
  expect(pedir).toHaveBeenCalledOnce();
  if (fase === "blob") {
    await act(async () => primera.resolver(respuesta));
    expect(leer).toHaveBeenCalledOnce();
  } else expect(leer).not.toHaveBeenCalled();
  expect(solicitud().aborted).toBe(false);
  montaje.pulsar("Cerrar");
  expect(screen.queryByRole("dialog")).toBeNull();
  async function terminar(falla = false) {
    await act(async () => {
      if (falla) (fase === "blob" ? cuerpo : primera).rechazar(Error("tardío"));
      else if (fase === "blob") cuerpo.resolver(new Blob(["anterior"]));
      else primera.resolver(respuesta);
    });
    if (fase === "fetch") expect(leer).not.toHaveBeenCalled();
    expect(crear).not.toHaveBeenCalled();
    expect(nombres).toEqual([]);
  }
  return { ...montaje, terminar };
}
function entregarCierre() {
  act(() => {
    vi.advanceTimersByTime(0);
  });
}
test.each(["fetch", "blob"])(
  "reabrir durante %s cancela antes del evento y el cierre anterior deja las opciones utilizables",
  pesada,
  async (fase) => {
    const { terminar, pulsar, boton, d } = await cerrarDurante(fase);
    act(() => {
      abrir();
      // Antes de que React desmonte la preparación de la apertura anterior.
      expect(solicitud().aborted).toBe(true);
    });
    expect(d.queryByText(confirmar)).toBeNull();
    expect(boton(preparar).disabled).toBe(false);
    await terminar();
    entregarCierre();
    expect(d.getByLabelText<HTMLInputElement>("Descargar").checked).toBe(true);
    expect(d.getByRole("status").textContent).toBe("");
    expect(d.queryByRole("alert")).toBeNull();
    pulsar(preparar);
    expect(boton(confirmar).disabled).toBe(false);
    expect(pedir).toHaveBeenCalledOnce();
  },
);
test.each(["fetch", "blob"])(
  "el cierre diferido sin reapertura cancela durante %s",
  pesada,
  async (fase) => {
    const { d, terminar } = await cerrarDurante(fase);
    entregarCierre();
    expect(solicitud().aborted).toBe(true);
    expect(d.queryByText(confirmar)).toBeNull();
    expect(d.queryByText("Preparando PDF…")).toBeNull();
    await terminar();
    expect(screen.queryByRole("dialog")).toBeNull();
  },
);
test.each(["fetch", "blob"])(
  "no descarga con el diálogo cerrado aunque termine %s antes del evento",
  pesada,
  async (fase) => {
    const { terminar } = await cerrarDurante(fase);
    await terminar();
    entregarCierre();
    expect(screen.queryByRole("dialog")).toBeNull();
  },
);
test.each([
  ["fetch", false],
  ["fetch", true],
  ["blob", false],
  ["blob", true],
] as const)(
  "ni el cierre ni la continuación de %s (rechazo %s) alteran la segunda confirmación",
  pesada,
  async (fase, falla) => {
    const { terminar, pulsar, boton, d } = await cerrarDurante(fase);
    abrir();
    expect(solicitud().aborted).toBe(true);
    const segunda = diferir<Response>();
    pedir.mockReturnValueOnce(segunda.promesa);
    pulsar(preparar);
    pulsar(confirmar);
    expect(pedir).toHaveBeenCalledTimes(2);
    await terminar(falla);
    entregarCierre();
    expect(boton(confirmar).disabled).toBe(true);
    expect(d.getByRole("status").textContent).toBe("Preparando PDF…");
    expect(d.queryByRole("alert")).toBeNull();
    expect(solicitud(1).aborted).toBe(false);
    const datos = new Blob(["segunda"]);
    const r = pdf();
    vi.spyOn(r, "blob").mockResolvedValue(datos);
    await act(async () => segunda.resolver(r));
    expect(crear).toHaveBeenCalledOnce();
    expect(crear.mock.calls[0][0]).toBe(datos);
    expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
  },
);
test("reabrir desde una nube vuelve a Descargar sin revisar", pesada, () => {
  diferirCierre();
  const { d, pulsar } = montar(conEditores());
  fireEvent.click(d.getByLabelText("Google Docs"));
  pulsar("Revisar copia");
  pulsar("Cerrar");
  abrir();
  expect(d.getByLabelText<HTMLInputElement>("Descargar").checked).toBe(true);
  entregarCierre();
  expect(d.queryByText(confirmar)).toBeNull();
  pulsar(preparar);
  expect(pedir).not.toHaveBeenCalled();
});

const neutro = "No se pudo preparar la descarga. Conserve el escrito y vuelva a intentarlo.";
const fallos: [string, () => Response, string][] = [
  ...[400, 401, 403, 404, 422].map((status): [string, () => Response, string] => [
    String(status),
    () => Response.json({ message: "Aviso " + status }, { status }),
    "Aviso " + status,
  ]),
  [
    "red",
    () => {
      throw Error("interno");
    },
    neutro,
  ],
  ["JSON", () => pdf("text/html", 400), neutro],
  ["esquema", () => Response.json({ message: 42 }, { status: 403 }), neutro],
  ["tipo", () => pdf("application/pdfx"), neutro],
  ["sin tipo", () => pdf(""), neutro],
  ["parcial", () => pdf("application/pdf", 206), neutro],
  ["vacío", () => pdf("application/pdf", 200, ""), neutro],
];
test.each(fallos)(
  "avisa y permite confirmar de nuevo tras fallo %s",
  pesada,
  async (_, fallar, aviso) => {
    const { d, pulsar } = montar();
    pedir.mockImplementationOnce(async () => fallar()).mockResolvedValueOnce(pdf());
    pulsar(preparar);
    await act(async () => {
      pulsar(confirmar);
    });
    expect(d.getByRole("alert").textContent).toBe(aviso);
    expect(d.getByRole("status").textContent).toBe("");
    expect(crear).not.toHaveBeenCalled();
    await act(async () => {
      pulsar(confirmar);
    });
    expect(d.queryByRole("alert")).toBeNull();
    expect(nombres).toEqual(["escrito-para-firmar.pdf"]);
  },
);
