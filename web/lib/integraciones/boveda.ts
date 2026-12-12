import type { PoolClient } from "pg";
import { cifrar, descifrar } from "./cifrado";

export type Proveedor = "google" | "microsoft";
export type Conexion = {
  proveedor: Proveedor;
  servicio: string;
  alcances: string[];
  acceso: string;
  renovacion: string | null;
  vence: Date;
};

const contexto = (cuenta: string, proveedor: string, servicio: string, tipo: string) =>
  [cuenta, proveedor, servicio, tipo].join(":");

export async function guardarConexion(
  cliente: PoolClient,
  clave: Buffer,
  cuenta: string,
  c: Omit<Conexion, "renovacion"> & { renovacion?: string | null },
) {
  const acceso = cifrar(c.acceso, clave, contexto(cuenta, c.proveedor, c.servicio, "acceso"));
  const renovacion = c.renovacion
    ? cifrar(c.renovacion, clave, contexto(cuenta, c.proveedor, c.servicio, "renovacion"))
    : null;
  await cliente.query(
    `INSERT INTO conexiones (cuenta_id, proveedor, servicio, alcances, acceso_cifrado, renovacion_cifrada, vence)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (cuenta_id, proveedor, servicio) DO UPDATE SET
       alcances = EXCLUDED.alcances, acceso_cifrado = EXCLUDED.acceso_cifrado,
       renovacion_cifrada = COALESCE(EXCLUDED.renovacion_cifrada, conexiones.renovacion_cifrada),
       vence = EXCLUDED.vence`,
    [cuenta, c.proveedor, c.servicio, c.alcances, acceso, renovacion, c.vence],
  );
}

type Fila = { alcances: string[]; acceso_cifrado: Buffer; renovacion_cifrada: Buffer | null; vence: Date };

function abrir(clave: Buffer, cuenta: string, proveedor: Proveedor, servicio: string, f: Fila): Conexion {
  return {
    proveedor,
    servicio,
    alcances: f.alcances,
    vence: f.vence,
    acceso: descifrar(f.acceso_cifrado, clave, contexto(cuenta, proveedor, servicio, "acceso")),
    renovacion: f.renovacion_cifrada
      ? descifrar(f.renovacion_cifrada, clave, contexto(cuenta, proveedor, servicio, "renovacion"))
      : null,
  };
}

export async function leerConexion(
  cliente: PoolClient,
  clave: Buffer,
  cuenta: string,
  proveedor: Proveedor,
  servicio: string,
) {
  const r = await cliente.query<Fila>(
    `SELECT alcances, acceso_cifrado, renovacion_cifrada, vence FROM conexiones
     WHERE cuenta_id = $1 AND proveedor = $2 AND servicio = $3`,
    [cuenta, proveedor, servicio],
  );
  return r.rows[0] ? abrir(clave, cuenta, proveedor, servicio, r.rows[0]) : null;
}

// Borra la conexión y devuelve lo que había, para que quien llama pueda revocar el permiso en el proveedor.
export async function desconectar(
  cliente: PoolClient,
  clave: Buffer,
  cuenta: string,
  proveedor: Proveedor,
  servicio: string,
) {
  const r = await cliente.query<Fila>(
    `DELETE FROM conexiones WHERE cuenta_id = $1 AND proveedor = $2 AND servicio = $3
     RETURNING alcances, acceso_cifrado, renovacion_cifrada, vence`,
    [cuenta, proveedor, servicio],
  );
  return r.rows[0] ? abrir(clave, cuenta, proveedor, servicio, r.rows[0]) : null;
}
