import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import { altaCliente, retirarCliente } from "../lib/clientes/registro";
import { guardarFicha, leerFicha } from "../lib/expedientes/ficha";
import { cambio, escrituraFicha, nuevaCarpeta, rutaExpediente } from "../lib/expedientes/contrato";
import { leerExpediente } from "../lib/expedientes/lectura";
import { readFileSync } from "node:fs";
import { decodificar } from "../lib/chat/flujo";
import { modificarExpediente, CambioDeAcceso } from "../lib/expedientes/escritura";
import { RecursoAusente } from "../lib/expedientes/permisos";
import { cuentaActual } from "../lib/cuenta/sesion";
import { GET, PUT } from "../app/api/expedientes/[id]/ficha/route";

vi.mock("../lib/cuenta/sesion", () => ({ cuentaActual: vi.fn() }));
let fin: () => Promise<void>;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());

const datos = {
  organo: "Juzgado 1",
  procedimiento: "Ordinario",
  cuantiaCentimos: 324512,
  partes: [{ papel: "perito" as const, nombre: "Perito privado", clienteId: null }],
  cuestiones: [
    { titulo: "Prescripción", fecha: "2099-12-01", fundamento: "Demanda" },
    { titulo: "Ley aplicable", fecha: "2000-02-29", fundamento: "Celebración" },
  ],
};
const entrada = {
  datos,
  accesoEsperado: randomUUID(),
  compartidoEsperado: false,
  version: null,
};
async function ejemplo() {
  const { cuenta, asunto, carpeta, alcance } = await conAsunto();
  const id = carpeta.id;
  const permiso = { accesoEsperado: carpeta.acceso, compartidoEsperado: false };
  const alta = await altaCliente(
    asunto,
    {
      ...alcance,
      modo: "manual",
      sinTerceros: true,
      nombre: "Ada Ficticia",
      correo: "ada@ejemplo.test",
    },
    null,
  );
  const cliente = { id: alta.id, nombre: "Ada Ficticia" };
  const partes = [
    ...datos.partes,
    {
      papel: "cliente" as const,
      nombre: cliente.nombre,
      clienteId: cliente.id,
    },
  ];
  return {
    cuenta,
    id,
    cliente,
    asunto,
    permiso,
    envio: { ...permiso, version: null, datos: { ...datos, partes } },
  };
}
test("ficha cifrada, actividad sin nombres, fechas jurídicas y sustitución con versión", async () => {
  const { cuenta, id, cliente, envio, permiso } = await ejemplo();
  const inicial = await leerFicha(cuenta, id);
  expect(inicial).toMatchObject({
    ...permiso,
    version: null,
    datos: {
      organo: "",
      procedimiento: "",
      cuantiaCentimos: null,
      partes: [],
      cuestiones: [],
    },
    clientes: [cliente],
  });
  const ficha = await guardarFicha(cuenta, id, envio);
  expect(ficha.version).toMatch(/^[a-f0-9-]{36}$/);
  expect(ficha.datos).toEqual(envio.datos);
  expect(await leerFicha(cuenta, id.toUpperCase())).toEqual(ficha);
  const { actividad } = await leerExpediente(cuenta, id);
  expect(actividad[0]).toMatchObject({
    detalle: "Actualizó la ficha del asunto.",
    autor: cuenta.correo,
  });
  expect(ficha.cronologia).toEqual([datos.cuestiones[0], ...actividad, datos.cuestiones[1]]);
  const { rows } = await transaccion((c) =>
    c.query("SELECT * FROM fichas_asunto WHERE expediente_id=$1", [id]),
  );
  expect(rows).toHaveLength(1);
  const sobre = rows[0].ficha_cifrada;
  expect(Buffer.isBuffer(sobre)).toBe(true);
  for (const p of envio.datos.partes) {
    expect(sobre.includes(p.nombre)).toBe(false);
    expect(JSON.stringify([rows, actividad])).not.toContain(p.nombre);
  }
  await expect(guardarFicha(cuenta, id, envio)).rejects.toThrow();
  const nueva = await guardarFicha(cuenta, id, {
    ...envio,
    version: ficha.version,
    datos: inicial.datos,
  });
  expect(nueva.version).not.toBe(ficha.version);
  expect((await leerFicha(cuenta, id)).datos).toEqual(inicial.datos);
  expect(nueva.cronologia).toHaveLength(4);
});
test("sin acceso, acceso cambiado y enlaces ajenos no alteran la ficha", async () => {
  const { cuenta, id, envio, asunto, permiso, cliente } = await ejemplo();
  const otra = await ejemplo();
  await expect(leerFicha(otra.cuenta, id)).rejects.toBeInstanceOf(RecursoAusente);
  await expect(guardarFicha(otra.cuenta, id, envio)).rejects.toBeInstanceOf(RecursoAusente);
  await expect(
    guardarFicha(cuenta, id, { ...envio, accesoEsperado: randomUUID() }),
  ).rejects.toBeInstanceOf(CambioDeAcceso);
  await expect(
    guardarFicha(cuenta, id, { ...envio, datos: otra.envio.datos }),
  ).rejects.toBeInstanceOf(RecursoAusente);
  expect((await leerFicha(cuenta, id)).version).toBeNull();
  await guardarFicha(cuenta, id, envio);
  await retirarCliente(asunto, { ...permiso, cliente: cliente.id });
  expect((await leerFicha(cuenta, id)).datos.partes[1]).toEqual({
    papel: "cliente",
    nombre: cliente.nombre,
    clienteId: null,
  });
});
test("límites, fechas civiles y papeles de la ficha", () => {
  const valida = (cambios: object) =>
    escrituraFicha.safeParse({ ...entrada, datos: { ...datos, ...cambios } }).success;
  for (const cuantiaCentimos of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1, "3"])
    expect(valida({ cuantiaCentimos })).toBe(false);
  for (const cuantiaCentimos of [0, null, Number.MAX_SAFE_INTEGER])
    expect(valida({ cuantiaCentimos })).toBe(true);
  for (const campo of ["organo", "procedimiento"]) {
    for (const valor of ["a\nb", "a\rb", "a\0b", "a".repeat(121)])
      expect(valida({ [campo]: valor })).toBe(false);
    expect(valida({ [campo]: "a".repeat(120) })).toBe(true);
  }
  const parte = datos.partes[0],
    cuestion = datos.cuestiones[0];
  for (const papel of ["cliente", "contrario", "procurador", "perito", "otro", "testigo"]) {
    expect(valida({ partes: [{ ...parte, papel }] })).toBe(papel !== "testigo");
  }
  for (const cambio of [{ clienteId: randomUUID() }, { nombre: " " }, { nombre: "n".repeat(121) }])
    expect(valida({ partes: [{ ...parte, ...cambio }] })).toBe(false);
  for (const cambio of [
    { fecha: "2025-02-29" },
    { fecha: "0000-01-01" },
    { fecha: "01/01/2026" },
    { titulo: "" },
    { fundamento: " " },
    { titulo: "x".repeat(201) },
    { fundamento: "x".repeat(401) },
  ])
    expect(valida({ cuestiones: [{ ...cuestion, ...cambio }] })).toBe(false);
  expect(
    valida({
      partes: Array(100).fill(parte),
      cuestiones: Array(100).fill(cuestion),
    }),
  ).toBe(true);
  expect(valida({ partes: Array(101).fill(parte) })).toBe(false);
  expect(valida({ cuestiones: Array(101).fill(cuestion) })).toBe(false);
});
test("contrato común de carpetas, notas, miembros y tareas", () => {
  expect(rutaExpediente("a/b")).toBe("/expedientes/a%2Fb");
  expect(nuevaCarpeta.parse({ nombre: "  Test " })).toEqual({ nombre: "Test" });
  for (const nombre of ["", "  ", "a\nb", "a\rb", "a\0b", "x".repeat(121)])
    expect(nuevaCarpeta.safeParse({ nombre }).success).toBe(false);
  const nota = { accion: "anotar", compartidoEsperado: false };
  expect(cambio.parse({ ...nota, texto: "  a\nb  " })).toEqual({
    ...nota,
    texto: "a\nb",
  });
  for (const texto of [" ", "a\0b", "x".repeat(4001)])
    expect(cambio.safeParse({ ...nota, texto }).success).toBe(false);
  const compartir = { accion: "compartir", compartido: true };
  for (const n of [500, 501])
    expect(cambio.safeParse({ ...compartir, miembros: Array(n).fill(randomUUID()) }).success).toBe(
      n === 500,
    );
  const tarea = {
    accion: "tarea",
    titulo: "Revisar",
    fecha: "2026-03-01",
    accesoEsperado: randomUUID(),
    compartidoEsperado: false,
  };
  const horario = { inicio: "10:00", fin: "11:00" };
  expect(cambio.safeParse(tarea).success).toBe(true);
  expect(cambio.safeParse({ ...tarea, clase: "cita", horario }).success).toBe(true);
  for (const extra of [{ clase: "cita" }, { horario }, { titulo: "t".repeat(201) }])
    expect(cambio.safeParse({ ...tarea, ...extra }).success).toBe(false);
});
test("GET y PUT privados, validación, permisos y conflicto de versión", async () => {
  const { cuenta, id, envio } = await ejemplo();
  const ruta = (valor: string) => ({ params: Promise.resolve({ id: valor }) });
  const url = "https://ejemplo.test/api/expedientes/" + id + "/ficha";
  const get = (valor = id) => GET(new Request(url), ruta(valor));
  const put = (body: unknown, valor = id) =>
    PUT(
      new Request(url, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
      ruta(valor),
    );
  vi.mocked(cuentaActual).mockResolvedValue(null);
  expect((await get()).status).toBe(401);
  vi.mocked(cuentaActual).mockResolvedValue(cuenta);
  for (const respuesta of [
    await get("x"),
    await put(envio, "x"),
    await put({}),
    await put({ ...envio, datos: { ...datos, cuantiaCentimos: -1 } }),
  ]) {
    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({
      message: "Revise el identificador y los campos de la ficha.",
    });
  }
  const guardada = await put(envio);
  expect(guardada.status).toBe(200);
  const ficha = await guardada.json();
  expect(ficha.datos).toEqual(envio.datos);
  const lectura = await get();
  expect(lectura.headers.get("cache-control")).toBe("private, no-store");
  expect(await lectura.json()).toEqual(ficha);
  const conflicto = await put(envio);
  expect(conflicto.status).toBe(409);
  expect(await conflicto.json()).toEqual({
    message: "La ficha ha cambiado. Vuelva a abrirla antes de guardar.",
  });
  vi.mocked(cuentaActual).mockResolvedValue((await conAsunto()).cuenta);
  expect((await get()).status).toBe(404);
  expect((await put(envio)).status).toBe(404);
});
test("solo miembros asignados y mientras conserven el acceso", async () => {
  const { cuenta, id, envio } = await ejemplo();
  const { cuenta: miembro } = await conAsunto();
  await transaccion((c) =>
    c.query(
      "INSERT INTO miembros(despacho_id,cuenta_id,rol) SELECT despacho_id,$2,'miembro' FROM expedientes WHERE id=$1",
      [id, miembro.id],
    ),
  );
  await expect(leerFicha(miembro, id)).rejects.toBeInstanceOf(RecursoAusente);
  await modificarExpediente(cuenta, id, {
    accion: "compartir",
    compartido: true,
    miembros: [miembro.id],
  });
  const exp = await leerExpediente(cuenta, id);
  expect(exp.participantes).toEqual([{ ...miembro, asignado: true }]);
  expect((await leerExpediente(miembro, id)).participantes).toEqual([]);
  const ficha = await leerFicha(miembro, id);
  expect(ficha.compartidoEsperado).toBe(true);
  expect(ficha.accesoEsperado).toBe(exp.acceso);
  const cambios = { ...envio, compartidoEsperado: true, accesoEsperado: exp.acceso };
  const guardada = await guardarFicha(miembro, id, cambios);
  expect((await leerFicha(cuenta, id)).datos).toEqual(envio.datos);
  await modificarExpediente(cuenta, id, {
    accion: "compartir",
    compartido: true,
    miembros: [],
    accesoEsperado: exp.acceso,
  });
  await expect(
    guardarFicha(miembro, id, { ...cambios, version: guardada.version }),
  ).rejects.toBeInstanceOf(RecursoAusente);
});
test("la lectura conserva notas, respuestas y abstenciones sin datos internos", async () => {
  const { cuenta, id, permiso } = await ejemplo();
  await modificarExpediente(cuenta, id, { ...permiso, accion: "anotar", texto: "Nota interna" });
  const esperados = [];
  for (const nombre of ["respuesta", "abstencion"]) {
    const final = decodificar()(readFileSync("fixtures/chat-" + nombre + ".sse"));
    if (!final) throw Error();
    const conversacion = randomUUID(),
      turno = randomUUID();
    await transaccion(async (c) => {
      await c.query("INSERT INTO conversaciones(id,cuenta_id,remota,titulo) VALUES ($1,$2,$3,$4)", [
        conversacion,
        cuenta.id,
        final.conversationId,
        nombre,
      ]);
      await c.query(
        "INSERT INTO turnos(id,conversacion_id,pregunta,respuesta) VALUES($1,$2,$3,$4)",
        [turno, conversacion, nombre, final],
      );
    });
    await modificarExpediente(cuenta, id, { ...permiso, accion: "guardar", turno });
    const resultado = Object.fromEntries(
      Object.entries(final).filter(([k]) => !["conversationId", "causaTecnica"].includes(k)),
    );
    esperados.push({ id: turno, pregunta: nombre, autor: cuenta.correo, resultado });
  }
  const exp = await leerExpediente(cuenta, id);
  expect(exp.guardados).toEqual(esperados);
  expect(exp.notas).toEqual([
    {
      id: expect.any(String),
      autor: cuenta.correo,
      texto: "Nota interna",
      creada: expect.stringMatching(/^\d{4}-.*Z$/),
    },
  ]);
});
test("el día jurídico empieza en Madrid y la actividad conserva la hora real", async () => {
  const { cuenta, id, envio } = await ejemplo();
  await transaccion((c) =>
    c.query("UPDATE actividad SET fecha='2000-02-28T23:30:00Z' WHERE expediente_id=$1", [id]),
  );
  const ficha = await guardarFicha(cuenta, id, envio);
  expect(ficha.cronologia.at(-1)).toEqual(datos.cuestiones[1]);
});
test("el nombre enlazado corresponde al cliente y el sobre autentica la versión", async () => {
  const { cuenta, id, envio } = await ejemplo();
  const partes = [{ ...envio.datos.partes[1], nombre: "Otro nombre" }];
  await expect(
    guardarFicha(cuenta, id, { ...envio, datos: { ...datos, partes } }),
  ).rejects.toBeInstanceOf(RecursoAusente);
  await guardarFicha(cuenta, id, envio);
  await transaccion((c) =>
    c.query("UPDATE fichas_asunto SET version=gen_random_uuid() WHERE expediente_id=$1", [id]),
  );
  await expect(leerFicha(cuenta, id)).rejects.toThrow();
});
