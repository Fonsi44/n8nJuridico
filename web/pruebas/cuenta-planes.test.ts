// NUEVO-PORQUE: contrastar la propuesta de §9 sin habilitar su publicación.
import { expect, test, vi } from "vitest";
import { planes, preciosVisibles } from "../config/planes";
import { calcularPlan } from "../lib/cuenta/planes";

const profesional = { plan: "profesional", plazas: 1 };
const despacho = { plan: "despacho", plazas: 2 };
const prueba = { plan: "prueba", plazas: 1, inicio: "2028-02-20", fecha: "2028-02-20" };

test("precio mensual neto y capacidad de Profesional", () => {
  expect(calcularPlan(profesional)).toStrictEqual({
    ...profesional, centimosMesSinImpuestos: 3900, renovacion: "explicita",
    capacidad: { consultas: 300, revisiones: 30, articulosVigilados: 100, almacenamientoGB: 5 },
  });
});

test.each([
  [2, 7900, 600, 60, 200, 10],
  [3, 10800, 900, 90, 300, 15],
  [4, 13700, 1200, 120, 400, 20],
  [5, 16600, 1500, 150, 500, 25],
  [6, 19500, 1800, 180, 600, 30],
  [7, 22400, 2100, 210, 700, 35],
  [8, 25300, 2400, 240, 800, 40],
  [9, 28200, 2700, 270, 900, 45],
  [10, 31100, 3000, 300, 1000, 50],
])("capacidad compartida y total de Despacho con %i plazas",
  (plazas, centimosMesSinImpuestos, consultas, revisiones, articulosVigilados, almacenamientoGB) => {
    expect(calcularPlan({ plan: "despacho", plazas })).toStrictEqual({
      plan: "despacho", plazas, centimosMesSinImpuestos, renovacion: "explicita",
      capacidad: { consultas, revisiones, articulosVigilados, almacenamientoGB },
    });
  },
);

test.each([profesional, despacho, prueba])("capacidad independiente de $plan", (entrada) => {
  const primera = calcularPlan(entrada)?.capacidad;
  const copia = structuredClone(primera);
  calcularPlan({ plan: "despacho", plazas: 10 });
  expect(primera).toStrictEqual(copia);
  expect(calcularPlan(entrada)?.capacidad).not.toBe(primera);
});

const limitePrueba = { consultas: 20, revisiones: 3, articulosVigilados: 5, almacenamientoGB: null };

test.each([
  ["2028-02-20", "2028-02-19", "2028-03-05", "pendiente", null],
  ["2028-02-20", "2028-02-20", "2028-03-05", "vigente", limitePrueba],
  ["2028-02-20", "2028-02-29", "2028-03-05", "vigente", limitePrueba],
  ["2028-02-20", "2028-03-04", "2028-03-05", "vigente", limitePrueba],
  ["2028-02-20", "2028-03-05", "2028-03-05", "finalizada", null],
  ["2028-02-20", "2028-03-06", "2028-03-05", "finalizada", null],
  ["2027-03-20", "2027-04-02", "2027-04-03", "vigente", limitePrueba],
  ["2027-10-25", "2027-11-07", "2027-11-08", "vigente", limitePrueba],
  ["2026-12-24", "2027-01-07", "2027-01-07", "finalizada", null],
  ["9999-12-17", "9999-12-30", "9999-12-31", "vigente", limitePrueba],
])("periodo de prueba desde %s a fecha %s", (inicio, fecha, finExclusivo, estado, capacidad) => {
  expect(calcularPlan({ ...prueba, inicio, fecha })).toStrictEqual({
    plan: "prueba", plazas: 1, inicio, finExclusivo, estado, capacidad,
    centimosMesSinImpuestos: null, requiereTarjeta: false, conversionAutomatica: false,
  });
});

test("rechaza un fin de cinco cifras", () => {
  expect(calcularPlan({ ...prueba, inicio: "9999-12-18" })).toBeNull();
});

test.each([profesional, despacho, prueba])("exige exactamente los campos de $plan", (entrada) => {
  for (const campo of Object.keys(entrada)) {
    const incompleta = Object.fromEntries(Object.entries(entrada).filter(([clave]) => clave !== campo));
    expect(calcularPlan(incompleta)).toBeNull();
  }
  for (const extra of [
    { centimosMesSinImpuestos: 0 }, { conversionAutomatica: true }, { capacidad: {} },
    { id: "usuario" }, { finExclusivo: "2028-03-07" }, { cobrar: true }, { renovacion: "explicita" },
  ]) expect(calcularPlan({ ...entrada, ...extra })).toBeNull();
  for (const plazas of [0, -1, 2.5, NaN, Infinity, String(entrada.plazas), true, [2], null]) {
    expect(calcularPlan({ ...entrada, plazas })).toBeNull();
  }
});

test("rechaza planes ajenos, plazas fuera de rango y fechas en planes de pago", () => {
  for (const entrada of [
    null, undefined, [], [profesional], false, 1, "profesional", {}, { plazas: 1 },
    { ...profesional, plazas: 2 }, { ...prueba, plazas: 2 },
    { ...despacho, plazas: 1 }, { ...despacho, plazas: 11 },
    { ...despacho, plan: "despacho_plus" }, { ...despacho, plan: "despacho_anual" },
    { ...profesional, plan: "profesional_anual" }, { ...profesional, plan: "demo" },
    { ...profesional, plan: "otro" }, { ...profesional, inicio: prueba.inicio },
    { ...despacho, fecha: prueba.fecha },
  ]) expect(calcularPlan(entrada)).toBeNull();
});

test("ambas fechas deben ser civiles, completas y reales", () => {
  for (const valor of ["2027-02-29", "2028-04-31", "2028-02-20T00:00:00Z", "2028-2-20",
    "2028-02", "2028-02-20Z", " 2028-02-20", null, 20280220]) {
    expect(calcularPlan({ ...prueba, inicio: valor })).toBeNull();
    expect(calcularPlan({ ...prueba, fecha: valor })).toBeNull();
  }
});

test.each([undefined, "0", "1"])("el catálogo sigue cerrado con WEB_PRECIOS=%s", (valor) => {
  try {
    vi.stubEnv("WEB_PRECIOS", valor);
    expect(planes).toStrictEqual([]);
    expect(preciosVisibles()).toBe(false);
    for (const entrada of [profesional, despacho, prueba]) calcularPlan(entrada);
    expect(planes).toStrictEqual([]);
    expect(preciosVisibles()).toBe(false);
  } finally {
    vi.unstubAllEnvs();
  }
});
