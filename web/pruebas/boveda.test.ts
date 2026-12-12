import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { cifrar, descifrar } from "../lib/integraciones/cifrado";
import { desconectar, guardarConexion, leerConexion } from "../lib/integraciones/boveda";
import { aleatorio, prepararEsquema } from "./aislamiento";

const clave = randomBytes(32);
let limpiar: () => Promise<void>;
let cuenta: string;
let otra: string;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
  const crear = (correo: string) =>
    transaccion((c) =>
      c.query<{ id: string }>("INSERT INTO cuentas (correo) VALUES ($1) RETURNING id", [correo]),
    ).then((r) => r.rows[0].id);
  cuenta = await crear("a@ejemplo.test");
  otra = await crear("b@ejemplo.test");
});
afterAll(async () => {
  await limpiar();
});

test("un texto cifrado se recupera con la misma clave y el mismo contexto", () => {
  const sobre = cifrar("token-secreto", clave, "google:drive:" + "x");
  expect(descifrar(sobre, clave, "google:drive:" + "x")).toBe("token-secreto");
  expect(sobre.includes(Buffer.from("token-secreto"))).toBe(false);
});

test("cifrar dos veces el mismo texto da sobres distintos", () => {
  expect(cifrar("igual", clave, "c").equals(cifrar("igual", clave, "c"))).toBe(false);
});

test("un sobre alterado, con otra clave o con otro contexto no se abre", () => {
  const sobre = cifrar("token", clave, "contexto");
  const alterado = Buffer.from(sobre);
  alterado[alterado.length - 1] ^= 1;
  expect(() => descifrar(alterado, clave, "contexto")).toThrow();
  expect(() => descifrar(sobre, randomBytes(32), "contexto")).toThrow();
  expect(() => descifrar(sobre, clave, "otro")).toThrow();
});

test("una clave que no mide 32 bytes se rechaza al cifrar", () => {
  expect(() => cifrar("t", Buffer.alloc(16), "c")).toThrow();
});

const datos = {
  proveedor: "google" as const,
  servicio: "drive",
  alcances: ["https://www.googleapis.com/auth/drive.file"],
  acceso: "ya29.token-de-acceso",
  renovacion: "1//token-de-renovacion",
  vence: new Date(Date.now() + 3600_000),
};

test("la conexión se guarda sin dejar los tokens en claro y se lee de vuelta", async () => {
  await transaccion((c) => guardarConexion(c, clave, cuenta, datos));
  const crudo = await transaccion((c) =>
    c.query("SELECT acceso_cifrado, renovacion_cifrada FROM conexiones WHERE cuenta_id = $1", [cuenta]),
  );
  const fila = crudo.rows[0];
  expect(Buffer.from(fila.acceso_cifrado).includes(Buffer.from("ya29"))).toBe(false);
  expect(Buffer.from(fila.renovacion_cifrada).includes(Buffer.from("1//"))).toBe(false);
  const leida = await transaccion((c) => leerConexion(c, clave, cuenta, "google", "drive"));
  expect(leida).toMatchObject({ acceso: datos.acceso, renovacion: datos.renovacion, alcances: datos.alcances });
});

test("guardar de nuevo la misma conexión la sustituye en vez de duplicarla", async () => {
  await transaccion((c) => guardarConexion(c, clave, cuenta, { ...datos, acceso: "ya29.nuevo" }));
  const n = await transaccion((c) => c.query("SELECT count(*)::int AS n FROM conexiones WHERE cuenta_id = $1", [cuenta]));
  expect(n.rows[0].n).toBe(1);
  const leida = await transaccion((c) => leerConexion(c, clave, cuenta, "google", "drive"));
  expect(leida?.acceso).toBe("ya29.nuevo");
});

test("la conexión de una cuenta no se lee desde otra", async () => {
  expect(await transaccion((c) => leerConexion(c, clave, otra, "google", "drive"))).toBeNull();
});

test("un sobre copiado a otra cuenta no se puede abrir", async () => {
  await transaccion((c) =>
    c.query(
      `INSERT INTO conexiones (cuenta_id, proveedor, servicio, alcances, acceso_cifrado, renovacion_cifrada, vence)
       SELECT $2, proveedor, servicio, alcances, acceso_cifrado, renovacion_cifrada, vence
       FROM conexiones WHERE cuenta_id = $1`,
      [cuenta, otra],
    ),
  );
  await expect(transaccion((c) => leerConexion(c, clave, otra, "google", "drive"))).rejects.toThrow();
  await transaccion((c) => c.query("DELETE FROM conexiones WHERE cuenta_id = $1", [otra]));
});

test("desconectar borra la conexión y devuelve la renovación para revocarla", async () => {
  const quitada = await transaccion((c) => desconectar(c, clave, cuenta, "google", "drive"));
  expect(quitada?.renovacion).toBe(datos.renovacion);
  expect(await transaccion((c) => leerConexion(c, clave, cuenta, "google", "drive"))).toBeNull();
  expect(await transaccion((c) => desconectar(c, clave, cuenta, "google", "drive"))).toBeNull();
});

test("borrar la cuenta borra sus conexiones", async () => {
  await transaccion((c) => guardarConexion(c, clave, otra, datos));
  await transaccion((c) => c.query("DELETE FROM cuentas WHERE id = $1", [otra]));
  const n = await transaccion((c) => c.query("SELECT count(*)::int AS n FROM conexiones WHERE cuenta_id = $1", [otra]));
  expect(n.rows[0].n).toBe(0);
});
