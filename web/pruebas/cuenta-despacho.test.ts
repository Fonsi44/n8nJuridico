import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { cambiarDespacho, cambioDespacho, leerDespacho } from "../lib/cuenta/despacho";
import { aleatorio, prepararEsquema } from "./aislamiento";

let limpiar: () => Promise<void>;
let titular: string;
const correo = "invitada@ejemplo.test";
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
  titular = await transaccion(async (c) => {
    const {
      rows: [t],
    } = await c.query(
      "INSERT INTO cuentas(correo,clave) VALUES('titular@ejemplo.test','x') RETURNING id",
    );
    await c.query("INSERT INTO cuentas(correo,clave) VALUES($1,'x')", [correo]);
    const {
      rows: [d],
    } = await c.query("INSERT INTO despachos DEFAULT VALUES RETURNING id");
    await c.query("INSERT INTO miembros VALUES($1,$2,'titular')", [d.id, t.id]);
    return t.id;
  });
});
afterAll(async () => {
  await limpiar?.();
});

test("#0018 incorporar nunca crea una membresía sin aceptación", async () => {
  const invitar = (correo: string) =>
    cambiarDespacho(titular, cambioDespacho.parse({ accion: "incorporar", correo }));
  const conocida = await invitar(correo);
  expect((await leerDespacho(titular))?.integrantes).toHaveLength(1);
  const ausente = await invitar("otra@ejemplo.test");
  expect(conocida.estado).toBe(200);
  expect(ausente.estado).toBe(200);
  expect(conocida.mensaje).toMatch(/^[a-zA-Z0-9_-]{43}$/);
  expect(ausente.mensaje).toMatch(/^[a-zA-Z0-9_-]{43}$/);
  expect(ausente.mensaje).not.toBe(conocida.mensaje);
});

test("el esquema valida nombres, correos e identificadores sin admitir campos extra", () => {
  const valida = (nombre: string) =>
    cambioDespacho.safeParse({ accion: "renombrar", nombre }).success;
  expect(valida("a".repeat(100))).toBe(true);
  for (const nombre of [" ", "a".repeat(101), "x\ny"]) expect(valida(nombre)).toBe(false);
  expect(cambioDespacho.parse({ accion: "renombrar", nombre: " A " })).toEqual({
    accion: "renombrar",
    nombre: "A",
  });
  expect(cambioDespacho.parse({ accion: "incorporar", correo: " ANA@ejemplo.test " })).toEqual({
    accion: "incorporar",
    correo: "ana@ejemplo.test",
  });
  for (const cambio of [
    { accion: "incorporar", correo: "ana" },
    { accion: "incorporar", correo: "x".repeat(245) + "@ejemplo.test" },
    { accion: "incorporar", correo, id: titular },
    { accion: "retirar", miembro: "ana" },
    { accion: "renombrar", nombre: "Uno", id: titular },
  ])
    expect(cambioDespacho.safeParse(cambio).success).toBe(false);
  expect(cambioDespacho.safeParse({ accion: "retirar", miembro: titular }).success).toBe(true);
});

test("gestión reservada al único titular, con retirada y actividad ordenada", async () => {
  const invitada = await transaccion(async (c) => {
    const {
      rows: [m],
    } = await c.query("SELECT id FROM cuentas WHERE correo=$1", [correo]);
    await c.query(
      "INSERT INTO miembros SELECT despacho_id,$1,'miembro' FROM miembros WHERE cuenta_id=$2 ON CONFLICT DO NOTHING",
      [m.id, titular],
    );
    return m.id;
  });
  const cambio = { accion: "renombrar", nombre: "Consultores" } as const;
  expect(await leerDespacho(invitada)).toBeNull();
  expect(await cambiarDespacho(invitada, cambio)).toEqual({
    estado: 403,
    mensaje: "Solo el titular puede gestionar el despacho.",
  });
  const retirar = (miembro: string) => cambiarDespacho(titular, { accion: "retirar", miembro });
  expect(await retirar(titular)).toEqual({
    estado: 403,
    mensaje: "El titular debe conservar el acceso al despacho.",
  });
  const anterior = (await leerDespacho(titular))!.actividad;
  const nombre = "Cambió el nombre del despacho a «Consultores».";
  expect(await cambiarDespacho(titular, cambio)).toEqual({ estado: 200, mensaje: nombre });
  expect(await cambiarDespacho(titular, cambio)).toEqual({
    estado: 200,
    mensaje: "El despacho ya tiene ese nombre.",
  });
  expect((await leerDespacho(titular))?.integrantes).toEqual([
    { id: titular, correo: "titular@ejemplo.test", rol: "titular" },
    { id: invitada, correo, rol: "miembro" },
  ]);
  const baja = "Retiró el acceso de invitada@ejemplo.test al despacho.";
  expect(await retirar(invitada)).toEqual({ estado: 200, mensaje: baja });
  expect(await retirar(invitada)).toEqual({
    estado: 404,
    mensaje: "Revise la lista de miembros del despacho.",
  });
  const dato = await leerDespacho(titular);
  expect(dato?.nombre).toBe("Consultores");
  expect(dato?.otros).toEqual([]);
  expect(dato?.integrantes).toHaveLength(1);
  const evento = (detalle: string) => ({
    detalle,
    id: expect.any(String),
    fecha: expect.stringMatching(/^\d{4}-.*Z$/),
    actor: "titular@ejemplo.test",
  });
  expect(dato?.actividad).toEqual([evento(baja), evento(nombre), ...anterior]);
});

test("una titularidad ambigua impide leer o gestionar cualquiera de los dos despachos", async () => {
  const cuenta = await transaccion(async (c) => {
    const { rows } = await c.query(
      "INSERT INTO cuentas(correo) VALUES('doble@ejemplo.test') RETURNING id",
    );
    await c.query(
      `WITH dos AS (INSERT INTO despachos(nombre) VALUES('Uno'),('Dos') RETURNING id)
       INSERT INTO miembros(despacho_id,cuenta_id,rol) SELECT id,$1,'titular' FROM dos`,
      [rows[0].id],
    );
    return rows[0].id;
  });
  expect(await leerDespacho(cuenta)).toBeNull();
  expect(await cambiarDespacho(cuenta, { accion: "incorporar", correo })).toEqual({
    estado: 403,
    mensaje: "Solo el titular puede gestionar el despacho.",
  });
});
