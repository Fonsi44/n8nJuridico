import type { PoolClient } from "pg";
import { z } from "zod";
import type { Servicio } from "../integraciones/servicios";
import { SinConexion, SinConfirmacion } from "./errores";
import { destinoEscrito } from "./contrato";
import { huella } from "../../contratos/motor";
import type { VinculoReunion } from "./vinculo";
import { registrarReunion } from "./reuniones";
import { registrar } from "../expedientes/permisos";

const concesion = z.object({ sujeto: z.string().min(1), version: z.uuid() });
const enlace = z.object({
  referencia: z.uuid(),
  recibo: z.uuid().nullable(),
  huella: huella.nullable(),
});
export type Recurso = { cuenta: string; expediente: string; origen: string; version: string };

// Bloqueo compartido solo durante la entrega al motor. Ni la clave ni el
// contenido de una credencial se pasan a las órdenes de salida.
export async function vincular(c: PoolClient, r: Recurso, s: Servicio) {
  const permiso = await c.query(
    `SELECT sujeto,version FROM conexiones WHERE cuenta_id=$1 AND proveedor=$2 AND servicio=$3
   AND sujeto IS NOT NULL AND $4=ANY(alcances) AND (vence>now() OR renovacion_cifrada IS NOT NULL) FOR SHARE`,
    [r.cuenta, s.proveedor, s.servicio, s.alcance],
  );
  if (!permiso.rowCount) throw new SinConexion();
  const actual = concesion.parse(permiso.rows[0]);
  const datos = [r.expediente, r.cuenta, s.proveedor, actual.sujeto, s.servicio, r.origen];
  await c.query(
    `INSERT INTO enlaces_salida(despacho_id,expediente_id,cuenta_id,proveedor,sujeto,servicio,origen)
    SELECT despacho_id,id,$2,$3,$4,$5,$6 FROM expedientes WHERE id=$1 ON CONFLICT DO NOTHING`,
    datos,
  );
  const fila = await c.query(
    `SELECT referencia,recibo,huella FROM enlaces_salida
    WHERE expediente_id=$1 AND cuenta_id=$2 AND proveedor=$3 AND sujeto=$4 AND servicio=$5 AND origen=$6 FOR UPDATE`,
    datos,
  );
  const { referencia, recibo } = enlace.parse(fila.rows[0]);
  const modo = recibo ? ("actualizar" as const) : ("crear" as const);
  return { referencia, anterior: recibo, version: r.version, permiso: actual.version, modo };
}
export async function confirmarEnlace(
  c: PoolClient,
  r: Recurso,
  v: Pick<Awaited<ReturnType<typeof vincular>>, "referencia" | "anterior"> & { permiso: string | null },
  recibo: string,
  marca: string,
  reunion?: VinculoReunion,
) {
  const n = await c.query<{ servicio: string }>(
    `UPDATE enlaces_salida SET version_enviada=$4,recibo=$5,huella=$6,confirmado=now(),reunion_cifrada=NULL
    WHERE referencia=$1 AND cuenta_id=$2 AND expediente_id=$3 AND origen=$7 AND recibo IS NOT DISTINCT FROM $8::uuid AND revision_pendiente IS NULL RETURNING servicio`,
    [
      v.referencia,
      r.cuenta,
      r.expediente,
      r.version,
      z.uuid().parse(recibo),
      huella.parse(marca),
      r.origen,
      v.anterior,
    ],
  );
  if (n.rowCount !== 1) throw new SinConfirmacion();
  await registrarReunion(
    c,
    { ...r, referencia: v.referencia, recibo, servicio: n.rows[0].servicio, permiso: v.permiso },
    reunion,
  );
  const actualizacion = v.anterior && !destinoEscrito.safeParse(n.rows[0].servicio).success;
  await registrar(
    c,
    r.expediente,
    r.cuenta,
    actualizacion ? "Actualizó una exportación autorizada." : "Completó una exportación autorizada.",
  );
}
