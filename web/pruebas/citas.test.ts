import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto, permisoDePrueba } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import { modificarExpediente, CambioDeAcceso } from "../lib/expedientes/escritura";
import { leerExpediente } from "../lib/expedientes/lectura";
import { cambio } from "../lib/expedientes/contrato";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { fechaVigente, recordatorio, TareaDesfasada } from "../lib/agenda/recordatorio";
import { prepararAgenda } from "../lib/salidas/agenda";

let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());

const horario = { inicio: "10:30", fin: "11:00" };
const cita = {
  clase: "cita" as const,
  accion: "tarea" as const,
  fecha: "2027-03-28",
  titulo: "Asunto interno",
  horario,
};
test("una cita exige dos horas del mismo día, sin datos de invitados ni campos ocultos", () => {
  const base = { ...cita, compartidoEsperado: false, accesoEsperado: randomUUID() };
  expect(cambio.safeParse(base).success).toBe(true);
  for (const extra of [
    { horario: undefined },
    { clase: "tarea" },
    { clase: "plazo" },
    { hora: "11:00" },
    { invitados: ["a@ejemplo.test"] },
    { horario: { inicio: "25:00", fin: "25:45" } },
    { horario: { inicio: "10:00:00", fin: "11:00" } },
    { horario: { inicio: "09:00", fin: "09:00" } },
    { horario: { inicio: "22:00", fin: "02:00" } },
  ])
    expect(cambio.safeParse({ ...base, ...extra }).success).toBe(false);
});
test("el archivo de calendario expresa los instantes de Madrid en UTC incluso al cruzar el cambio de hora", () => {
  const datos = { uid: randomUUID(), secuencia: 0, titulo: "Cita" };
  for (const [fecha, inicio, fin, primero, ultimo] of [
    ["2027-01-02", "00:10", "01:00", "20270101T231000Z", "20270102T000000Z"],
    ["2027-03-28", "01:30", "03:15", "20270328T003000Z", "20270328T011500Z"],
    ["2027-06-05", "11:30", "12:30", "20270605T093000Z", "20270605T103000Z"],
    ["2027-10-31", "01:45", "03:30", "20271030T234500Z", "20271031T023000Z"],
  ]) {
    const f = recordatorio({ ...datos, fecha, horario: { inicio, fin } });
    expect(f).toContain("DTSTART:" + primero + "\r\nDTEND:" + ultimo);
    expect(f).toContain("TRANSP:OPAQUE");
    expect(f).toContain("CLASS:PRIVATE");
    expect(f).not.toContain("ATTENDEE");
    expect(f).not.toContain("VALUE=DATE:");
  }
});
test("las horas que se repiten o no existen no se convierten en instantes arbitrarios ni se guardan", async () => {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  for (const fecha of ["2027-03-28", "2027-10-31"]) {
    for (const horario of [
      { inicio: "02:00", fin: "03:10" },
      { inicio: "01:45", fin: "02:30" },
    ]) {
      const p = { ...cita, fecha, horario, compartidoEsperado: false, accesoEsperado: acceso };
      expect(() => recordatorio({ ...p, uid: randomUUID(), secuencia: 0 })).toThrow(/cambio de hora/);
      await expect(modificarExpediente(cuenta, id, p)).rejects.toThrow(/cambio de hora/);
    }
  }
  expect((await leerExpediente(cuenta, id)).tareas).toHaveLength(0);
});
test("una hora corregida cambia la revisión y la secuencia, sin alterar la referencia ni permitir convertir la cita en tarea", async () => {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const otra = await conAsunto();
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const ver = async () => (await leerExpediente(cuenta, id)).tareas[0];
  await modificarExpediente(cuenta, id, { ...cita, ...alcance });
  const t = await ver();
  expect(t).toMatchObject({ clase: "cita", horario });
  const p = { ...alcance, id: t.id, version: t.version, titulo: "Cita" };
  const anterior = await fechaVigente(cuenta, id, p);
  await expect(fechaVigente(otra.cuenta, id, p)).rejects.toBeInstanceOf(RecursoAusente);
  await expect(fechaVigente(cuenta, id, { ...p, accesoEsperado: randomUUID() })).rejects.toBeInstanceOf(
    CambioDeAcceso,
  );
  for (const servicio of ["calendar", "todo"] as const) {
    await permisoDePrueba(cuenta.id, servicio);
    await expect(
      prepararAgenda(cuenta, id, { ...p, accion: "revisar", servicio }),
    ).rejects.toBeInstanceOf(RecursoAusente);
  }
  const edicion = { ...p, accion: "editar_tarea" as const, titulo: cita.titulo, fecha: cita.fecha };
  await expect(modificarExpediente(cuenta, id, edicion)).rejects.toThrow(/horario/);
  await modificarExpediente(cuenta, id, { ...edicion, horario: { ...horario, inicio: "10:45" } });
  expect((await ver()).version).not.toBe(t.version);
  await expect(fechaVigente(cuenta, id, p)).rejects.toBeInstanceOf(TareaDesfasada);
  const actual = await fechaVigente(cuenta, id, { ...p, version: (await ver()).version });
  expect(actual).toMatchObject({
    horario: { inicio: "10:45", fin: "11:00" },
    secuencia: 1,
    uid: anterior.uid,
  });
  await expect(
    transaccion((c) => c.query("UPDATE tareas SET hora_fin=hora_inicio WHERE id=$1", [t.id])),
  ).rejects.toMatchObject({ code: "23514" });
  await expect(
    transaccion((c) => c.query("UPDATE tareas SET clase='plazo' WHERE id=$1", [t.id])),
  ).rejects.toMatchObject({ code: "23514" });
});

test("las citas pendientes del mismo día aparecen por hora, también después de editar", async () => {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  for (const titulo of ["Primera", "Segunda"])
    await modificarExpediente(cuenta, id, { ...cita, ...alcance, titulo });
  const leer = async () => (await leerExpediente(cuenta, id)).tareas;
  const [una, otra] = await leer();
  await modificarExpediente(cuenta, id, {
    ...alcance,
    accion: "editar_tarea",
    id: otra.id,
    version: otra.version,
    titulo: otra.titulo,
    fecha: otra.fecha,
    horario: { inicio: "08:30", fin: "09:00" },
  });
  expect((await leer()).map((t) => t.id)).toEqual([otra.id, una.id]);
});
