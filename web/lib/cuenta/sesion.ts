import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { PoolClient } from "pg";
import { z } from "zod";
import { transaccion } from "../bd/conexion";

export type Cuenta = { id: string; correo: string };
const nombre = "__Host-cotejo";
const duracion = 7 * 24 * 60 * 60;
const atributos = { path: "/", httpOnly: true, secure: true, sameSite: "strict" } as const;
const identificador = z.string().regex(/^[A-Za-z0-9_-]{43}$/);

function huella(valor: string) {
  return createHash("sha256").update(valor).digest("hex");
}

function huellaActual(almacen: Awaited<ReturnType<typeof cookies>>) {
  const valor = identificador.safeParse(almacen.get(nombre)?.value).data;
  return valor ? huella(valor) : null;
}

export async function sesionActual() {
  return huellaActual(await cookies());
}

export async function cuentaActual(): Promise<Cuenta | null> {
  const actual = huellaActual(await cookies());
  if (!actual) return null;
  return transaccion(async (cliente) => {
    const consulta = await cliente.query<Cuenta>(
      `SELECT c.id, c.correo FROM sesiones s JOIN cuentas c ON c.id = s.cuenta_id
       WHERE s.huella = $1 AND s.vence > now()`,
      [actual],
    );
    return consulta.rows[0] ?? null;
  });
}

export async function abrirSesion(obtener: (cliente: PoolClient) => Promise<Cuenta | null>) {
  const almacen = await cookies();
  const anterior = huellaActual(almacen);
  const valor = randomBytes(32).toString("base64url");
  const cuenta = await transaccion(async (cliente) => {
    const titular = await obtener(cliente);
    if (!titular) return null;
    if (anterior) await cliente.query("DELETE FROM sesiones WHERE huella = $1", [anterior]);
    await cliente.query(
      `INSERT INTO sesiones (huella, cuenta_id, vence)
       VALUES ($1, $2, now() + $3::integer * interval '1 second')`,
      [huella(valor), titular.id, duracion],
    );
    return titular;
  });
  // La cookie solo sale tras confirmar la transacción completa del alta o del acceso.
  if (cuenta) almacen.set(nombre, valor, { ...atributos, maxAge: duracion });
  return cuenta;
}

export async function cerrarSesion() {
  const almacen = await cookies();
  const actual = huellaActual(almacen);
  if (actual) {
    await transaccion((cliente) => cliente.query("DELETE FROM sesiones WHERE huella = $1", [actual]));
  }
  almacen.set(nombre, "", { ...atributos, maxAge: 0, expires: new Date(0) });
}
