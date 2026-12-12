import { createHash, randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { transaccion } from "../bd/conexion";
import { guardarConexion, type Proveedor, type Credencial } from "./boveda";
export { retirarPermiso } from "./retirada";
import { servicioDe, type Servicio } from "./servicios";

const huella = (estado: string) => createHash("sha256").update(estado).digest("hex");
export const esEstadoConexion = (estado: string | null) =>
  !!estado && /^cw1_[A-Za-z0-9_-]{43}$/.test(estado);
export type Solicitud = {
  cuenta: string;
  sesion: string;
  huella: string;
  servicio: Servicio;
  origen: string;
};

export class RetiradaPendiente extends Error {
  constructor() {
    super("Hay una retirada de Google pendiente. Revísela en Conexiones antes de volver a conectar.");
  }
}
export async function crearSolicitud(cuenta: string, sesion: string, s: Servicio, origen: string) {
  const estado = "cw1_" + randomBytes(32).toString("base64url");
  return transaccion(async (c) => {
    await c.query("DELETE FROM solicitudes_conexion WHERE vence<=now()");
    await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [cuenta]);
    if (s.proveedor === "google") {
      await c.query("DELETE FROM revocaciones_google WHERE cuenta_id=$1 AND vence<=now()", [cuenta]);
      const pendientes = await c.query("SELECT 1 FROM revocaciones_google WHERE cuenta_id=$1", [cuenta]);
      if (pendientes.rowCount) throw new RetiradaPendiente();
    }
    const r = await c.query(
      `INSERT INTO solicitudes_conexion(huella,cuenta_id,sesion,proveedor,servicio,origen)
   SELECT $1,$2,$3,$4,$5,$6 FROM sesiones WHERE cuenta_id=$2 AND huella=$3 AND vence>now()
   AND EXISTS(SELECT 1 FROM identidades WHERE proveedor=$4 AND cuenta_id=$2)
   AND ($4<>'google' OR NOT EXISTS(SELECT 1 FROM revocaciones_google WHERE cuenta_id=$2))
   ON CONFLICT(cuenta_id,proveedor,servicio) DO UPDATE SET sesion=EXCLUDED.sesion, huella=EXCLUDED.huella,origen=EXCLUDED.origen,canje=false,vence=EXCLUDED.vence`,
      [huella(estado), cuenta, sesion, s.proveedor, s.servicio, origen],
    );
    if (!r.rowCount) throw Error("Falta vincular la identidad del proveedor.");
    return estado;
  });
}

export function consumirSolicitud(cuenta: string, estado: string, proveedor: Proveedor, origen: string) {
  return transaccion(async (c) => {
    const hash = huella(estado);
    const { rows } = await c.query<{ servicio: string; sesion: string }>(
      `UPDATE solicitudes_conexion p SET canje=true FROM sesiones s
   WHERE p.huella=$1 AND p.cuenta_id=$2 AND p.proveedor=$3 AND p.origen=$4 AND p.vence>now() AND NOT p.canje
   AND s.huella=p.sesion AND s.cuenta_id=p.cuenta_id AND s.vence>now() RETURNING p.servicio,p.sesion`,
      [hash, cuenta, proveedor, origen],
    );
    const servicio = servicioDe(proveedor, rows[0]?.servicio);
    return servicio ? { cuenta, servicio, origen, huella: hash, sesion: rows[0].sesion } : null;
  });
}

async function confirmar(c: PoolClient, p: Solicitud, sujeto: string) {
  const r = await c.query(
    `DELETE FROM solicitudes_conexion p USING sesiones s,identidades i
 WHERE p.huella=$1 AND p.cuenta_id=$2 AND p.proveedor=$3 AND p.servicio=$4 AND p.canje AND p.vence>now()
 AND s.huella=p.sesion AND s.cuenta_id=p.cuenta_id AND s.vence>now()
 AND i.cuenta_id=p.cuenta_id AND i.proveedor=p.proveedor AND i.sujeto=$5`,
    [p.huella, p.cuenta, p.servicio.proveedor, p.servicio.servicio, sujeto],
  );
  return r.rowCount === 1;
}
export function guardarAutorizada(p: Solicitud, sujeto: string, token: Credencial, clave: Buffer) {
  return transaccion(async (c) => {
    await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [p.cuenta]);
    if (!(await confirmar(c, p, sujeto))) return false;
    if (p.servicio.proveedor === "google") {
      await c.query("UPDATE retiradas_vencidas SET cuenta_id=NULL WHERE cuenta_id=$1 AND servicio=$2", [
        p.cuenta,
        p.servicio.servicio,
      ]);
    }
    const { proveedor, servicio } = p.servicio;
    await guardarConexion(c, clave, p.cuenta, { ...token, proveedor, servicio, sujeto });
    return true;
  });
}
