import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import {
  atributos,
  borrarCookie,
  confirmarReto,
  huella,
  huellaActual,
  nombreReto,
  nombreSesion,
} from "./mfa";

export type Cuenta = { id: string; correo: string };
const duracion = 7 * 24 * 60 * 60;

export async function sesionActual() {
  return huellaActual(await cookies(), nombreSesion);
}

export async function cuentaActual(): Promise<Cuenta | null> {
  const actual = await sesionActual();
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

async function abrirSesion(cliente: PoolClient, cuenta: Cuenta, anterior: string | null) {
  const valor = randomBytes(32).toString("base64url");
  if (anterior) await cliente.query("DELETE FROM sesiones WHERE huella = $1", [anterior]);
  await cliente.query(
    `INSERT INTO sesiones (huella, cuenta_id, vence)
     VALUES ($1, $2, now() + $3::integer * interval '1 second')`,
    [huella(valor), cuenta.id, duracion],
  );
  return valor;
}

export async function confirmarSegundoFactor(entrada: unknown) {
  const almacen = await cookies();
  const reto = huellaActual(almacen, nombreReto);
  const anterior = huellaActual(almacen, nombreSesion);
  const { respuesta, valor } = await transaccion(async (cliente) => {
    const resultado = await confirmarReto(cliente, reto, entrada);
    const valor = resultado.cuenta ? await abrirSesion(cliente, resultado.cuenta, anterior) : null;
    return { respuesta: resultado.respuesta, valor };
  });
  // El consumo del reto y la apertura se confirman juntos antes de publicar cookies.
  if (valor) {
    borrarCookie(almacen, nombreReto);
    almacen.set(nombreSesion, valor, { ...atributos, maxAge: duracion });
  }
  return respuesta;
}

export async function cerrarSesion() {
  const almacen = await cookies();
  const actual = huellaActual(almacen, nombreSesion);
  const reto = huellaActual(almacen, nombreReto);
  if (actual || reto) {
    await transaccion(async (cliente) => {
      if (reto) await cliente.query("DELETE FROM retos_mfa WHERE huella=$1", [reto]);
      if (actual) await cliente.query("DELETE FROM sesiones WHERE huella=$1", [actual]);
    });
  }
  borrarCookie(almacen, nombreSesion);
  borrarCookie(almacen, nombreReto);
}
