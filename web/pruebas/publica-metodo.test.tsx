// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Metodo, { metadata } from "../app/metodo/page";
import { Publica } from "../componentes/Publica";
import { Preferencia } from "../componentes/Tema";
import { actualizacion } from "../lib/boe/copia";

vi.mock("../lib/boe/copia", () => ({ actualizacion: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/metodo" }));
// El lector de mediciones es otro componente de servidor asíncrono.
vi.mock("../componentes/Metricas", () => ({
  Metricas: () => <section>Mediciones</section>,
}));

const opciones = { timeout: 35_000 };
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("el método distingue cobertura, fecha del caso y fecha de copia", () => {
  const pagina = Metodo();
  expect(pagina.type).toBe(Publica);
  render(pagina.props.children);
  const articulo = screen.getByRole("article");
  expect(metadata.title).toBe("Cómo verificamos");
  expect(metadata.description).toContain(
    "legislación consolidada del BOE disponible en la copia local",
  );
  expect(metadata.description).toContain("revisión profesional");
  expect(metadata.description + articulo.textContent).not.toMatch(/estatal/i);
  const paso = screen.getByRole("heading", {
    name: "La pregunta y su fecha",
  }).nextElementSibling;
  expect(paso?.textContent).toContain(
    "legislación consolidada del BOE disponible en la copia local",
  );
  expect(paso?.textContent).toContain(
    "La fecha del caso determina qué redacción se consulta",
  );
  const contexto = screen.getByRole("heading", {
    name: "La cita en su contexto",
  }).nextElementSibling;
  expect(contexto?.textContent).toMatch(/fragmento citado.*F1.*otra fecha/);
  const respaldo = screen.getByRole("heading", {
    name: "Cuando falta respaldo",
  }).nextElementSibling;
  expect(respaldo?.textContent).toMatch(/retira las frases.*puede abstenerse/);
  const alcance = screen.getByRole("heading", {
    name: "Qué queda fuera",
  }).nextElementSibling;
  expect(alcance?.textContent).toContain(
    "Legislación consolidada del BOE disponible en la copia local. No incluye jurisprudencia.",
  );
  expect(alcance?.textContent).toContain(
    "La marca más reciente de la copia no demuestra que todas las normas estén actualizadas.",
  );
  expect(alcance?.textContent).toMatch(
    /texto consolidado es informativo.*publicación oficial/,
  );
  expect(articulo.textContent?.match(/jurisprudencia/gi)).toHaveLength(1);
  expect(articulo.textContent?.match(/informativo/gi)).toHaveLength(1);
  expect(
    screen
      .getByRole("link", { name: "Consultar una norma" })
      .getAttribute("href"),
  ).toBe("/normas");
  expect(
    screen
      .getByRole("link", { name: /cotejo del alquiler/ })
      .getAttribute("href"),
  ).toBe("/#ejemplo");
  expect(
    screen
      .getByRole("img", { name: /Biblioteca Nacional de España/ })
      .getAttribute("src"),
  ).toContain("portico.jpg");
  expect(screen.getByText("Mediciones")).toBeDefined();
});

async function marco(sello?: string) {
  const vista = await Publica({ children: "Contenido de prueba", sello });
  render(<Preferencia inicial="claro">{vista}</Preferencia>);
}

test(
  "el pie conserva los enlaces y añade el centro sin cambiar la cabecera ni el salto",
  opciones,
  async () => {
    await marco("2026-03-01");
    expect(vi.mocked(actualizacion)).not.toHaveBeenCalled();
    const cabecera = within(screen.getByRole("banner"));
    expect(
      cabecera
        .getByRole("link", { name: "Cotejo, inicio" })
        .getAttribute("href"),
    ).toBe("/");
    const nav = cabecera.getByRole("navigation", {
      name: "Navegación principal",
    });
    for (const [nombre, destino] of [
      ["Expedientes", "/#expedientes"],
      ["Normas", "/normas"],
      ["Cómo verificamos", "/metodo"],
    ]) {
      expect(
        within(nav)
          .getByRole("link", { name: nombre })
          .getAttribute("href"),
      ).toBe(destino);
    }
    expect(
      within(nav).getByRole("combobox", { name: "Tema de la interfaz" }),
    ).toBeDefined();
    expect(
      within(nav)
        .getByRole("link", { name: "Abrir la mesa" })
        .getAttribute("href"),
    ).toBe("/mesa");
    expect(nav.querySelector('a[href="/metodo/confianza"]')).toBeNull();
    const principal = screen.getByRole("main");
    expect(principal.id).toBe("contenido");
    expect(principal.getAttribute("tabindex")).toBe("-1");
    expect(principal.textContent).toBe("Contenido de prueba");
    const pie = within(screen.getByRole("contentinfo"));
    expect(pie.getByText("1 de marzo de 2026").getAttribute("datetime")).toBe(
      "2026-03-01",
    );
    const legal = pie.getByRole("navigation", { name: "Información legal" });
    expect(
      within(legal)
        .getByRole("link", { name: "Centro de confianza" })
        .getAttribute("href"),
    ).toBe("/metodo/confianza");
    expect(
      within(legal)
        .getAllByRole("link")
        .map((a) => [a.textContent, a.getAttribute("href")]),
    ).toEqual([
      ["Cómo verificamos", "/metodo"],
      ["Centro de confianza", "/metodo/confianza"],
      ["Aviso legal", "/legal/aviso"],
      ["Privacidad", "/legal/privacidad"],
      ["Condiciones", "/legal/condiciones"],
      ["Créditos fotográficos", "/creditos"],
    ]);
  },
);

test(
  "un sello vacío explícito no se sustituye por la fecha global",
  opciones,
  async () => {
    await marco("");
    expect(actualizacion).not.toHaveBeenCalled();
    expect(screen.getByText(/Fecha de la copia no disponible/)).toBeDefined();
  },
);

test(
  "sin sello usa una vez la fecha disponible de la copia",
  opciones,
  async () => {
    vi.mocked(actualizacion).mockResolvedValue("2024-02-29");
    await marco();
    expect(actualizacion).toHaveBeenCalledExactlyOnceWith();
    expect(
      screen.getByText("29 de febrero de 2024").getAttribute("datetime"),
    ).toBe("2024-02-29");
  },
);

test.each(["ausencia", "fallo"])(
  "fecha de copia no disponible por %s",
  opciones,
  async (caso) => {
    if (caso === "ausencia") vi.mocked(actualizacion).mockResolvedValue(null);
    else vi.mocked(actualizacion).mockRejectedValue(new Error("sin conexión"));
    await marco();
    expect(actualizacion).toHaveBeenCalledExactlyOnceWith();
    expect(screen.getByText(/Fecha de la copia no disponible/)).toBeDefined();
    expect(document.querySelector("time")).toBeNull();
  },
);
