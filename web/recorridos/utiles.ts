import { randomUUID } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, type APIRequestContext, type APIResponse, type Page } from "@playwright/test";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";

export async function accesible(pagina: Page) {
  await pagina.evaluate(() => document.fonts.ready.then(() => true));
  const resultado = await new AxeBuilder({ page: pagina })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(
    resultado.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  ).toEqual([]);
}

export async function captura(pagina: Page, nombre: string) {
  await pagina.evaluate(() => document.fonts.ready.then(() => true));
  await pagina.screenshot({
    path: "test-results/vistas/" + nombre + ".png",
    fullPage: true,
    animations: "disabled",
  });
  expect(await pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
    true,
  );
}

type Identidad = { id: string; correo: string };
type Credenciales = { correo: string; clave: string };

export async function completarAlta(
  request: APIRequestContext,
  correo: string,
): Promise<Identidad> {
  const ruta = "/api/cuenta/mfa";
  // No pasar respuestas, código ni semilla a los diagnósticos de Playwright.
  try {
    const preparar = await request.post(ruta, { data: { accion: "preparar" } });
    if (preparar.status() !== 200) throw Error();
    const { modo, semilla } = await preparar.json();
    if (modo !== "alta" || !/^[A-Z2-7]{32}$/.test(semilla)) throw Error();
    const codigo = codigoTotp(decodificarBase32(semilla), new Date());
    const confirmar = await request.post(ruta, { data: { accion: "confirmar", codigo } });
    if (confirmar.status() !== 200) throw Error();
    const cuenta = await confirmar.json();
    if (cuenta.correo !== correo || typeof cuenta.id !== "string" || !cuenta.id) throw Error();
    return { id: cuenta.id, correo: cuenta.correo };
  } catch {
    throw Error("No se pudo completar el segundo factor de la cuenta de prueba.");
  }
}

export function conCuenta(page: Page): Promise<Credenciales>;
export function conCuenta(page: Pick<Page, "request">, correo: string): Promise<Identidad>;
export async function conCuenta(page: Pick<Page, "request">, correo?: string) {
  const datos: Credenciales = {
    correo: correo ?? randomUUID() + "@ejemplo.test",
    clave: randomUUID(),
  };
  const respuesta = await page.request.post("/api/cuenta", { data: datos });
  expect(respuesta.status()).toBe(202);
  expect(await respuesta.json()).toEqual({ mfa: true });
  const cuenta = await completarAlta(page.request, datos.correo);
  return correo ? cuenta : datos;
}

export async function invitarYAceptar(
  titular: APIRequestContext,
  invitado: APIRequestContext,
  correo: string,
  invitarDesdePantalla?: () => Promise<Pick<APIResponse, "status" | "json">>,
): Promise<void> {
  const invitacion = invitarDesdePantalla
    ? await invitarDesdePantalla()
    : await titular.patch("/api/despacho", { data: { accion: "incorporar", correo } });
  expect(invitacion.status(), "Estado de la invitación").toBe(200);
  const datos = await invitacion.json().catch(() => null);
  const message = datos?.message;
  if (typeof message !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(message)) {
    throw new Error("La respuesta de invitación carece de un código válido.");
  }
  const canje = await invitado.post("/api/cuenta/invitaciones", { data: { codigo: message } });
  expect(canje.status(), "Estado del canje").toBe(200);
}
