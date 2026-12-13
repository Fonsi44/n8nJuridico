import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto, permisoDePrueba } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import { modificarExpediente, CambioDeAcceso } from "../lib/expedientes/escritura";
import { leerExpediente } from "../lib/expedientes/lectura";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { servicioDe, configurarPermiso, disponible } from "../lib/integraciones/servicios";
import { peticionAgenda } from "../lib/salidas/contrato";
import { confirmarEnlace } from "../lib/salidas/enlace";
import { prepararAgenda, opcionesAgendaDe } from "../lib/salidas/agenda";
import { huellaFinal } from "../lib/salidas/huella";
import { TareaDesfasada } from "../lib/agenda/contrato";
import { SinConexion } from "../lib/salidas/errores";
let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());
const destinos = [
  ["google", "tasks", "https://www.googleapis.com/auth/tasks"],
  ["microsoft", "todo", "https://graph.microsoft.com/Tasks.ReadWrite"],
] as const;
test("cada lista tiene un consentimiento distinto y no se autoriza sin el motor", () => {
  for (const [proveedor, servicio, permiso] of destinos) {
    const s = servicioDe(proveedor, servicio);
    expect(s?.uso).toBe("tarea");
    const u = new URL(
      configurarPermiso(s!, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(u.searchParams.get("scope")?.split(" ")).toEqual([
      "openid",
      permiso,
      ...(proveedor === "google" ? [] : ["offline_access"]),
    ]);
    expect(disponible(s!)).toBe(false);
  }
});
async function anotar(clase: "tarea" | "plazo") {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const fecha = "2028-02-29";
  await modificarExpediente(cuenta, id, {
    ...alcance,
    accion: "tarea",
    titulo: "Datos reservados",
    fecha,
    clase,
  });
  const actual = async () => (await leerExpediente(cuenta, id)).tareas[0];
  const t = await actual();
  const orden = {
    ...alcance,
    id: t.id,
    version: t.version,
    titulo: "Revisar",
    accion: "revisar" as const,
  };
  return { cuenta, id, alcance, t, actual, orden, fecha };
}
test("las listas reciben solo la tarea, sin plazos, ni campos de estado o fecha aportados por el navegador", async () => {
  const { cuenta, id, orden } = await anotar("plazo");
  for (const [, servicio] of destinos) {
    const p = { ...orden, servicio };
    expect(peticionAgenda.safeParse(p).success).toBe(true);
    for (const extra of [
      { hecha: false },
      { fecha: "2028-03-01" },
      { lista: "otra" },
      { status: "completed" },
      { titulo: "Revisar\u202E120" },
      { notas: "x" },
      { idExterno: randomUUID() },
    ])
      expect(peticionAgenda.safeParse({ ...p, ...extra }).success).toBe(false);
    await permisoDePrueba(cuenta.id, servicio);
    await expect(prepararAgenda(cuenta, id, p)).rejects.toBeInstanceOf(RecursoAusente);
  }
  expect(
    (await transaccion((c) => c.query("SELECT 1 FROM enlaces_salida WHERE expediente_id=$1", [id])))
      .rowCount,
  ).toBe(0);
});
test("la propuesta conserva el día civil y actualiza la misma tarea al completar, reabrir o cambiar el día", async () => {
  process.env.WEB_GOOGLE_TASKS = "1";
  process.env.WEB_MICROSOFT_TODO = "1";
  try {
    for (const [, servicio] of destinos) {
      const { cuenta, id, orden, t, fecha, actual, alcance } = await anotar("tarea");
      const p = { ...orden, servicio };
      const preparar = (version: string) => prepararAgenda(cuenta, id, { ...p, version });
      await expect(preparar(t.version)).rejects.toBeInstanceOf(SinConexion);
      const permiso = await permisoDePrueba(cuenta.id, servicio);
      const primera = await preparar(t.version);
      expect(primera).toMatchObject({
        modo: "crear",
        anterior: null,
        permiso,
        servicio,
        version: t.version,
      });
      const proyeccion = (dia: string, hecha: boolean) =>
        servicio === "tasks"
          ? {
              title: "Revisar",
              due: dia + "T00:00:00.000Z",
              status: hecha ? "completed" : "needsAction",
            }
          : {
              title: "Revisar",
              dueDateTime: { dateTime: dia + "T00:00:00", timeZone: "Romance Standard Time" },
              status: hecha ? "completed" : "notStarted",
            };
      expect(primera.contenido).toEqual(proyeccion(fecha, false));
      expect((await preparar(t.version)).referencia).toBe(primera.referencia);
      const recibo = randomUUID();
      const recurso = { cuenta: cuenta.id, expediente: id, origen: t.id, version: t.version };
      await transaccion((c) => confirmarEnlace(c, recurso, primera, recibo, huellaFinal(primera)));
      const cambiar = (version: string, hecha: boolean) =>
        modificarExpediente(cuenta, id, { ...alcance, accion: "resolver", id: t.id, version, hecha });
      await cambiar(t.version, true);
      await expect(preparar(t.version)).rejects.toBeInstanceOf(TareaDesfasada);
      const v2 = await actual();
      const segunda = await preparar(v2.version);
      expect(segunda).toMatchObject({
        referencia: primera.referencia,
        anterior: recibo,
        modo: "actualizar",
      });
      expect(segunda.contenido).toEqual(proyeccion(fecha, true));
      expect(huellaFinal(segunda)).not.toBe(huellaFinal(primera));
      expect((await opcionesAgendaDe(cuenta, id)).find((o) => o.servicio === servicio)).toMatchObject({
        pendientes: [t.id],
        activa: false,
        conectada: true,
      });
      await cambiar(v2.version, false);
      const v3 = await actual();
      expect((await preparar(v3.version)).contenido).toEqual(proyeccion(fecha, false));
      await modificarExpediente(cuenta, id, {
        ...alcance,
        accion: "editar_tarea",
        id: t.id,
        version: v3.version,
        titulo: "Otro título interno",
        fecha: "2028-03-02",
      });
      const v4 = await actual();
      const cuarta = await preparar(v4.version);
      expect(cuarta.contenido).toEqual(proyeccion("2028-03-02", false));
      expect(cuarta.referencia).toBe(primera.referencia);
      await expect(
        prepararAgenda(cuenta, id, { ...p, version: v4.version, accesoEsperado: randomUUID() }),
      ).rejects.toBeInstanceOf(CambioDeAcceso);
      await transaccion((c) =>
        c.query("DELETE FROM conexiones WHERE cuenta_id=$1 AND servicio=$2", [cuenta.id, servicio]),
      );
      await expect(preparar(v4.version)).rejects.toBeInstanceOf(SinConexion);
    }
  } finally {
    process.env.WEB_GOOGLE_TASKS = "0";
    process.env.WEB_MICROSOFT_TODO = "0";
  }
});
