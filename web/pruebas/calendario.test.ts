import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { prepararEsquema, aleatorio } from "./aislamiento";
import { conAsunto } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import { modificarExpediente } from "../lib/expedientes/escritura";
import { leerExpediente } from "../lib/expedientes/lectura";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { guardarConexion } from "../lib/integraciones/boveda";
import { claveDeTokens } from "../lib/integraciones/cifrado";
import { servicioDe, configurarPermiso, disponible } from "../lib/integraciones/servicios";
import { proyectarCalendario } from "../lib/salidas/calendario";
import { peticionAgenda } from "../lib/salidas/contrato";
import { terminada } from "./ejemplo-motor";
import { coincide } from "../lib/salidas/operar";
import { iniciarIntento, leerIntento, cerrarIntento } from "../lib/salidas/intentos";
import { confirmarEnlace } from "../lib/salidas/enlace";
import { SinConfirmacion } from "../lib/salidas/errores";
import { prepararAgenda, opcionesAgendaDe } from "../lib/salidas/agenda";
import { huellaFinal } from "../lib/salidas/huella";
import { TareaDesfasada } from "../lib/agenda/contrato";
import { SinConexion } from "../lib/salidas/errores";
let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());

const google = servicioDe("google", "calendar")!;
const outlook = servicioDe("microsoft", "calendario")!;
test("cada calendario declara solo su permiso, sin habilitar la salida por configurar el servicio", () => {
  for (const [s, permiso] of [
    [google, "https://www.googleapis.com/auth/calendar.events.owned"],
    [outlook, "https://graph.microsoft.com/Calendars.ReadWrite"],
  ] as const) {
    expect(s.alcance).toBe(permiso);
    const url = new URL(
      configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(url.searchParams.get("scope")?.split(" ")).toEqual([
      "openid",
      permiso,
      ...(s === google ? [] : ["offline_access"]),
    ]);
    expect(disponible(s)).toBe(false);
  }
});
test("la proyección de día completo conserva el día civil y genera claves solo al crear, sin asistentes", () => {
  const uid = randomUUID(),
    titulo = "Preparar revisión",
    fecha = "2028-02-29";
  for (const servicio of ["calendar", "calendario"] as const) {
    const datos = { uid, titulo, fecha, servicio };
    const primera = proyectarCalendario(datos, "crear");
    expect(proyectarCalendario(datos, "crear")).toEqual(primera);
    const actualizacion = proyectarCalendario({ ...datos, fecha: "2028-03-01" }, "actualizar");
    expect(primera).toMatchObject(
      servicio === "calendar"
        ? {
            id: uid.replaceAll("-", ""),
            summary: titulo,
            start: { date: fecha },
            end: { date: "2028-03-01" },
            visibility: "private",
          }
        : {
            transactionId: uid,
            subject: titulo,
            isAllDay: true,
            start: { dateTime: fecha + "T00:00:00", timeZone: "Romance Standard Time" },
            end: { dateTime: "2028-03-01T00:00:00", timeZone: "Romance Standard Time" },
            sensitivity: "private",
          },
    );
    expect(actualizacion).not.toHaveProperty("id");
    expect(actualizacion).not.toHaveProperty("transactionId");
    expect(primera).not.toHaveProperty("attendees");
    expect(primera).not.toHaveProperty("body");
    expect(primera).not.toHaveProperty("description");
    expect(huellaFinal(primera)).not.toBe(huellaFinal(actualizacion));
  }
});
test("la web rechaza una aprobación aportada por el navegador, URLs y versiones sin revisar", () => {
  const base = {
    accion: "revisar",
    id: randomUUID(),
    version: randomUUID(),
    servicio: "calendar",
    accesoEsperado: randomUUID(),
    compartidoEsperado: false,
    titulo: "Plazo",
  };
  expect(peticionAgenda.safeParse(base).success).toBe(true);
  for (const extra of [
    { accion: "enviar" },
    { aprobado: true },
    { url: "https://ejemplo.test" },
    { usuario: randomUUID() },
    { fecha: "2028-01-03" },
    { servicio: "drive" },
    { sujeto: randomUUID() },
  ])
    expect(peticionAgenda.safeParse({ ...base, ...extra }).success).toBe(false);
});

test("la preparación lee la última fecha con permiso activo y separa una tarea por cuenta y servicio", async () => {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const otra = await conAsunto();
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  await modificarExpediente(cuenta, id, {
    accion: "tarea",
    titulo: "Asunto interno",
    fecha: "2027-01-01",
    ...alcance,
  });
  const t = (await leerExpediente(cuenta, id)).tareas[0];
  const p = {
    accion: "revisar" as const,
    servicio: "calendar" as const,
    id: t.id,
    version: t.version,
    titulo: "Revisar",
    ...alcance,
  };
  await expect(prepararAgenda(cuenta, id, p)).rejects.toBeInstanceOf(SinConexion);
  await transaccion(async (c) => {
    for (const s of [google, outlook]) {
      const sujeto = randomUUID();
      await c.query("INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES($1,$2,$3)", [
        s.proveedor,
        sujeto,
        cuenta.id,
      ]);
      await guardarConexion(c, claveDeTokens(), cuenta.id, {
        ...s,
        sujeto,
        alcances: [s.alcance],
        acceso: randomUUID(),
        vence: new Date(Date.now() + 90_000),
      });
    }
  });
  const a = await prepararAgenda(cuenta, id, p);
  expect(a.modo).toBe("crear");
  expect(a.referencia).toBe((await prepararAgenda(cuenta, id, p)).referencia);
  expect(a.referencia).not.toBe(
    (await prepararAgenda(cuenta, id, { ...p, servicio: "calendario" })).referencia,
  );
  const contenido = JSON.stringify(a.contenido);
  for (const dato of [cuenta.correo, id, t.id, "Asunto interno", t.autor])
    expect(contenido).not.toContain(dato);
  const editada = await prepararAgenda(cuenta, id, { ...p, titulo: "Texto revisado" });
  expect(huellaFinal(editada)).not.toBe(huellaFinal(a));
  await expect(prepararAgenda(otra.cuenta, id, p)).rejects.toBeInstanceOf(RecursoAusente);
  // Solo ejemplo local del contrato del motor. No es una respuesta de un proveedor.
  const ejemplo = terminada();
  const contexto = { despacho_id: randomUUID(), expediente_id: id, usuario_id: cuenta.id };
  const propuesta = {
    contexto,
    acceso,
    entrada: ejemplo.progreso.huella_entrada,
    aprobacion_id: ejemplo.revision!.aprobacion!.aprobacion_id,
    huellas: ejemplo.revision!.huellas,
    solicitud: a,
  };
  const marca = huellaFinal(propuesta);
  const control = { contexto, referencia: a.referencia, huella_final: marca };
  expect(coincide(propuesta, control)).toBe(true);
  for (const cambio of [
    { ...propuesta, solicitud: editada },
    { ...propuesta, acceso: randomUUID() },
    { ...propuesta, solicitud: { ...a, permiso: randomUUID() } },
    { ...propuesta, huellas: { ...propuesta.huellas, ocr: "a".repeat(64) } },
    { ...propuesta, contexto: { ...contexto, usuario_id: otra.cuenta.id } },
    { ...propuesta, contexto: { ...contexto, expediente_id: otra.carpeta.id } },
  ])
    expect(coincide(cambio, control)).toBe(false);
  // Las operaciones pueden quedar pendientes, incluso si falla la transacción
  // que debía guardar el resultado. No hay respuestas remotas en esta prueba.
  const intento = {
    permiso: a.permiso,
    referencia: a.referencia,
    revision_id: randomUUID(),
    huella_final: marca,
    version: t.version,
    anterior: null,
  };
  await transaccion((c) => iniciarIntento(c, intento));
  await expect(
    transaccion((c) => iniciarIntento(c, { ...intento, revision_id: randomUUID() })),
  ).rejects.toBeInstanceOf(SinConfirmacion);
  await expect(
    transaccion(async (c) => {
      await cerrarIntento(c, intento);
      throw Error("Fallo de registro");
    }),
  ).rejects.toThrow("Fallo de registro");
  expect(await transaccion((c) => leerIntento(c, a.referencia))).toMatchObject(intento);
  await expect(
    transaccion((c) => cerrarIntento(c, { ...intento, huella_final: "f".repeat(64) })),
  ).rejects.toBeInstanceOf(SinConfirmacion);
  expect(await transaccion((c) => leerIntento(c, a.referencia))).toMatchObject(intento);
  await transaccion((c) => cerrarIntento(c, intento));
  expect(await transaccion((c) => leerIntento(c, a.referencia))).toBeNull();
  const recibo = randomUUID();
  const r = { cuenta: cuenta.id, expediente: id, origen: t.id, version: t.version };
  await transaccion((c) => confirmarEnlace(c, r, a, recibo, marca));
  await expect(transaccion((c) => confirmarEnlace(c, r, a, recibo, marca))).rejects.toBeInstanceOf(
    SinConfirmacion,
  );
  await modificarExpediente(cuenta, id, { ...p, accion: "editar_tarea", fecha: "2027-01-02" });
  await expect(prepararAgenda(cuenta, id, p)).rejects.toBeInstanceOf(TareaDesfasada);
  const cambiada = (await leerExpediente(cuenta, id)).tareas[0];
  const siguiente = await prepararAgenda(cuenta, id, { ...p, version: cambiada.version });
  expect(siguiente).toMatchObject({
    modo: "actualizar",
    anterior: recibo,
    referencia: a.referencia,
    contenido: { start: { date: "2027-01-02" } },
  });
  process.env.WEB_GOOGLE_CALENDAR = "1";
  try {
    const [s] = await opcionesAgendaDe(cuenta, id);
    expect(s).toMatchObject({ pendientes: [t.id], activa: false, conectada: true });
  } finally {
    process.env.WEB_GOOGLE_CALENDAR = "0";
  }
});
