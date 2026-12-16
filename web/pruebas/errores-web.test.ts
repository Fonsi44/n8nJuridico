import type { Instrumentation } from "next";
import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { GET } from "../app/api/expedientes/[id]/route";
import { cuentaActual } from "../lib/cuenta/sesion";
import * as lectura from "../lib/expedientes/lectura";
import { cuerpo, fallo, leerAcotado, mismoOrigen } from "../lib/http";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";

vi.mock("../lib/cuenta/sesion", () => ({ cuentaActual: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

const cabeceras = { "cache-control": "private, no-store", "content-type": "application/json" };
const secretos = { authorization: "Bearer token_privado", cookie: "sesion=secreto_sesion" };
const error = Object.assign(new Error("mensaje_privado", { cause: "causa_privada" }), {
  name: "ClasePrivada",
  stack: "traza_privada",
  digest: "huella_privada",
  cuenta: "cuenta_privada",
  cuerpo: "texto_privado",
});

function sumidero() {
  return vi.spyOn(console, "error").mockImplementation(() => {});
}

async function capturar(tipo: string) {
  const { onRequestError } = await import("../instrumentation");
  type Contexto = Parameters<Instrumentation.onRequestError>[2];
  await onRequestError(
    error,
    { path: "/recurso_privado?q=consulta_privada", method: "POST", headers: secretos },
    {
      routerKind: "App Router",
      routePath: "/ruta_privada/[id]",
      routeType: tipo as Contexto["routeType"],
      revalidateReason: undefined,
    },
  );
}

test("la lectura respeta el ámbito y solo registra el 503 de la operación", async () => {
  const limpiar = await prepararEsquema(aleatorio());
  try {
    const { cuenta, carpeta } = await conAsunto();
    const ajeno = await conAsunto();
    vi.mocked(cuentaActual).mockResolvedValue(cuenta);
    const salida = sumidero();
    function leer(id: string) {
      const url = "https://ejemplo.test/api/expedientes/" + id + "?q=consulta_privada";
      return GET(new Request(url, { headers: secretos }), { params: Promise.resolve({ id }) });
    }

    const propia = await leer(carpeta.id);
    expect(propia.status).toBe(200);
    expect(await propia.json()).toMatchObject({ id: carpeta.id });
    const fuera = await leer(ajeno.carpeta.id);
    expect(fuera.status).toBe(404);
    expect(await fuera.json()).toEqual({
      message: "No se encontró el elemento solicitado. Revise sus expedientes.",
    });
    expect(salida).not.toHaveBeenCalled();

    vi.spyOn(lectura, "leerExpediente").mockRejectedValueOnce(error);
    const respuesta = await leer(carpeta.id);
    expect(respuesta.status).toBe(503);
    expect(Object.fromEntries(respuesta.headers)).toEqual(cabeceras);
    expect(await respuesta.json()).toEqual({
      message: "No se ha podido abrir el expediente. Vuelva a intentarlo.",
    });
    expect(salida.mock.calls).toEqual([[JSON.stringify({ evento: "fallo_http", estadoHttp: 503 })]]);
  } finally {
    await limpiar();
  }
}, 30_000);

test("fallo solo emite el estado de cada 5xx, sin el cuerpo", async () => {
  const salida = sumidero();
  expect(fallo("entrada_privada").status).toBe(400);
  fallo("entrada_privada", 499);
  for (const estado of [500, 502, 599]) {
    const respuesta = fallo("cuerpo_privado", estado);
    expect(respuesta.status).toBe(estado);
    expect(await respuesta.json()).toEqual({ message: "cuerpo_privado" });
  }
  expect(salida.mock.calls).toEqual(
    [500, 502, 599].map((estadoHttp) => [JSON.stringify({ evento: "fallo_http", estadoHttp })]),
  );
});

test("los límites de lectura y los rechazos de JSON conservan la privacidad del cuerpo", async () => {
  const salida = sumidero();
  const datos = '"dato_privado"';
  const entrada = (body: string, tipo = "application/json ; charset=utf-8") =>
    new Request("https://ejemplo.test", { method: "POST", headers: { "content-type": tipo }, body });
  const limite = datos.length;
  expect(await cuerpo(entrada(datos), z.string(), limite)).toBe("dato_privado");
  expect(await cuerpo(entrada(datos), z.string(), limite - 1)).toBeUndefined();
  expect(await cuerpo(entrada(datos, "text/plain"), z.string())).toBeUndefined();
  expect(await cuerpo(entrada("json_privado_roto"), z.string())).toBeUndefined();
  // Entre comillas, un byte UTF-8 inválido se aceptaría si se sustituyera por U+FFFD.
  const invalida = new Request("https://ejemplo.test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: new Uint8Array([0x22, 0xff, 0x22]),
  });
  expect(await cuerpo(invalida, z.string())).toBeUndefined();
  expect(await leerAcotado(new Response(null), limite)).toBeUndefined();
  const declarada = entrada(datos);
  declarada.headers.set("content-length", String(limite + 1));
  expect(await leerAcotado(declarada, limite)).toBeUndefined();
  expect(declarada.bodyUsed).toBe(false);
  declarada.headers.set("content-length", String(limite));
  expect(await leerAcotado(declarada, limite)).toEqual(Buffer.from(datos));
  expect(declarada.body?.locked).toBe(false);
  expect(salida).not.toHaveBeenCalled();
});

test("las comprobaciones de origen no registran URL ni cabeceras", () => {
  const salida = sumidero();
  const origin = "https://privado.test";
  const comprobar = (headers: Record<string, string>) =>
    mismoOrigen(new Request(origin + "/privado", { headers: { ...secretos, ...headers } }));
  expect(comprobar({})).toBe(true);
  expect(comprobar({ origin })).toBe(true);
  expect(comprobar({ origin, "sec-fetch-site": "same-origin", host: "privado.test" })).toBe(true);
  expect(comprobar({ "sec-fetch-site": "same-origin" })).toBe(false);
  expect(comprobar({ origin, "sec-fetch-site": "cross-site" })).toBe(false);
  expect(comprobar({ origin, host: "otro.test" })).toBe(false);
  expect(comprobar({ origin: "http://privado.test" })).toBe(false);
  expect(comprobar({ origin: "null" })).toBe(false);
  for (const protocolo of ["http", "xhttps", "httpsx"]) {
    const url = protocolo + "://privado.test";
    expect(mismoOrigen(new Request(url, { headers: { origin: url } }))).toBe(protocolo === "http");
  }
  expect(salida).not.toHaveBeenCalled();
});

test.each(["render", "route", "action", "proxy"])("Next.js solo registra el tipo %s", async (sitio) => {
  const salida = sumidero();
  await capturar(sitio);
  expect(salida.mock.calls).toEqual([[JSON.stringify({ evento: "error_next", sitio })]]);
});

test.each(["cuenta_privada", "/ruta/privada", ""])("Next.js omite el sitio desconocido %s", async (tipo) => {
  const salida = sumidero();
  await capturar(tipo);
  expect(salida.mock.calls).toEqual([[JSON.stringify({ evento: "error_next" })]]);
});

test("el fallo del sumidero no altera la respuesta ni se propaga desde Next.js", async () => {
  const salida = sumidero().mockImplementation(() => {
    throw new Error("sumidero averiado");
  });
  const respuesta = fallo("cuerpo_privado", 503);
  expect(respuesta.status).toBe(503);
  expect(Object.fromEntries(respuesta.headers)).toEqual(cabeceras);
  expect(await respuesta.json()).toEqual({ message: "cuerpo_privado" });
  await capturar("route");
  expect(salida).toHaveBeenCalledTimes(2);
});

test("ninguna frontera emite desde el navegador", async () => {
  const salida = sumidero();
  vi.stubGlobal("window", {});
  fallo("cuerpo_privado", 503);
  await capturar("render");
  expect(salida).not.toHaveBeenCalled();
});
