import { createHash, randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { transaccion } from "../bd/conexion";

export const cambioDespacho = z.discriminatedUnion("accion", [
  z.strictObject({
    accion: z.literal("renombrar"),
    nombre: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .regex(/^[^\p{Cc}]+$/u),
  }),
  z.strictObject({
    accion: z.literal("incorporar"),
    correo: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  }),
  z.strictObject({ accion: z.literal("retirar"), miembro: z.uuid() }),
]);
export type CambioDespacho = z.infer<typeof cambioDespacho>;

type Despacho = { id: string; nombre: string };
type Integrante = { id: string; correo: string; rol: "titular" | "miembro" };
type Actividad = { id: string; actor: string; detalle: string; fecha: Date };
type Colaboracion = { nombre: string; rol: "miembro" };

// El cliente no elige qué despacho administra. La titularidad se mantiene hasta el COMMIT.
async function propio(cliente: PoolClient, cuenta: string, escritura: boolean) {
  const bloqueo = escritura ? "FOR UPDATE OF d, m" : "FOR SHARE OF d, m";
  const { rows } = await cliente.query<Despacho>(
    `SELECT d.id, d.nombre FROM despachos d JOIN miembros m ON m.despacho_id = d.id
     WHERE m.cuenta_id = $1 AND m.rol = 'titular' LIMIT 2 ${bloqueo}`,
    [cuenta],
  );
  return rows.length === 1 ? rows[0] : null;
}

export async function leerDespacho(cuenta: string) {
  return transaccion(async (cliente) => {
    const despacho = await propio(cliente, cuenta, false);
    if (!despacho) return null;
    const integrantes = await cliente.query<Integrante>(
      `SELECT c.id, c.correo, m.rol FROM miembros m JOIN cuentas c ON c.id = m.cuenta_id
       WHERE m.despacho_id = $1 ORDER BY m.rol = 'titular' DESC, c.correo`,
      [despacho.id],
    );
    const actividad = await cliente.query<Actividad>(
      `SELECT a.id::text, c.correo AS actor, a.detalle, a.fecha
       FROM actividad_despacho a JOIN cuentas c ON c.id = a.actor_id
       WHERE a.despacho_id = $1 ORDER BY a.id DESC LIMIT 50`,
      [despacho.id],
    );
    const otros = await cliente.query<Colaboracion>(
      `SELECT d.nombre, m.rol FROM miembros m JOIN despachos d ON d.id = m.despacho_id
       WHERE m.cuenta_id = $1 AND m.rol = 'miembro' ORDER BY d.nombre, m.alta`,
      [cuenta],
    );
    return {
      nombre: despacho.nombre,
      integrantes: integrantes.rows,
      actividad: actividad.rows.map((a) => ({ ...a, fecha: a.fecha.toISOString() })),
      otros: otros.rows,
    };
  });
}
export type DatosDespacho = NonNullable<Awaited<ReturnType<typeof leerDespacho>>>;

type Resultado = { estado: number; mensaje: string };
function huella(codigo: string) {
  return createHash("sha256").update(codigo).digest("hex");
}

async function aplicar(
  cliente: PoolClient,
  titular: string,
  despacho: Despacho,
  cambio: CambioDespacho,
): Promise<Resultado & { codigo?: string }> {
  switch (cambio.accion) {
    case "renombrar": {
      await cliente.query("UPDATE despachos SET nombre = $2 WHERE id = $1", [
        despacho.id,
        cambio.nombre,
      ]);
      return { estado: 200, mensaje: `Cambió el nombre del despacho a «${cambio.nombre}».` };
    }
    case "incorporar": {
      const codigo = randomBytes(32).toString("base64url");
      await cliente.query(
        `INSERT INTO invitaciones (despacho_id, titular_id, correo, huella) VALUES ($1, $2, $3, $4)
         ON CONFLICT (despacho_id, correo) DO UPDATE
         SET huella=EXCLUDED.huella, vence=EXCLUDED.vence`,
        [despacho.id, titular, cambio.correo, huella(codigo)],
      );
      return { estado: 200, mensaje: `Invitó a ${cambio.correo} al despacho.`, codigo };
    }
    case "retirar": {
      const { rows } = await cliente.query<{ correo: string }>(
        `DELETE FROM miembros m USING cuentas c
         WHERE m.despacho_id = $1 AND m.cuenta_id = $2 AND m.rol = 'miembro'
           AND c.id = m.cuenta_id RETURNING c.correo`,
        [despacho.id, cambio.miembro],
      );
      if (!rows.length) return { estado: 404, mensaje: "Revise la lista de miembros del despacho." };
      await cliente.query("DELETE FROM invitaciones WHERE despacho_id=$1 AND correo=$2", [
        despacho.id,
        rows[0].correo,
      ]);
      return { estado: 200, mensaje: `Retiró el acceso de ${rows[0].correo} al despacho.` };
    }
  }
}

export async function cambiarDespacho(cuenta: string, cambio: CambioDespacho): Promise<Resultado> {
  return transaccion(async (cliente) => {
    const despacho = await propio(cliente, cuenta, true);
    if (!despacho) return { estado: 403, mensaje: "Solo el titular puede gestionar el despacho." };
    if (cambio.accion === "retirar" && cambio.miembro === cuenta) {
      return { estado: 403, mensaje: "El titular debe conservar el acceso al despacho." };
    }
    if (cambio.accion === "renombrar" && cambio.nombre === despacho.nombre) {
      return { estado: 200, mensaje: "El despacho ya tiene ese nombre." };
    }
    const resultado = await aplicar(cliente, cuenta, despacho, cambio);
    if (resultado.estado === 200) {
      await cliente.query(
        "INSERT INTO actividad_despacho (despacho_id, actor_id, detalle) VALUES ($1, $2, $3)",
        [despacho.id, cuenta, resultado.mensaje],
      );
    }
    // PATCH solo devuelve message. El código nunca forma parte del detalle de actividad.
    return { estado: resultado.estado, mensaje: resultado.codigo ?? resultado.mensaje };
  });
}

export async function aceptarInvitacion(cuenta: string, codigo: string) {
  return transaccion(async (cliente) => {
    // Solo un DELETE puede entregar la invitación. El bloqueo de la cuenta
    // serializa la incorporación con su posible retirada por el proveedor.
    const { rows } = await cliente.query<{ despacho_id: string }>(
      `WITH destinatario AS (
         SELECT correo FROM cuentas WHERE id=$1 FOR SHARE
       ), consumida AS (
         DELETE FROM invitaciones i USING destinatario d
         WHERE i.huella=$2 AND i.correo=d.correo AND i.vence>clock_timestamp()
         RETURNING i.despacho_id
       )
       INSERT INTO miembros (despacho_id, cuenta_id, rol)
       SELECT despacho_id, $1, 'miembro' FROM consumida
       ON CONFLICT DO NOTHING RETURNING despacho_id`,
      [cuenta, huella(codigo)],
    );
    if (!rows.length) return false;
    await cliente.query(
      `INSERT INTO actividad_despacho (despacho_id, actor_id, detalle)
       VALUES ($1, $2, 'Aceptó la invitación al despacho.')`,
      [rows[0].despacho_id, cuenta],
    );
    return true;
  });
}
