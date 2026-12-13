import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import type { Cuenta } from "../cuenta/sesion";
import { carpeta, identificador, type Carpeta } from "./contrato";

export class SinPermiso extends Error {}
export class RecursoAusente extends Error {}

// Única regla de visibilidad. En un expediente concreto se conservan ambos permisos
// durante la operación, también si se intenta retirar a un miembro simultáneamente.
async function permitidos(c: PoolClient, cuenta: Cuenta, id?: string) {
  const consulta = `SELECT e.id,e.nombre,e.acceso,e.compartido,e.creador_id=$1 AS propio,d.nombre AS despacho
   FROM expedientes e
   JOIN despachos d ON d.id=e.despacho_id
   JOIN miembros m ON m.despacho_id=e.despacho_id AND m.cuenta_id=$1
   WHERE (e.creador_id=$1 OR (e.compartido AND EXISTS (
      SELECT 1 FROM asignaciones a WHERE a.despacho_id=e.despacho_id AND a.expediente_id=e.id AND a.cuenta_id=$1
   ))) AND ($2::uuid IS NULL OR e.id=$2)
   ORDER BY e.creado DESC,e.id`;
  const bloqueo = id ? " FOR SHARE OF m FOR UPDATE OF e" : "";
  const { rows } = await c.query(consulta + bloqueo, [cuenta.id, id ?? null]);
  const visibles = carpeta.array().parse(rows);
  // Tras esperar por un cambio de acceso, compruebe la asignación en la nueva instantánea.
  if (id && visibles.length && !visibles[0].propio) {
    const permiso = await c.query(
      "SELECT 1 FROM asignaciones WHERE expediente_id=$1 AND cuenta_id=$2 FOR SHARE",
      [id, cuenta.id],
    );
    if (!permiso.rowCount) return [];
  }
  return visibles;
}

export function carpetas(cuenta: Cuenta) {
  return transaccion((c) => permitidos(c, cuenta));
}

export async function conExpediente<T>(
  cuenta: Cuenta,
  id: string,
  usar: (c: PoolClient, ficha: Carpeta) => Promise<T>,
) {
  const expediente = identificador.parse(id);
  return transaccion(async (c) => {
    const [ficha] = await permitidos(c, cuenta, expediente);
    if (!ficha) throw new RecursoAusente();
    return usar(c, ficha);
  });
}

export async function registrar(c: PoolClient, expediente: string, autor: string, detalle: string) {
  await c.query("INSERT INTO actividad(expediente_id,actor_id,detalle) VALUES ($1,$2,$3)", [
    expediente,
    autor,
    detalle,
  ]);
}
