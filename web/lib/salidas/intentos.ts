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
});
export type Intento = z.infer<typeof intento>;
const campos = (i: Intento) => [i.referencia, i.revision_id, i.huella_final, i.version, i.anterior];
export async function leerIntento(c: PoolClient, referencia: string) {
  const { rows } = await c.query(
    `SELECT referencia,revision_pendiente AS revision_id,huella_pendiente AS huella_final,
  version_pendiente AS version,recibo AS anterior FROM enlaces_salida WHERE referencia=$1 AND revision_pendiente IS NOT NULL FOR UPDATE`,
    [referencia],
  );
  return rows.length ? intento.parse(rows[0]) : null;
}
export async function iniciarIntento(c: PoolClient, i: Intento) {
  const r = await c.query(
    `UPDATE enlaces_salida SET revision_pendiente=$2,huella_pendiente=$3,version_pendiente=$4
    WHERE referencia=$1 AND revision_pendiente IS NULL AND recibo IS NOT DISTINCT FROM $5::uuid`,
    campos(intento.parse(i)),
  );
  if (r.rowCount !== 1) throw new SinConfirmacion();
}
export async function cerrarIntento(c: PoolClient, i: Intento) {
  const r = await c.query(
    `UPDATE enlaces_salida SET revision_pendiente=NULL,huella_pendiente=NULL,version_pendiente=NULL
    WHERE referencia=$1 AND revision_pendiente=$2 AND huella_pendiente=$3 AND version_pendiente=$4 AND recibo IS NOT DISTINCT FROM $5::uuid`,
    campos(i),
  );
  if (r.rowCount !== 1) throw new SinConfirmacion();
}
