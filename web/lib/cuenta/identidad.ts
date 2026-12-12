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

// El sujeto del proveedor manda: el correo solo sirve, y solo si el proveedor lo da por verificado,
// para el primer enlace. Nunca se toma una cuenta ajena por un correo sin verificar.
export async function resolverIdentidad(
  cliente: PoolClient,
  identidad: Identidad,
): Promise<Cuenta | null> {
  const conocida = await cliente.query<Cuenta>(
    `SELECT c.id, c.correo FROM identidades i JOIN cuentas c ON c.id = i.cuenta_id
     WHERE i.proveedor = $1 AND i.sujeto = $2`,
    [identidad.proveedor, identidad.sujeto],
  );
  if (conocida.rows[0]) return conocida.rows[0];
  if (!identidad.correoVerificado) return null;
  const correo = identidad.correo.trim().toLowerCase();
  const existente = await cliente.query<Cuenta>("SELECT id, correo FROM cuentas WHERE correo = $1", [
    correo,
  ]);
  if (existente.rows[0]) {
    await enlazar(cliente, identidad, existente.rows[0].id);
    return existente.rows[0];
  }
  const nueva = await cliente.query<Cuenta>(
    "INSERT INTO cuentas (correo) VALUES ($1) RETURNING id, correo",
    [correo],
  );
  const despacho = await cliente.query<{ id: string }>("INSERT INTO despachos DEFAULT VALUES RETURNING id");
  await cliente.query("INSERT INTO miembros (despacho_id, cuenta_id, rol) VALUES ($1, $2, 'titular')", [
    despacho.rows[0].id,
    nueva.rows[0].id,
  ]);
  await enlazar(cliente, identidad, nueva.rows[0].id);
  return nueva.rows[0];
}
