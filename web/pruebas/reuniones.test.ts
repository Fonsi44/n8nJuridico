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
import { iniciarIntento, cerrarIntento, leerIntento } from "../lib/salidas/intentos";
import { prepararAgenda, opcionesAgendaDe } from "../lib/salidas/agenda";
import { huellaFinal } from "../lib/salidas/huella";
import { TareaDesfasada } from "../lib/agenda/contrato";
import { SinConexion, SinConfirmacion } from "../lib/salidas/errores";
import { vinculoReunion, consultaReunion } from "../lib/salidas/vinculo";
import { leerReunion } from "../lib/salidas/reuniones";

let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());
const destinos = [
  ["google", "meet", "https://www.googleapis.com/auth/calendar.events.owned"],
  ["microsoft", "teams", "https://graph.microsoft.com/Calendars.ReadWrite"],
] as const;
// Cadenas de entrada para el validador y la persistencia del contrato local. No son respuestas de API.
const contexto = encodeURIComponent(JSON.stringify({ Tid: randomUUID(), Oid: randomUUID() }));
const enlaces = {
  meet: "https://meet.google.com/aaa-bbbb-ccc",
  teams:
    "https://teams.microsoft.com/l/meetup-join/19%3ameeting_" +
    randomUUID() +
    "%40thread.v2/0?context=" +
    contexto,
};
test("la reunión requiere un permiso de calendario propio y nunca se ofrece como una llamada directa", () => {
  for (const [proveedor, servicio, permiso] of destinos) {
    const s = servicioDe(proveedor, servicio)!;
    expect(s?.uso).toBe("reunion");
    const u = new URL(
      configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(u.searchParams.get("scope")?.split(" ")).toEqual([
      "openid",
      permiso,
      ...(proveedor === "google" ? [] : ["offline_access"]),
    ]);
    expect(disponible(s)).toBe(false);
  }
});
test("el enlace del recibo solo admite ubicaciones concretas del proveedor indicado", () => {
  for (const [, servicio] of destinos) {
    const valido = enlaces[servicio];
    expect(vinculoReunion.safeParse({ servicio, enlace: valido }).success).toBe(true);
    for (const enlace of [
      enlaces[servicio === "teams" ? "meet" : "teams"],
      valido.replace("https:", "http:"),
      valido.replace("//", "//otra.test@"),
      valido.replace(".com/", ".com.otra.test/"),
      valido.replace(".com/", ".com:8443/"),
      " " + valido,
      valido + "#a",
      valido + "&url=otra.test",
      valido + "?continue=otra.test",
      valido + "/../x",
      valido + "\n",
      valido.replace(".com/", ".com/../"),
      "https://teams.microsoft.com/",
      "https://meet.google.com/lookup/prueba",
    ]) {
      expect(vinculoReunion.safeParse({ servicio, enlace }).success).toBe(false);
    }
  }
  for (const contexto of [
    "%",
    "%7B%7D",
    encodeURIComponent(JSON.stringify({ Tid: randomUUID(), Oid: randomUUID(), url: "otra" })),
  ]) {
    expect(
      vinculoReunion.safeParse({
        servicio: "teams",
        enlace: enlaces.teams.split("=")[0] + "=" + contexto,
      }).success,
    ).toBe(false);
  }
});
async function poner(servicio: "meet" | "teams", clase: "cita" | "plazo" | "tarea" = "cita") {
  const {
    cuenta,
    carpeta: { id, acceso },
  } = await conAsunto();
  const actual = async () => (await leerExpediente(cuenta, id)).tareas[0];
  const alcance = { accesoEsperado: acceso, compartidoEsperado: false };
  const horario = clase === "cita" ? { inicio: "10:30", fin: "11:15" } : undefined;
  const alta = {
    accion: "tarea" as const,
    clase,
    titulo: "Reservado",
    fecha: "2027-06-05",
    horario,
    ...alcance,
  };
  await modificarExpediente(cuenta, id, alta);
  const t = await actual();
  const consulta = { ...alcance, id: t.id, version: t.version, servicio };
  const orden = { ...consulta, titulo: "Reunión", accion: "revisar" as const };
  const recurso = { expediente: id, cuenta: cuenta.id, origen: t.id, version: t.version };
  const r = () => prepararAgenda(cuenta, id, orden);
  const leer = () => leerReunion(cuenta, id, consulta);
  return { cuenta, id, alta, actual, alcance, t, consulta, orden, recurso, r, leer };
}
test("solo una cita pendiente puede preparar una conferencia, nunca una URL elegida por el navegador", async () => {
  for (const clase of ["tarea", "plazo", "cita"] as const) {
    const { cuenta, id, t, alcance, orden, consulta } = await poner("meet", clase);
    await permisoDePrueba(cuenta.id, "meet");
    for (const extra of [
      { enlace: enlaces.meet },
      { attendees: [] },
      { hora: "11:00" },
      { invitados: [] },
      { reunion: {} },
    ]) {
      expect(peticionAgenda.safeParse({ ...orden, ...extra }).success).toBe(false);
      expect(consultaReunion.safeParse({ ...consulta, ...extra }).success).toBe(false);
    }
    let version = t.version;
    if (clase === "cita") {
      await modificarExpediente(cuenta, id, {
        ...alcance,
        accion: "resolver",
        id: t.id,
        version,
        hecha: true,
      });
      version = (await leerExpediente(cuenta, id)).tareas[0].version;
    }
    await expect(prepararAgenda(cuenta, id, { ...orden, version })).rejects.toBeInstanceOf(
      RecursoAusente,
    );
  }
});
for (const [, servicio] of destinos) {
  test(
    "la cita de " +
      servicio +
      " conserva la referencia al editar y limita el enlace cifrado a la versión confirmada",
    async () => {
      const { cuenta, id, actual, alcance, t, consulta, orden, recurso, r, leer } =
        await poner(servicio);
      const otra = await conAsunto();
      await expect(r()).rejects.toBeInstanceOf(SinConexion);
      await permisoDePrueba(cuenta.id, servicio);
      const propuesta = await r();
      expect(propuesta.modo).toBe("crear");
      expect(propuesta.contenido).toMatchObject(
        servicio === "meet"
          ? {
              conferenceDataVersion: 1,
              sendUpdates: "none",
              evento: {
                summary: "Reunión",
                start: { dateTime: "2027-06-05T08:30:00Z", timeZone: "Europe/Madrid" },
                end: { dateTime: "2027-06-05T09:15:00Z", timeZone: "Europe/Madrid" },
                visibility: "private",
                conferenceData: {
                  createRequest: {
                    requestId: propuesta.referencia,
                    conferenceSolutionKey: { type: "hangoutsMeet" },
                  },
                },
              },
            }
          : {
              subject: "Reunión",
              start: { dateTime: "2027-06-05T08:30:00", timeZone: "UTC" },
              end: { dateTime: "2027-06-05T09:15:00", timeZone: "UTC" },
              sensitivity: "private",
              isOnlineMeeting: true,
              onlineMeetingProvider: "teamsForBusiness",
              transactionId: propuesta.referencia,
            },
      );
      for (const dato of [
        cuenta.correo,
        id,
        t.id,
        "Reservado",
        "attendees",
        "body",
        "description",
        enlaces[servicio],
      ])
        expect(JSON.stringify(propuesta.contenido)).not.toContain(dato);
      const recibo = randomUUID(),
        marca = huellaFinal(propuesta);
      const guardar = (v?: { servicio: "meet" | "teams"; enlace: string }) =>
        transaccion((c) => confirmarEnlace(c, recurso, propuesta, recibo, marca, v));
      const distinto = servicio === "teams" ? "meet" : "teams";
      await expect(guardar()).rejects.toBeInstanceOf(SinConfirmacion);
      await expect(guardar({ servicio: distinto, enlace: enlaces[distinto] })).rejects.toBeInstanceOf(
        SinConfirmacion,
      );
      await expect(leer()).rejects.toBeInstanceOf(RecursoAusente);
      const link = { servicio, enlace: enlaces[servicio] };
      await guardar(link);
      expect(await leer()).toEqual(link);
      expect(await leerReunion(cuenta, id.toUpperCase(), consulta)).toEqual(link);
      await expect(leerReunion(otra.cuenta, id, consulta)).rejects.toBeInstanceOf(RecursoAusente);
      await expect(
        leerReunion(cuenta, id, { ...consulta, accesoEsperado: randomUUID() }),
      ).rejects.toBeInstanceOf(CambioDeAcceso);
      const datos = await transaccion((c) =>
        c.query("SELECT * FROM enlaces_salida WHERE referencia=$1", [propuesta.referencia]),
      );
      expect(datos.rows[0].reunion_cifrada).toBeInstanceOf(Buffer);
      expect(datos.rows[0].reunion_cifrada.includes(Buffer.from(link.enlace))).toBe(false);
      expect(JSON.stringify([datos.rows, await leerExpediente(cuenta, id)])).not.toContain(link.enlace);
      const bandera = servicio === "meet" ? "WEB_GOOGLE_MEET" : "WEB_MICROSOFT_TEAMS";
      process.env[bandera] = "1";
      try {
        const [opcion] = await opcionesAgendaDe(cuenta, id);
        expect(opcion).toMatchObject({ enlaces: [t.id], pendientes: [] });
        expect(JSON.stringify(opcion)).not.toContain(link.enlace);
        const i = {
          permiso: propuesta.permiso,
          referencia: propuesta.referencia,
          anterior: recibo,
          version: t.version,
          revision_id: randomUUID(),
          huella_final: marca,
        };
        await transaccion((c) => iniciarIntento(c, i));
        await expect(leer()).rejects.toBeInstanceOf(RecursoAusente);
        expect((await opcionesAgendaDe(cuenta, id))[0].enlaces).toEqual([]);
        await transaccion((c) => cerrarIntento(c, i));
        await modificarExpediente(cuenta, id, {
          ...alcance,
          accion: "editar_tarea",
          id: t.id,
          version: t.version,
          titulo: t.titulo,
          fecha: t.fecha,
          horario: { inicio: "10:45", fin: "11:15" },
        });
        await expect(r()).rejects.toBeInstanceOf(TareaDesfasada);
        await expect(leer()).rejects.toBeInstanceOf(RecursoAusente);
        const version = (await actual()).version;
        const segunda = await prepararAgenda(cuenta, id, { ...orden, version });
        expect(segunda).toMatchObject({
          referencia: propuesta.referencia,
          anterior: recibo,
          modo: "actualizar",
        });
        expect(huellaFinal(segunda)).not.toBe(marca);
        for (const clave of [
          "transactionId",
          "isOnlineMeeting",
          "onlineMeetingProvider",
          "createRequest",
          "conferenceSolutionKey",
        ])
          expect(JSON.stringify(segunda.contenido)).not.toContain(clave);
        expect((await opcionesAgendaDe(cuenta, id))[0]).toMatchObject({
          pendientes: [t.id],
          enlaces: [],
        });
        await transaccion((c) =>
          confirmarEnlace(c, { ...recurso, version }, segunda, randomUUID(), huellaFinal(segunda), link),
        );
        expect(await leerReunion(cuenta, id, { ...consulta, version })).toEqual(link);
        await transaccion((c) =>
          c.query("DELETE FROM conexiones WHERE cuenta_id=$1 AND servicio=$2", [cuenta.id, servicio]),
        );
        await expect(leerReunion(cuenta, id, { ...consulta, version })).rejects.toBeInstanceOf(
          RecursoAusente,
        );
        expect(
          (
            await transaccion((c) =>
              c.query("SELECT reunion_cifrada FROM enlaces_salida WHERE referencia=$1", [
                propuesta.referencia,
              ]),
            )
          ).rows[0].reunion_cifrada,
        ).toBeNull();
      } finally {
        process.env[bandera] = "0";
      }
    },
  );
}

test("una confirmación tardía conserva el recibo sin restaurar el enlace después de desconectar y volver a conectar la misma identidad", async () => {
  const { cuenta, t, r, leer, recurso } = await poner("meet");
  const permiso = await permisoDePrueba(cuenta.id, "meet");
  const propuesta = await r();
  const marca = huellaFinal(propuesta);
  const previo = {
    permiso,
    referencia: propuesta.referencia,
    anterior: null,
    version: t.version,
    revision_id: randomUUID(),
    huella_final: marca,
  };
  await transaccion((c) => iniciarIntento(c, previo));
  await transaccion(async (c) => {
    const original = await c.query(
      "DELETE FROM conexiones WHERE cuenta_id=$1 AND servicio='meet' RETURNING sujeto,alcances",
      [cuenta.id],
    );
    const { guardarConexion } = await import("../lib/integraciones/boveda");
    const { claveDeTokens } = await import("../lib/integraciones/cifrado");
    await guardarConexion(c, claveDeTokens(), cuenta.id, {
      ...original.rows[0],
      proveedor: "google",
      servicio: "meet",
      acceso: randomUUID(),
      vence: new Date(Date.now() + 60_000),
    });
  });
  const segunda = await r();
  expect(segunda.referencia).toBe(propuesta.referencia);
  expect(segunda.permiso).not.toBe(permiso);
  const recibo = randomUUID();
  await transaccion(async (c) => {
    const intento = await leerIntento(c, previo.referencia);
    if (!intento) throw Error();
    expect(intento.permiso).toBe(permiso);
    await cerrarIntento(c, intento);
    await confirmarEnlace(c, recurso, intento, recibo, marca, {
      servicio: "meet",
      enlace: enlaces.meet,
    });
  });
  expect((await r()).anterior).toBe(recibo);
  await expect(leer()).rejects.toBeInstanceOf(RecursoAusente);
  const datos = await transaccion((c) =>
    c.query("SELECT reunion_cifrada FROM enlaces_salida WHERE referencia=$1", [propuesta.referencia]),
  );
  expect(datos.rows[0].reunion_cifrada).toBeNull();
});

test("la conciliación mantiene bloqueada la autorización hasta registrar el primer enlace", async () => {
  const { cuenta, t, r, leer, recurso } = await poner("teams");
  const permiso = await permisoDePrueba(cuenta.id, "teams");
  const propuesta = await r();
  const i = {
    permiso,
    referencia: propuesta.referencia,
    anterior: null,
    version: t.version,
    revision_id: randomUUID(),
    huella_final: huellaFinal(propuesta),
  };
  await transaccion((c) => iniciarIntento(c, i));
  await expect(
    transaccion((c) => cerrarIntento(c, { ...i, permiso: randomUUID() })),
  ).rejects.toBeInstanceOf(SinConfirmacion);
  const link = { servicio: "teams" as const, enlace: enlaces.teams };
  await transaccion(async (c) => {
    await cerrarIntento(c, i);
    await expect(
      transaccion((otro) =>
        otro.query(
          "SELECT 1 FROM conexiones WHERE cuenta_id=$1 AND servicio='teams' FOR UPDATE NOWAIT",
          [cuenta.id],
        ),
      ),
    ).rejects.toMatchObject({ code: "55P03" });
    await confirmarEnlace(c, recurso, i, randomUUID(), i.huella_final, link);
  });
  expect(await leer()).toEqual(link);
  await transaccion((c) => c.query("DELETE FROM conexiones WHERE cuenta_id=$1", [cuenta.id]));
  expect(
    (
      await transaccion((c) =>
        c.query("SELECT reunion_cifrada FROM enlaces_salida WHERE referencia=$1", [i.referencia]),
      )
    ).rows[0].reunion_cifrada,
  ).toBeNull();
});
test("el acceso compartido a la cita no da acceso al enlace de otro miembro", async () => {
  const { cuenta, id, consulta, recurso, r } = await poner("meet");
  const miembro = (await conAsunto()).cuenta;
  for (const persona of [cuenta, miembro]) await permisoDePrueba(persona.id, "meet");
  const propuesta = await r();
  const link = { servicio: "meet" as const, enlace: enlaces.meet };
  await transaccion((c) =>
    confirmarEnlace(c, recurso, propuesta, randomUUID(), huellaFinal(propuesta), link),
  );
  await transaccion((c) =>
    c.query(
      "INSERT INTO miembros(despacho_id,cuenta_id,rol) SELECT despacho_id,$2,'miembro' FROM expedientes WHERE id=$1",
      [id, miembro.id],
    ),
  );
  const compartida = await modificarExpediente(cuenta, id, {
    accion: "compartir",
    compartido: true,
    miembros: [miembro.id],
  });
  const p = { ...consulta, accesoEsperado: compartida.acceso, compartidoEsperado: true };
  expect((await leerExpediente(miembro, id)).tareas).toHaveLength(1);
  expect(await leerReunion(cuenta, id, p)).toEqual(link);
  await expect(leerReunion(miembro, id, p)).rejects.toBeInstanceOf(RecursoAusente);
});
