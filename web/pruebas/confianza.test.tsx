// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { Children, isValidElement, type ReactNode } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const verificar = "Pendiente de verificar";
const aprobar = "Pendiente de aprobación";
const inventario = [
  [
    "ubicacion",
    "Ubicación de los datos",
    verificar,
    /consultar legislación.*almacenar documentos.*inferencia.*regiones efectivas.*transferencias/,
  ],
  [
    "subencargados",
    "Subencargados",
    verificar,
    /Falta.*relación contractual.*lista por servicio/,
  ],
  [
    "entrenamiento",
    "Uso de datos y entrenamiento",
    verificar,
    /Faltan.*uso de los datos por servicio.*si se utilizan.*entrenamiento.*conservación/,
  ],
  [
    "cifrado",
    "Cifrado",
    verificar,
    /código local cifra las credenciales de integración.*expedientes.*pida pruebas.*en tránsito, en reposo.*copias/,
  ],
  [
    "acceso",
    "Acceso a la cuenta",
    "Comprobado en local",
    /código local.*sesión.*al confirmar el segundo factor.*Falta verificar el despliegue.*inicio de sesión único del despacho/,
  ],
  [
    "retencion",
    "Conservación y borrado",
    aprobar,
    /Falta aprobar.*conservación.*borrado por clase de dato/,
  ],
  [
    "incidentes",
    "Gestión de incidentes",
    aprobar,
    /Falta aprobar el procedimiento ante incidentes.*avisa al despacho/,
  ],
  [
    "contacto",
    "Contacto",
    aprobar,
    /Falta aprobar el canal de contacto.*identidad del responsable/,
  ],
  [
    "revision",
    "Revisión independiente",
    verificar,
    /prueba de intrusión independiente y las certificaciones.*sin acreditar/,
  ],
  [
    "accesibilidad",
    "Accesibilidad",
    verificar,
    /objetivo es WCAG 2\.2 AA.*Falta la revisión manual.*teclado.*sin conexión/,
  ],
] as const;
const aviso =
  "Borrador para evaluación. No envíe expedientes ni datos personales.";
const titulo = "Centro de confianza";

afterEach(cleanup);

// La ficha se valida al importarla. Cada prueba debe ejecutar esa validación.
beforeEach(() => {
  vi.resetModules();
});
const opciones = { timeout: 35_000 };
const cargarPagina = () => import("../app/metodo/confianza/page");
const cargarFicha = () => import("../lib/metodo/confianza");

test(
  "los enlaces de consulta no precargan páginas al leer la ficha",
  opciones,
  async () => {
    const { default: Confianza } = await cargarPagina();
    const articulo = Confianza().props.children;
    const nav = Children.toArray(articulo.props.children).find(
      (nodo) => isValidElement(nodo) && nodo.type === "nav",
    );
    if (!isValidElement<{ children: ReactNode }>(nav))
      throw Error("Falta la navegación");
    const enlaces = Children.toArray(nav.props.children);
    expect(enlaces).toHaveLength(4);
    for (const enlace of enlaces) {
      expect(enlace).toMatchObject({ props: { prefetch: false } });
    }
  },
);

test(
  "el artículo provisional ofrece la ficha y los tres borradores sin pedir datos",
  opciones,
  async () => {
    const { default: Confianza, metadata } = await cargarPagina();
    const { Publica } = await import("../componentes/Publica");
    const { fichaConfianza } = await cargarFicha();
    expect(metadata).toEqual({
      title: titulo,
      description:
        "Borrador para despachos sobre el segundo factor comprobado en local y los controles pendientes de verificación o aprobación.",
      robots: { index: false, follow: false },
    });
    const pagina = Confianza();
    expect(pagina.type).toBe(Publica);
    render(pagina.props.children);
    const articulo = screen.getByRole("article");
    expect(articulo.classList.contains("articulo")).toBe(true);
    expect(fichaConfianza).toMatchObject({
      titulo,
      fecha: "2026-12-14",
      aviso,
    });
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(titulo);
    const cabecera = within(articulo).getByText(aviso);
    const fecha = screen.getByText("2026-12-14");
    expect(fecha.tagName).toBe("TIME");
    expect(fecha.getAttribute("datetime")).toBe("2026-12-14");
    expect(fecha.parentElement?.textContent).toBe(
      "Fecha de corte de la ficha · 2026-12-14",
    );
    const enlace = screen.getByRole("link", {
      name: "Descargar ficha para el comité (TXT)",
    });
    expect(enlace.getAttribute("href")).toBe("/metodo/confianza/comite");
    expect(enlace.getAttribute("download")).toBe("cotejo-confianza.txt");
    const secuencia = [
      cabecera,
      fecha,
      enlace,
      screen.getAllByRole("region")[0],
    ];
    for (const [i, elemento] of secuencia.slice(1).entries()) {
      expect(
        secuencia[i].compareDocumentPosition(elemento) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    expect(
      articulo.querySelector("form, input, button, script, iframe"),
    ).toBeNull();
    const relacionados = screen.getByRole("navigation", {
      name: "Método y borradores legales",
    });
    expect(
      within(relacionados)
        .getAllByRole("link")
        .map((a) => [a.textContent, a.getAttribute("href")]),
    ).toEqual([
      ["Cómo verificamos", "/metodo"],
      ["Aviso legal (borrador)", "/legal/aviso"],
      ["Privacidad (borrador)", "/legal/privacidad"],
      ["Condiciones (borrador)", "/legal/condiciones"],
    ]);
  },
);

test(
  "diez secciones identificadas mantienen el orden, la evidencia y sus límites",
  opciones,
  async () => {
    const { default: Confianza } = await cargarPagina();
    const { fichaConfianza } = await cargarFicha();
    render(Confianza().props.children);
    const regiones = screen.getAllByRole("region");
    expect(regiones).toHaveLength(inventario.length);
    expect(screen.getAllByRole("heading")).toHaveLength(11);
    expect(fichaConfianza.apartados).toHaveLength(inventario.length);
    for (const [i, [id, titulo, estado, limites]] of inventario.entries()) {
      const seccion = regiones[i];
      expect(seccion.tagName).toBe("SECTION");
      expect(seccion.id).toBe(id);
      expect(screen.getByRole("region", { name: titulo })).toBe(seccion);
      const h2 = within(seccion).getByRole("heading", {
        level: 2,
        name: titulo,
      });
      expect(h2.id).toBe("titulo-" + id);
      const apartado = fichaConfianza.apartados[i];
      expect(apartado).toMatchObject({ id, titulo, estado });
      expect(apartado.detalle).toMatch(limites);
      expect(Array.from(seccion.children, (n) => n.textContent)).toEqual([
        titulo,
        estado,
        apartado.detalle,
      ]);
    }
    expect(screen.getByRole("article").textContent).not.toMatch(
      /garantiza|certificad[oa]|auditoría superada|solo en Europa|no entrenamos|servicio disponible|SSO activo|cumplimos|aprobado|@|https?:/i,
    );
  },
);

test(
  "el esquema exige la ficha completa, fecha posible y apartados únicos con estado conocido",
  opciones,
  async () => {
    const { esquemaFichaConfianza, fichaConfianza } = await cargarFicha();
    const valida = (dato: unknown) =>
      esquemaFichaConfianza.safeParse(dato).success;
    const ficha = fichaConfianza;
    const primero = ficha.apartados[0];
    expect(valida(ficha)).toBe(true);
    expect(valida({ ...ficha, apartados: [primero] })).toBe(true);
    const repetido = esquemaFichaConfianza.safeParse({
      ...ficha,
      apartados: [primero, { ...primero, titulo: "Otro título" }],
    });
    expect(repetido.error?.issues).toMatchObject([
      {
        path: ["apartados"],
        message: "Cada apartado debe tener un identificador distinto.",
      },
    ]);
    for (const dato of [
      null,
      {},
      { ...ficha, otro: true },
      { ...ficha, fecha: "2026-02-29" },
      { ...ficha, fecha: "14/12/2026" },
      { ...ficha, apartados: [] },
    ])
      expect(valida(dato)).toBe(false);
    for (const campo of ["titulo", "aviso"]) {
      for (const valor of ["", "  ", undefined])
        expect(valida({ ...ficha, [campo]: valor })).toBe(false);
    }
    for (const cambio of [
      { estado: "Aprobado" },
      { otro: true },
      { id: "" },
      { titulo: " " },
      { detalle: "\t" },
    ])
      expect(valida({ ...ficha, apartados: [{ ...primero, ...cambio }] })).toBe(
        false,
      );
  },
);
