import { afterEach, expect, test, vi } from "vitest";
import { comprobacion, fuente } from "../lib/nucleo/contratos";
import { comprobacionDisponible, gastoPorMensaje } from "../config/nucleo";

afterEach(() => {
  vi.unstubAllEnvs();
});

const id = "40b4bfbb-fc88-44bb-bab3-6cdff3de15a2";
const aviso = "La IA puede equivocarse: coteje siempre las fuentes antes de usarlo";

test("el comprobador toma el asunto de la ruta", () => {
  expect(comprobacion.metodo).toBe("POST");
  expect(comprobacion.ruta).toBe("/api/expedientes/:id/comprobacion");
  expect(comprobacion.cuerpo.safeParse({ documentoId: id }).success).toBe(true);
  expect(comprobacion.cuerpo.safeParse({ documentoId: id, expedienteId: id }).success).toBe(false);
});

test("las fuentes requieren un documento y una página entera desde uno", () => {
  expect(fuente.safeParse({ documentoId: id, pagina: 1 }).success).toBe(true);
  expect(fuente.safeParse({ pagina: 1 }).success).toBe(false);
  for (const pagina of [undefined, 0, -1, 1.5, "1"]) {
    expect(fuente.safeParse({ documentoId: id, pagina }).success).toBe(false);
  }
});

test("el comprobador exige el aviso y vincula el hallazgo con el fragmento y la página", () => {
  const { hallazgos, aviso: advertencia } = comprobacion.respuesta.shape;
  const resultado = hallazgos.safeParse([{}]);
  const faltan = resultado.error?.issues.map((fallo) => fallo.path);
  expect(faltan).toContainEqual([0, "fragmento"]);
  expect(faltan).toContainEqual([0, "fuente"]);
  expect(advertencia.safeParse(aviso).success).toBe(true);
  expect(advertencia.safeParse(undefined).success).toBe(false);
});

test("una bandera sin proveedor no habilita la comprobación", () => {
  vi.stubEnv("WEB_COMPROBADOR", "1");
  expect(comprobacionDisponible()).toBeUndefined();
});

test("la disponibilidad de cada operación requiere su propio permiso explícito", () => {
  const sinEjecutar = (): never => {
    throw Error("Configurar la disponibilidad no debe llamar al núcleo");
  };
  for (const valor of [undefined, "0", "true"]) {
    vi.stubEnv("WEB_COMPROBADOR", valor);
    expect(comprobacionDisponible(sinEjecutar)).toBeUndefined();
  }
  expect(comprobacionDisponible(sinEjecutar)).toBeUndefined();
  vi.stubEnv("WEB_COMPROBADOR", "1");
  expect(comprobacionDisponible(sinEjecutar)).toBe(sinEjecutar);
});

test("el gasto conserva los decimales y exige dato explícito, divisa y permiso", () => {
  const dato = { importe: "0.001250", moneda: "EUR" };
  for (const valor of [undefined, "0", "true"]) {
    vi.stubEnv("WEB_GASTO", valor);
    expect(gastoPorMensaje(dato)).toBeUndefined();
  }
  vi.stubEnv("WEB_GASTO", "1");
  expect(gastoPorMensaje()).toBeUndefined();
  expect(gastoPorMensaje({ importe: "0" })).toBeUndefined();
  expect(gastoPorMensaje({ importe: "0", moneda: "€" })).toBeUndefined();
  for (const importe of [-1, "-1", "", "1e2", "0,05", "NaN", null]) {
    expect(gastoPorMensaje({ ...dato, importe })).toBeUndefined();
  }
  expect(gastoPorMensaje(dato)).toBe("0,001250 EUR");
  expect(gastoPorMensaje({ importe: "0", moneda: "USD" })).toBe("0 USD");
});
