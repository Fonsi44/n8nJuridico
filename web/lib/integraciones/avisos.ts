import { z } from "zod";
import { transaccion } from "../bd/conexion";
import { servicioDe, type Servicio } from "./servicios";
type Resultado = "fallida" | "identidad" | "cancelada" | "conectada";
export function avisarConexion(cuenta: string, sesion: string, s: Servicio, resultado: Resultado) {
  return transaccion(async (c) => {
    await c.query("DELETE FROM avisos_conexion WHERE vence<=now()");
    const { rows } = await c.query<{ id: string }>(
      `INSERT INTO avisos_conexion (cuenta_id,sesion,proveedor,servicio,resultado)
 SELECT $1,$2,$3,$4,$5 FROM sesiones WHERE cuenta_id=$1 AND huella=$2 AND vence>now() RETURNING id`,
      [cuenta, sesion, s.proveedor, s.servicio, resultado],
    );
    return rows[0]?.id;
  });
}
export async function leerAviso(cuenta: string, sesion: string | null, valor: unknown) {
  const id = z.uuid().safeParse(valor).data;
  if (!id || !sesion) return;
  const { rows } = await transaccion((c) =>
    c.query<{ proveedor: string; servicio: string; resultado: Resultado }>(
      "DELETE FROM avisos_conexion WHERE cuenta_id=$1 AND sesion=$2 AND id=$3 AND vence>now() RETURNING proveedor,servicio,resultado",
      [cuenta, sesion, id],
    ),
  );
  if (!rows.length) return;
  const s = servicioDe(rows[0].proveedor, rows[0].servicio);
  if (s) return { nombre: s.nombre, resultado: rows[0].resultado };
}
