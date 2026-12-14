import { createHash, randomBytes } from "node:crypto";
import type { PoolClient } from "pg";

export const formatoCodigoRecuperacion = /^[0-9a-f]{20}$/;

function huella(codigo: string) {
  return createHash("sha256").update(codigo).digest("hex");
}

export async function generarCodigosRecuperacion(
  cliente: PoolClient,
  cuentaId: string,
): Promise<string[]> {
  const codigos = Array.from({ length: 10 }, () => randomBytes(10).toString("hex"));
  await cliente.query(
    `INSERT INTO codigos_recuperacion_mfa (cuenta_id, huella)
     SELECT $1, unnest($2::text[])`,
    [cuentaId, codigos.map(huella)],
  );
  return codigos;
}

// El llamante ya ha bloqueado la cuenta y el factor en esta transacción.
export async function regenerarCodigosRecuperacion(
  cliente: PoolClient,
  cuentaId: string,
): Promise<string[]> {
  await cliente.query("DELETE FROM codigos_recuperacion_mfa WHERE cuenta_id=$1", [cuentaId]);
  return generarCodigosRecuperacion(cliente, cuentaId);
}

export async function usarCodigoRecuperacion(
  cliente: PoolClient,
  cuentaId: string,
  codigo: string,
): Promise<boolean> {
  if (!formatoCodigoRecuperacion.test(codigo)) return false;
  const { rows } = await cliente.query(
    `UPDATE codigos_recuperacion_mfa AS r SET usado_en=clock_timestamp()
     FROM factores_mfa AS f
     WHERE f.cuenta_id=r.cuenta_id AND f.semilla_cifrada IS NOT NULL
       AND r.cuenta_id=$1 AND r.huella=$2 AND r.usado_en IS NULL
     RETURNING r.cuenta_id`,
    [cuentaId, huella(codigo)],
  );
  return rows.length === 1;
}

type Resultado = { estado: 200 | 403 | 404; message: string };

export async function restablecerSegundoFactor(
  cliente: PoolClient,
  actorId: string,
  miembroId: string,
): Promise<Resultado> {
  const { rows } = await cliente.query<{ id: string }>(
    `SELECT d.id FROM despachos d JOIN miembros m ON m.despacho_id=d.id
     WHERE m.cuenta_id=$1 AND m.rol='titular' LIMIT 2 FOR UPDATE OF d, m`,
    [actorId],
  );
  if (rows.length !== 1) {
    return { estado: 403, message: "Solo el titular puede gestionar el despacho." };
  }
  const despacho = rows[0].id;
  const ausente: Resultado = { estado: 404, message: "Revise la lista de miembros del despacho." };
  const destino = await cliente.query<{ correo: string; propio: boolean }>(
    `SELECT c.correo, c.id=$3 AS propio FROM cuentas c JOIN miembros m ON m.cuenta_id=c.id
     WHERE c.id=$1 AND m.despacho_id=$2 FOR UPDATE OF c`,
    [miembroId, despacho, actorId],
  );
  const cuenta = destino.rows[0];
  if (!cuenta) return ausente;

  // Una invitación puede haber terminado mientras esperábamos por la cuenta.
  // Otra sentencia obtiene una instantánea nueva y bloquea todas sus membresías.
  const membresias = await cliente.query<{ despacho_id: string }>(
    "SELECT despacho_id FROM miembros WHERE cuenta_id=$1 FOR UPDATE",
    [miembroId],
  );
  if (!membresias.rows.some((m) => m.despacho_id === despacho)) return ausente;
  if (cuenta.propio) {
    return { estado: 403, message: "No puede restablecer su propio segundo factor." };
  }
  if (membresias.rows.length > 1) {
    return { estado: 403, message: "No se puede restablecer desde aquí. Contacte con soporte." };
  }

  // La FK retira los códigos con el factor, incluso si solo queda el contador.
  const factor = await cliente.query("DELETE FROM factores_mfa WHERE cuenta_id=$1", [miembroId]);
  const retos = await cliente.query("DELETE FROM retos_mfa WHERE cuenta_id=$1", [miembroId]);
  const sesiones = await cliente.query("DELETE FROM sesiones WHERE cuenta_id=$1", [miembroId]);
  if (factor.rowCount || retos.rowCount || sesiones.rowCount) {
    await cliente.query(
      "INSERT INTO actividad_despacho (despacho_id, actor_id, detalle) VALUES ($1, $2, $3)",
      [despacho, actorId, "Segundo factor restablecido para " + cuenta.correo],
    );
  }
  return { estado: 200, message: "Segundo factor restablecido." };
}
