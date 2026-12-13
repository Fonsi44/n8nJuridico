import type { PoolClient } from "pg";
import type { Cuenta } from "./sesion";

export type Identidad = {
  proveedor: "google" | "microsoft";
  sujeto: string;
  correo: string;
  correoVerificado: boolean;
};

async function enlazar(cliente: PoolClient, identidad: Identidad, cuentaId: string) {
  await cliente.query(
    "INSERT INTO identidades (proveedor, sujeto, cuenta_id) VALUES ($1, $2, $3)",
    [identidad.proveedor, identidad.sujeto, cuentaId],
  );
}

// También serializa las altas cuando aún no hay una fila que bloquear.
export async function reservarCorreo(cliente: PoolClient, correo: string) {
  await cliente.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [correo]);
}

async function retirar(cliente: PoolClient, id: string) {
  // El marcador carece de @ y no puede pasar por el validador de correo.
  // El identificador se conserva para las referencias históricas de autoría.
  await cliente.query("UPDATE cuentas SET correo='retirada:' || id, clave=NULL WHERE id=$1", [id]);
  await cliente.query("DELETE FROM sesiones WHERE cuenta_id=$1", [id]);
  await cliente.query("DELETE FROM miembros WHERE cuenta_id=$1", [id]);
  // La 022 ya ha encolado la retirada de Google al cambiar el correo.
  await cliente.query("DELETE FROM conexiones WHERE cuenta_id=$1", [id]);
  await cliente.query("DELETE FROM identidades WHERE cuenta_id=$1", [id]);
}

// El sujeto del proveedor manda: el correo solo sirve, y solo si el proveedor lo da por verificado,
// para el primer enlace. Nunca se toma una cuenta ajena por un correo sin verificar.
export async function resolverIdentidad(
  cliente: PoolClient,
  identidad: Identidad,
): Promise<Cuenta | null> {
  const correo = identidad.correo.trim().toLowerCase();
  await reservarCorreo(cliente, correo);
  const conocida = await cliente.query<Cuenta>(
    `SELECT c.id, c.correo FROM identidades i JOIN cuentas c ON c.id = i.cuenta_id
     WHERE i.proveedor = $1 AND i.sujeto = $2 AND c.verificada`,
    [identidad.proveedor, identidad.sujeto],
  );
  if (conocida.rows[0]) return conocida.rows[0];
  if (!identidad.correoVerificado) return null;
  const {
    rows: [previa],
  } = await cliente.query<Cuenta & { verificada: boolean }>(
    "SELECT id, correo, verificada FROM cuentas WHERE correo=$1 FOR UPDATE",
    [correo],
  );
  if (previa?.verificada) {
    await enlazar(cliente, identidad, previa.id);
    return { id: previa.id, correo };
  }
  if (previa) await retirar(cliente, previa.id);
  const nueva = await cliente.query<Cuenta>(
    "INSERT INTO cuentas (correo, verificada) VALUES ($1, true) RETURNING id, correo",
    [correo],
  );
  const despacho = await cliente.query<{ id: string }>(
    "INSERT INTO despachos DEFAULT VALUES RETURNING id",
  );
  await cliente.query(
    "INSERT INTO miembros (despacho_id, cuenta_id, rol) VALUES ($1, $2, 'titular')",
    [despacho.rows[0].id, nueva.rows[0].id],
  );
  await enlazar(cliente, identidad, nueva.rows[0].id);
  return nueva.rows[0];
}
