import { afterEach, expect, test, vi } from "vitest";
import { analisis, comprobacion, fuente } from "../lib/nucleo/contratos";
import { analisisDisponible, comprobacionDisponible, gastoPorMensaje } from "../config/nucleo";

afterEach(() => {
  vi.unstubAllEnvs();
});

const id = "40b4bfbb-fc88-44bb-bab3-6cdff3de15a2";
const aviso = "La IA puede equivocarse: coteje siempre las fuentes antes de usarlo";

test("el servidor resuelve el expediente completo por la ruta, sin aceptar permisos en el cuerpo", () => {
  expect(analisis.metodo).toBe("POST");
  expect(analisis.ruta).toBe("/api/expedientes/:id/analisis");
  expect(analisis.parametros.safeParse({ id }).success).toBe(true);
  expect(analisis.parametros.safeParse({ id: "invalido" }).success).toBe(false);
  expect(analisis.cuerpo.safeParse({}).success).toBe(true);
  expect(analisis.cuerpo.safeParse({ rol: "dueno" }).success).toBe(false);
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

// Solo se comprueba la estructura exigida al futuro proveedor. No hay análisis grabados.
test("el índice, los hechos, las partes, las cuantías y los plazos exigen su origen", () => {
  const { indice, cronologia, partes, cuantias, plazos } = analisis.respuesta.shape;
  for (const seccion of [indice, cronologia, partes, cuantias, plazos]) {
    const resultado = seccion.safeParse([{}]);
    expect(resultado.error?.issues.map((fallo) => fallo.path)).toContainEqual([0, "fuente"]);
  }
});

test("una contradicción exige ambos pasajes con su propia procedencia", () => {
  const resultado = analisis.respuesta.shape.contradicciones.safeParse([{ izquierda: {}, derecha: {} }]);
  const faltan = resultado.error?.issues.map((fallo) => fallo.path);
  expect(faltan).toContainEqual([0, "izquierda", "fuente"]);
  expect(faltan).toContainEqual([0, "derecha", "fuente"]);
});

test("el dictamen requiere conclusión, premisas numeradas con fuente y el aviso íntegro", () => {
  const { dictamen } = analisis.respuesta.shape;
  const incompleto = dictamen.safeParse({ premisas: [{}] });
  const faltan = incompleto.error?.issues.map((fallo) => fallo.path);
  expect(faltan).toContainEqual(["conclusion"]);
  expect(faltan).toContainEqual(["premisas", 0, "numero"]);
  expect(faltan).toContainEqual(["premisas", 0, "fuente"]);
  expect(faltan).toContainEqual(["aviso"]);
  expect(dictamen.shape.premisas.safeParse([]).success).toBe(false);
  expect(dictamen.shape.aviso.safeParse(aviso).success).toBe(true);
  expect(dictamen.shape.aviso.safeParse("Revise el resultado").success).toBe(false);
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

test("una bandera sin proveedor no habilita análisis ni comprobación", () => {
  vi.stubEnv("WEB_ANALISIS_EXPEDIENTE", "1");
  vi.stubEnv("WEB_COMPROBADOR", "1");
  expect(analisisDisponible()).toBeUndefined();
  expect(comprobacionDisponible()).toBeUndefined();
});

test("la disponibilidad de cada operación requiere su propio permiso explícito", () => {
  const sinEjecutar = (): never => {
    throw Error("Configurar la disponibilidad no debe llamar al núcleo");
  };
  for (const valor of [undefined, "0", "true"]) {
    vi.stubEnv("WEB_ANALISIS_EXPEDIENTE", valor);
    vi.stubEnv("WEB_COMPROBADOR", valor);
    expect(analisisDisponible(sinEjecutar)).toBeUndefined();
    expect(comprobacionDisponible(sinEjecutar)).toBeUndefined();
  }
  vi.stubEnv("WEB_ANALISIS_EXPEDIENTE", "1");
  expect(analisisDisponible(sinEjecutar)).toBe(sinEjecutar);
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
