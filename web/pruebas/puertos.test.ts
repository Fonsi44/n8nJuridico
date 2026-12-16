import { Server } from "node:http";
import { resolve } from "node:path";
import type { Page } from "@playwright/test";
import { afterEach, expect, test, vi } from "vitest";
import { puertosPrueba } from "../lib/puertos";
import { montar } from "../recorridos/taller/componentes";

const parejas = [
  ["0", 3100, 3199],
  ["A", 3101, 3200],
  ["B", 3102, 3201],
  ["C", 3103, 3202],
  ["D", 3104, 3203],
  ["E", 3105, 3204],
] as const;
const casos = [[undefined, 3100, 3199], ...parejas] as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test.each(casos)("puertos y destinos completos del carril %s", (carril, web, grabaciones) => {
  expect(puertosPrueba(carril)).toEqual({
    web,
    grabaciones,
    baseURL: `http://[::1]:${web}`,
    estado: `http://127.0.0.1:${grabaciones}/estado`,
    chat: `http://127.0.0.1:${grabaciones}/api/chat`,
  });
});

test("los seis carriles usan doce puertos distintos", () => {
  const puertos = parejas.flatMap(([carril]) => {
    const { web, grabaciones } = puertosPrueba(carril);
    return [web, grabaciones];
  });
  expect(new Set(puertos).size).toBe(12);
});

test.each(["", " ", " C", "C ", "E\n", "a", "e", "F", "AB", "00", "1", "-1", "3100", "127.0.0.1", "http://localhost", "constructor"])(
  "rechaza el carril %j",
  (carril) => {
    expect(() => puertosPrueba(carril)).toThrow(/carril/i);
  },
);

async function configurar(carril: string | undefined) {
  vi.stubEnv("WEB_CARRIL", carril);
  vi.resetModules();
  const { default: config } = await import("../playwright.config");
  if (!Array.isArray(config.webServer)) throw Error("Faltan los servidores de prueba");
  const [receptor, next] = config.webServer;
  const esquema = config.metadata?.esquema;
  expect(esquema).toMatch(/^web_prueba_[a-f0-9]{24}$/);
  expect(next.env?.WEB_ESQUEMA_PRUEBA).toBe(esquema);
  expect(next.env?.WEB_ALMACEN_DIR).toBe(resolve(".cache", "almacenes", esquema));
  return { baseURL: config.use?.baseURL, receptor, next, esquema };
}

test.each(casos)("Playwright configura los dos procesos del carril %s", async (carril, web, grabaciones) => {
  const { baseURL, receptor, next } = await configurar(carril);
  expect(baseURL).toBe(`http://[::1]:${web}`);
  expect(next.url).toBe(baseURL);
  expect(next.command).toBe(`pnpm exec next start -H ::1 -p ${web}`);
  expect(next.env?.CHAT_API_URL).toBe(`http://127.0.0.1:${grabaciones}/api/chat`);
  expect(receptor.url).toBe(`http://127.0.0.1:${grabaciones}/estado`);
  expect(receptor.command).toBe("node recorridos/grabaciones.mjs");
  for (const servidor of [receptor, next]) {
    expect(servidor.env?.WEB_CARRIL).toBe(carril ?? "0");
    expect(servidor.reuseExistingServer).toBe(false);
  }
});

test("cada ejecución del mismo carril tiene su propio esquema y almacén", async () => {
  const primera = await configurar("C");
  const segunda = await configurar("C");
  expect(segunda.esquema).not.toBe(primera.esquema);
});

test("Playwright rechaza un carril vacío", async () => {
  await expect(configurar("").then(() => undefined)).rejects.toThrow(/carril/i);
});

test.each(casos)("el receptor solo escucha en IPv4 local para %s", async (carril, _web, grabaciones) => {
  vi.stubEnv("WEB_CARRIL", carril);
  vi.resetModules();
  const escuchar = vi.spyOn(Server.prototype, "listen").mockReturnThis();
  // @ts-expect-error El receptor es un ejecutable de Node sin declaraciones de tipos.
  await import("../recorridos/grabaciones.mjs");
  expect(escuchar).toHaveBeenCalledExactlyOnceWith(grabaciones, "127.0.0.1");
});

test.each(casos)("el taller se monta en el origen de grabaciones de %s", async (carril, _web, grabaciones) => {
  vi.stubEnv("WEB_CARRIL", carril);
  const page = {
    on: vi.fn(),
    goto: vi.fn(),
    setContent: vi.fn(),
    addStyleTag: vi.fn(),
    addScriptTag: vi.fn(),
    getByRole: () => ({ waitFor: vi.fn() }),
  };
  await montar(page as unknown as Page);
  expect(page.goto).toHaveBeenCalledExactlyOnceWith(`http://127.0.0.1:${grabaciones}/estado`);
  expect(page.addScriptTag).toHaveBeenCalledWith({ content: expect.stringMatching(/./) });
  expect(page.addStyleTag).toHaveBeenCalledWith({ content: expect.stringMatching(/./) });
});
