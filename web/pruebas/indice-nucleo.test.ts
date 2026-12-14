import { afterEach, expect, test, vi } from "vitest";
import { indiceDeTexto, indicePorFecha, type ProveedorIndiceV1 } from "../config/indice";
import type { ArticuloIndice, ConsultaIndice } from "../lib/nucleo/contrato-indice";

const consulta = Object.freeze({ texto: "  renta  ", fecha: "2024-02-29", limite: 1 });
const articulo: ArticuloIndice = Object.freeze({
  normaId: "B", blockId: "a1", version: "2020-01-01~abc", parte: 2, pasaje: "  La renta  ",
  vigenteDesde: consulta.fecha, vigenteHasta: null, copiaDerogada: true, marcaCopia: "m1:opaca",
});
const vacia = { version: 1, resultados: [] };
const respuesta = { version: 1, resultados: [articulo] };
const errorConsulta = "Consulta de índice no válida.";
const errorRespuesta = "Respuesta de índice no válida.";
const noDisponible = "Índice no disponible.";

afterEach(() => {
  vi.unstubAllEnvs();
});

function activar(proveedor: ProveedorIndiceV1) {
  vi.stubEnv("WEB_BUSQUEDA_TEXTO", "1");
  return indicePorFecha(proveedor)!;
}

test.each([undefined, "0", "true", "1"])("proveedores explícitos con bandera %s", (bandera) => {
  vi.stubEnv("WEB_BUSQUEDA_TEXTO", bandera);
  const antiguo = vi.fn(async () => []);
  const nuevo = vi.fn(async () => vacia);
  expect(indiceDeTexto()).toBeUndefined();
  expect(indiceDeTexto(antiguo)).toBe(bandera === "1" ? antiguo : undefined);
  expect(indicePorFecha()).toBeUndefined();
  expect(indicePorFecha({} as ProveedorIndiceV1)).toBeUndefined();
  expect(typeof indicePorFecha(nuevo)).toBe(bandera === "1" ? "function" : "undefined");
  expect(antiguo).not.toHaveBeenCalled();
  expect(nuevo).not.toHaveBeenCalled();
});

test.each([1, 50])("lee la bandera al construir y entrega una consulta recortada con límite %i", async (limite) => {
  const proveedor = vi.fn(async () => vacia);
  const buscar = activar(proveedor);
  vi.stubEnv("WEB_BUSQUEDA_TEXTO", "0");
  const entrada = Object.freeze({ ...consulta, limite });
  expect(await buscar(entrada)).toStrictEqual(vacia);
  expect(proveedor.mock.calls).toStrictEqual([[{ texto: "renta", fecha: consulta.fecha, limite }]]);
});

test.each([
  { texto: "" }, { texto: "   " }, { texto: 1 }, { limite: 0 }, { limite: 1.5 },
  { limite: 51 }, { limite: "1" }, { fecha: "2023-02-29" }, { fecha: "29/02/2024" }, { pagina: 2 },
])("rechaza la consulta inválida antes de llamar (#%#)", async (cambio) => {
  const proveedor = vi.fn(async () => vacia);
  await expect(activar(proveedor)({ ...consulta, ...cambio })).rejects.toEqual(Error(errorConsulta));
  expect(proveedor).not.toHaveBeenCalled();
});

async function comprobarFallo(
  entrada: unknown, proveedor: ProveedorIndiceV1, mensaje: string, secreto: string, llamadas: number,
) {
  const registros = (["log", "warn", "error", "info", "debug", "trace"] as const)
    .map((metodo) => vi.spyOn(console, metodo).mockImplementation(() => {}));
  const observado = vi.fn(proveedor);
  const fallo = await activar(observado)(entrada).catch((error: unknown) => error);
  expect(observado).toHaveBeenCalledTimes(llamadas);
  expect(fallo).toBeInstanceOf(Error);
  if (!(fallo instanceof Error)) throw Error("Faltó el rechazo");
  expect(fallo.message).toBe(mensaje);
  expect(fallo).not.toHaveProperty("cause");
  expect(fallo.stack).not.toContain(secreto);
  expect(Reflect.ownKeys(fallo).sort()).toEqual(["message", "stack"]);
  for (const registro of registros) expect(registro).not.toHaveBeenCalled();
}

test("una excepción al leer texto se queda en la validación de la consulta", async () => {
  const secreto = "Marca de prueba de entrada que debe quedar fuera del error.";
  const entrada = { ...consulta, get texto(): string { throw Error(secreto); } };
  await comprobarFallo(entrada, async () => vacia, errorConsulta, secreto, 0);
});

test("una excepción al leer resultados tras resolver es un fallo de respuesta", async () => {
  const secreto = "Marca de prueba de respuesta que debe quedar fuera del error.";
  const salida = { version: 1, get resultados(): never { throw Error(secreto); } };
  await comprobarFallo(consulta, async () => salida, errorRespuesta, secreto, 1);
});

test.each([true, false])("aísla el fallo del proveedor sin reintentar (síncrono %s)", async (sincrono) => {
  const secreto = "Marca de prueba de proveedor que debe quedar fuera del error.";
  await comprobarFallo({ ...consulta, texto: secreto }, () => {
    if (sincrono) throw Error(secreto);
    return Promise.reject(Error(secreto));
  }, noDisponible, secreto, 1);
});

const { copiaDerogada, ...sinBandera } = articulo;
test.each([
  { resultados: [] }, { ...respuesta, version: "1" }, { ...respuesta, version: 2 },
  { ...respuesta, extra: true }, { version: 1, resultados: {} },
  { version: 1, resultados: [{ ...sinBandera, derogada: copiaDerogada }] },
])("rechaza el sobre o la bandera incorrectos (#%#)", async (salida) => {
  await expect(activar(async () => salida)(consulta)).rejects.toEqual(Error(errorRespuesta));
});

test.each([
  { extra: 1 }, { parte: 0 }, { parte: -1 }, { parte: 1.5 }, { parte: "1" },
  { normaId: "" }, { blockId: "" }, { version: "" }, { pasaje: "" }, { marcaCopia: "" },
  { normaId: 1 }, { blockId: 1 }, { version: 1 }, { pasaje: 1 }, { marcaCopia: 1 },
  { copiaDerogada: "true" }, { vigenteDesde: "ayer" }, { vigenteHasta: "2023-02-29" },
  { vigenteDesde: "2024-03-01" }, { vigenteHasta: consulta.fecha }, { vigenteHasta: "2024-02-28" },
])("un artículo inválido invalida la lista entera (#%#)", async (cambio) => {
  const malo = { ...articulo, normaId: "A", vigenteDesde: "2020-01-01", ...cambio };
  const buscar = activar(async () => ({ version: 1, resultados: [articulo, malo] }));
  await expect(buscar({ ...consulta, limite: 2 })).rejects.toEqual(Error(errorRespuesta));
});

test.each([{ parte: 3 }, { version: "otra" }])("la identidad se repite aunque cambie la parte o versión (#%#)", async (cambio) => {
  const buscar = activar(async () => ({ version: 1, resultados: [articulo, { ...articulo, ...cambio }] }));
  await expect(buscar({ ...consulta, limite: 2 })).rejects.toEqual(Error(errorRespuesta));
});

test("conserva valores, orden y parejas distintas al límite, y devuelve la copia analizada", async () => {
  const primero = Object.freeze({ ...articulo, normaId: "A#B", blockId: "C" });
  const segundo = Object.freeze({ ...articulo, normaId: "A", blockId: "B#C", vigenteHasta: "2024-03-01" });
  const salida = Object.freeze({ version: 1, resultados: Object.freeze([primero, segundo, articulo]) });
  const buscar = activar(async () => salida);
  const recibida = await buscar({ ...consulta, limite: 3 });
  expect(recibida).toStrictEqual(salida);
  expect(recibida.resultados[0]).not.toBe(primero);
  await expect(buscar({ ...consulta, limite: 2 })).rejects.toEqual(Error(errorRespuesta));
});

test.each(["fecha", "limite"])("el proveedor no puede ampliar %s al modificar la consulta", async (campo) => {
  const buscar = activar(async (entrada: ConsultaIndice) => {
    entrada.fecha = "2024-03-01";
    entrada.limite = 2;
    const resultados = campo === "fecha"
      ? [{ ...articulo, vigenteDesde: entrada.fecha }]
      : [articulo, { ...articulo, blockId: "a2" }];
    return { version: 1, resultados };
  });
  await expect(buscar(consulta)).rejects.toEqual(Error(errorRespuesta));
});
