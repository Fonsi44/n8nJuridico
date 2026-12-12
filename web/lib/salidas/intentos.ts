import type { PoolClient } from "pg";
import { z } from "zod";
import { huella } from "../../contratos/motor";
import { SinConfirmacion } from "./errores";
const intento = z.strictObject({
  referencia: z.uuid(),
  revision_id: z.uuid(),
  huella_final: huella,
  version: z.uuid(),
  anterior: z.uuid().nullable(),
  // Solo los intentos previos a la migración 020 carecen de esta versión.
  permiso: z.uuid().nullable(),
});
export type Intento = z.infer<typeof intento>;
const campos = (i: Intento) => [
  i.referencia,
  i.revision_id,
  i.huella_final,
  i.version,
  i.anterior,
  i.permiso,
];
export async function leerIntento(c: PoolClient, referencia: string) {
  const { rows } = await c.query(
    `SELECT referencia,revision_pendiente AS revision_id,huella_pendiente AS huella_final,
  version_pendiente AS version,recibo AS anterior,permiso_pendiente AS permiso FROM enlaces_salida WHERE referencia=$1 AND revision_pendiente IS NOT NULL FOR UPDATE`,
    [referencia],
  );
  return rows.length ? intento.parse(rows[0]) : null;
}
export async function iniciarIntento(c: PoolClient, i: Intento) {
  if (!i.permiso) throw new SinConfirmacion();
  const r = await c.query(
    `UPDATE enlaces_salida SET revision_pendiente=$2,huella_pendiente=$3,version_pendiente=$4,permiso_pendiente=$6
    WHERE referencia=$1 AND revision_pendiente IS NULL AND recibo IS NOT DISTINCT FROM $5::uuid`,
    campos(intento.parse(i)),
  );
  if (r.rowCount !== 1) throw new SinConfirmacion();
}
export async function cerrarIntento(c: PoolClient, i: Intento) {
  // También al conciliar, primero la conexión y después la referencia.
  // Al desconectar se purga el enlace bajo estos mismos bloqueos.
  await c.query(
    `SELECT 1 FROM conexiones p JOIN enlaces_salida l
     ON p.cuenta_id=l.cuenta_id AND p.proveedor=l.proveedor AND p.servicio=l.servicio AND p.sujeto=l.sujeto
     WHERE l.referencia=$1 AND p.version=$2 AND p.servicio IN ('meet','teams') FOR SHARE OF p`,
    [i.referencia, i.permiso],
  );
  const r = await c.query(
    `UPDATE enlaces_salida SET revision_pendiente=NULL,huella_pendiente=NULL,version_pendiente=NULL,permiso_pendiente=NULL
    WHERE referencia=$1 AND revision_pendiente=$2 AND huella_pendiente=$3 AND version_pendiente=$4 AND recibo IS NOT DISTINCT FROM $5::uuid AND permiso_pendiente IS NOT DISTINCT FROM $6::uuid`,
    campos(i),
  );
  if (r.rowCount !== 1) throw new SinConfirmacion();
}
