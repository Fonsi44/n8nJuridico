import type { PoolClient } from "pg";
import { on } from "node:events";
import { enWeb, esquema, transaccion } from "../bd/conexion.ts";
import { claveDeTokens, descifrar } from "./cifrado.ts";
import { peticionRevocacion } from "./google.ts";
import { enviarFormulario } from "./red.ts";
import type { Servicio } from "./servicios.ts";

type Pendiente = {
  id: string;
  cuenta_id: string;
  servicio: string;
  tipo: "acceso" | "renovacion";
  sobre: Buffer;
};

async function quitarGoogle(c: PoolClient, cuenta: string, servicio: string) {
  // Google revoca el proyecto completo para esta identidad. Se eliminan juntos
  // los accesos del mismo sujeto sin mezclar otras identidades de la cuenta.
  const { rows } = await c.query<{ sujeto: string | null }>(
    `SELECT sujeto FROM conexiones WHERE cuenta_id=$1 AND proveedor='google' AND servicio=$2 FOR UPDATE`,
    [cuenta, servicio],
  );
  if (rows.length) {
    await c.query(
      `INSERT INTO revocaciones_google(cuenta_id,servicio,tipo,sobre)
 SELECT cuenta_id,servicio,CASE WHEN renovacion_cifrada IS NULL THEN 'acceso' ELSE 'renovacion' END,COALESCE(renovacion_cifrada,acceso_cifrado)
 FROM conexiones WHERE cuenta_id=$1 AND proveedor='google' AND servicio=$2 ON CONFLICT DO NOTHING`,
      [cuenta, servicio],
    );
    await c.query(
      `DELETE FROM conexiones WHERE cuenta_id=$1 AND proveedor='google'
 AND (servicio=$2 OR sujeto=$3)`,
      [cuenta, servicio, rows[0].sujeto],
    );
  }
  const retirada = await c.query<{ id: string }>(
    "SELECT id FROM revocaciones_google WHERE cuenta_id=$1 AND servicio=$2 AND vence>now()",
    [cuenta, servicio],
  );
  return retirada.rows[0]?.id;
}

export function retirarPermiso(cuenta: string, s: Servicio) {
  return transaccion(async (c) => {
    await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [cuenta]);
    await c.query(
      "DELETE FROM solicitudes_conexion WHERE cuenta_id=$1 AND proveedor=$2 AND (servicio=$3 OR proveedor='google')",
      [cuenta, s.proveedor, s.servicio],
    );
    if (s.proveedor === "google")
      return { id: await quitarGoogle(c, cuenta, s.servicio), manual: false };
    const r = await c.query(
      "DELETE FROM conexiones WHERE cuenta_id=$1 AND proveedor=$2 AND servicio=$3",
      [cuenta, s.proveedor, s.servicio],
    );
    return { id: undefined, manual: r.rowCount === 1 };
  });
}

async function revocar(p: Pendiente) {
  const token = descifrar(
    p.sobre,
    claveDeTokens(),
    [p.cuenta_id, "google", p.servicio, p.tipo].join(":"),
  );
  const r = await enviarFormulario(peticionRevocacion(token));
  return r.ok;
}

async function reservar(id: string | null, limite: number) {
  return transaccion(async (c) => {
    const { rows } = await c.query<Pendiente>(
      `WITH turno AS (
       SELECT id FROM revocaciones_google WHERE ($1::uuid IS NULL OR id=$1)
        AND vence>now() AND (ultimo_intento IS NULL OR ultimo_intento<now()-interval '30 seconds')
       ORDER BY ultimo_intento NULLS FIRST,vence,id LIMIT $2 FOR UPDATE SKIP LOCKED
      ) UPDATE revocaciones_google r SET ultimo_intento=now() FROM turno
       WHERE r.id=turno.id RETURNING r.id,r.cuenta_id,r.servicio,r.tipo,r.sobre`,
      [id, limite],
    );
    return rows;
  });
}
async function solicitar(p: Pendiente) {
  if (!(await revocar(p).catch(() => false))) return false;
  await transaccion(async (c) => {
    await c.query("DELETE FROM revocaciones_google WHERE id=$1", [p.id]);
    // Una respuesta favorable al borde del vencimiento también cierra el aviso.
    await c.query("DELETE FROM retiradas_vencidas WHERE id=$1", [p.id]);
  });
  return true;
}
export async function intentarRetirada(id: string) {
  const [p] = await reservar(id, 1);
  return p ? solicitar(p) : false;
}

export async function procesarRetiradas() {
  let confirmadas = 0;
  // Dos solicitudes simultáneas como máximo. Cada par se reserva justo antes de usarse.
  for (let i = 0; i < 5; i++) {
    const par = await reservar(null, 2);
    confirmadas += (await Promise.all(par.map(solicitar))).filter(Boolean).length;
    if (par.length < 2) break;
  }
  return transaccion(async (c) => {
    await c.query("DELETE FROM revocaciones_google WHERE vence<=now()");
    const vencidas = await c.query("UPDATE retiradas_vencidas SET contada=true WHERE NOT contada");
    await c.query("DELETE FROM retiradas_vencidas WHERE contada AND cuenta_id IS NULL");
    const { rows } = await c.query<{ total: number }>(
      "SELECT count(*)::int AS total FROM revocaciones_google",
    );
    return { confirmadas, sinConfirmar: rows[0].total, caducadas: vencidas.rowCount ?? 0 };
  });
}

// El operador puede mantener la orden abierta durante bajas autorizadas. Cada
// aviso dispara una lectura de la cola local, nunca se acepta una carga externa.
export async function escucharBajas(signal: AbortSignal, procesar: () => Promise<void>) {
  const canal = "cotejo_baja_" + esquema();
  await enWeb(async (c) => {
    const avisos = on(c, "notification", { signal });
    try {
      await c.query("LISTEN " + canal);
      await procesar();
      for await (const [aviso] of avisos) {
        if (signal.aborted) break;
        if (aviso.channel === canal && !aviso.payload) await procesar();
      }
    } catch (e) {
      if (!signal.aborted || !(e instanceof Error && e.name === "AbortError")) throw e;
    } finally {
      await avisos.return?.();
      await c.query("UNLISTEN " + canal);
    }
  });
}
