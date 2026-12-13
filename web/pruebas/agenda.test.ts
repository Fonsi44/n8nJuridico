import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { cambio as validarCambio } from "../lib/expedientes/contrato";
import { modificarExpediente } from "../lib/expedientes/escritura";
import { leerExpediente } from "../lib/expedientes/lectura";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { siguiente, recordatorio, fechaVigente, TareaDesfasada } from "../lib/agenda/recordatorio";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto } from "./integraciones";

let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());
test("una fecha civil acaba al inicio del día siguiente también con años bisiestos o un cambio de hora", () => {
  for (const [dia, fin] of [
    ["2028-02-29", "2028-03-01"],
    ["2027-03-28", "2027-03-29"],
    ["2028-10-29", "2028-10-30"],
    ["0099-12-31", "0100-01-01"],
  ]) {
    expect(siguiente(dia)).toBe(fin);
  }
  for (const fecha of ["0000-01-01", "2027-02-29", "9999-12-31", "2028-01-01T22:00:00Z"])
    expect(() => siguiente(fecha)).toThrow();
});
test("el archivo local escapa los separadores, pliega por octetos y no admite nuevas propiedades", () => {
  const uid = randomUUID(),
    titulo = "ñ".repeat(55) + "; cita, \\anexo";
  const datos = { uid, secuencia: 2, titulo, fecha: "2028-02-29" };
  const fichero = recordatorio(datos);
  const completo = fichero.replaceAll("\r\n ", "");
  expect(completo).toContain("SUMMARY:" + "ñ".repeat(55) + "\\; cita\\, \\\\anexo\r\n");
  expect(completo).toContain("UID:" + uid + "@cotejo.invalid");
  expect(completo).toContain("SEQUENCE:2\r\n");
  expect(completo).toContain("CLASS:PRIVATE");
  expect(completo).not.toContain("�");
  expect(completo.endsWith("END:VCALENDAR\r\n")).toBe(true);
  for (const linea of fichero.split("\r\n")) expect(Buffer.byteLength(linea)).toBeLessThanOrEqual(75);
  for (const invalido of ["a\r\nATTENDEE:x", "x\ny", " \t", "a\0b"])
    expect(() => recordatorio({ ...datos, titulo: invalido })).toThrow();
});
test("la versión protege la última edición y el identificador de calendario sigue estable al cambiar una fecha", async () => {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const otro = await conAsunto();
  const alcance = { compartidoEsperado: false, accesoEsperado: acceso };
  await modificarExpediente(cuenta, id, {
    accion: "tarea",
    clase: "plazo",
    titulo: "Vencimiento de prueba",
    fecha: "2027-12-31",
    ...alcance,
  });
  const leer = () => leerExpediente(cuenta, id).then((e) => e.tareas[0]);
  const t = await leer();
  expect(t.clase).toBe("plazo");
  const peticion = { id: t.id, version: t.version, titulo: "Revisar plazo", ...alcance };
  const inicial = await fechaVigente(cuenta, id, peticion);
  expect(inicial.uid).not.toBe(t.id);
  await expect(fechaVigente(otro.cuenta, id, peticion)).rejects.toBeInstanceOf(RecursoAusente);
  const cambio = { accion: "editar_tarea" as const, ...peticion, fecha: "2028-01-03" };
  const ambos = await Promise.allSettled([
    modificarExpediente(cuenta, id, cambio),
    modificarExpediente(cuenta, id, { ...cambio, titulo: "Otro título" }),
  ]);
  expect(ambos.filter((r) => r.status === "fulfilled")).toHaveLength(1);
  await expect(fechaVigente(cuenta, id, peticion)).rejects.toBeInstanceOf(TareaDesfasada);
  const actual = await leer();
  expect(actual.version).not.toBe(t.version);
  expect(await fechaVigente(cuenta, id, { ...peticion, version: actual.version })).toMatchObject({
    uid: inicial.uid,
    secuencia: 1,
    fecha: "2028-01-03",
  });
  await modificarExpediente(cuenta, id, {
    accion: "resolver",
    ...alcance,
    id: t.id,
    hecha: true,
    version: actual.version,
  });
  await expect(
    modificarExpediente(cuenta, id, { ...cambio, version: actual.version }),
  ).rejects.toBeInstanceOf(TareaDesfasada);
  expect((await leer()).hecha).toBe(true);
});

test("la API tampoco admite altas sin alcance ni resoluciones sin versión al omitir los campos del formulario", () => {
  const alta = {
    accion: "tarea",
    titulo: "Revisar",
    fecha: "2027-01-19",
    clase: "plazo",
    compartidoEsperado: true,
  };
  const resolver = { accion: "resolver", id: randomUUID(), hecha: true, compartidoEsperado: true };
  expect(validarCambio.safeParse(alta).success).toBe(false);
  expect(validarCambio.safeParse({ ...resolver, accesoEsperado: randomUUID() }).success).toBe(false);
  expect(validarCambio.safeParse({ ...resolver, version: randomUUID() }).success).toBe(false);
});
