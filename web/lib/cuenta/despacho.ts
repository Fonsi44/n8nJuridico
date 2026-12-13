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
async function aplicar(
  cliente: PoolClient,
  despacho: Despacho,
  cambio: CambioDespacho,
): Promise<Resultado> {
  switch (cambio.accion) {
    case "renombrar": {
      await cliente.query("UPDATE despachos SET nombre = $2 WHERE id = $1", [
        despacho.id,
        cambio.nombre,
      ]);
      return { estado: 200, mensaje: `Cambió el nombre del despacho a «${cambio.nombre}».` };
    }
    case "incorporar": {
      const { rowCount } = await cliente.query(
        `INSERT INTO miembros (despacho_id, cuenta_id, rol)
         SELECT $1, id, 'miembro' FROM cuentas WHERE correo = $2
         ON CONFLICT (despacho_id, cuenta_id) DO NOTHING`,
        [despacho.id, cambio.correo],
      );
      if (!rowCount) {
        return {
          estado: 409,
          mensaje: "Compruebe que la cuenta esté registrada y que aún no forme parte del despacho.",
        };
      }
      return { estado: 200, mensaje: `Incorporó a ${cambio.correo} al despacho.` };
    }
    case "retirar": {
      const { rows } = await cliente.query<{ correo: string }>(
        `DELETE FROM miembros m USING cuentas c
         WHERE m.despacho_id = $1 AND m.cuenta_id = $2 AND m.rol = 'miembro'
           AND c.id = m.cuenta_id RETURNING c.correo`,
        [despacho.id, cambio.miembro],
      );
      if (!rows.length) return { estado: 404, mensaje: "Revise la lista de miembros del despacho." };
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
    const resultado = await aplicar(cliente, despacho, cambio);
    if (resultado.estado === 200) {
      await cliente.query(
        "INSERT INTO actividad_despacho (despacho_id, actor_id, detalle) VALUES ($1, $2, $3)",
        [despacho.id, cuenta, resultado.mensaje],
      );
    }
    return resultado;
  });
}
