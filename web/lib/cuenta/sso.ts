import { createHash, randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { transaccion } from "../bd/conexion";
import {
  capturarConfianza,
  verificarConPlazo,
  type ConfianzaOidc,
} from "./oidc";
import { sesionActual } from "./sesion";

const identificador = z.uuid();
const huella = (nonce: string) =>
  createHash("sha256").update(nonce).digest("hex");
const fallo = () =>
  new Error("No se pudo completar la operación de identidad.");

type Destino = { id: string; despacho_id: string; cuenta_id: string };

// La localización solo propone las claves. Administración y recuperación toman
// primero el despacho. Entre operaciones SSO se comparte esa fila y se excluyen
// cambios en cuentas, sesión y miembros sin impedir las referencias por clave ajena.
async function bloquearDespacho(
  c: PoolClient,
  despachoId: string,
): Promise<boolean> {
  const fila = await c.query("SELECT id FROM despachos WHERE id=$1 FOR SHARE", [
    despachoId,
  ]);
  return fila.rowCount === 1;
}

async function bloquear(c: PoolClient, v: Destino) {
  const { id, despacho_id, cuenta_id } = v;
  if (!(await bloquearDespacho(c, despacho_id))) return null;
  const cuenta = await c.query(
    "SELECT id FROM cuentas WHERE id=$1 AND verificada FOR NO KEY UPDATE",
    [cuenta_id],
  );
  if (!cuenta.rowCount) return null;
  const miembro = await c.query(
    "SELECT cuenta_id FROM miembros WHERE despacho_id=$1 AND cuenta_id=$2 FOR NO KEY UPDATE",
    [despacho_id, cuenta_id],
  );
  if (!miembro.rowCount) return null;
  const { rows } = await c.query<{ indice: string }>(
    "SELECT indice FROM vinculos_sso WHERE id=$1 AND despacho_id=$2 AND cuenta_id=$3 FOR UPDATE",
    [id, despacho_id, cuenta_id],
  );
  return rows[0];
}

export async function crearIntentoSso(
  confianza: ConfianzaOidc,
  vinculoId: string,
): Promise<string | null> {
  const local = capturarConfianza(confianza);
  if (!local || !identificador.safeParse(vinculoId).success) return null;
  try {
    return await transaccion(async (c) => {
      const {
        rows: [v],
      } = await c.query<Destino>(
        "SELECT id,despacho_id,cuenta_id FROM vinculos_sso WHERE id=$1 AND despacho_id=$2",
        [vinculoId, local.despachoId],
      );
      if (!v || !(await bloquear(c, v))) return null;
      await c.query(
        `DELETE FROM intentos_sso WHERE huella IN (
        SELECT huella FROM intentos_sso WHERE vinculo_id=$1 AND vence<=clock_timestamp()
        ORDER BY huella FOR UPDATE)`,
        [v.id],
      );
      const nonce = randomBytes(32).toString("base64url");
      const creado = await c.query(
        `INSERT INTO intentos_sso(huella,vinculo_id,vence)
        VALUES ($1,$2,clock_timestamp()+interval '5 minutes')`,
        [huella(nonce), v.id],
      );
      if (creado.rowCount !== 1) throw fallo();
      return nonce;
    });
  } catch {
    throw fallo();
  }
}

const canonico = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/)
  .refine((valor) => {
    const bytes = Buffer.from(valor, "base64url");
    return bytes.length === 32 && bytes.toString("base64url") === valor;
  });

async function hora(c: PoolClient) {
  const {
    rows: [fila],
  } = await c.query<{ ahora: Date }>("SELECT clock_timestamp() AS ahora");
  return fila.ahora.getTime();
}

async function consumir(
  c: PoolClient,
  local: ConfianzaOidc,
  nonce: string,
  entrada: unknown,
) {
  const hash = huella(nonce);
  const {
    rows: [v],
  } = await c.query<Destino>(
    `SELECT v.id,v.despacho_id,v.cuenta_id FROM vinculos_sso v JOIN intentos_sso i ON i.vinculo_id=v.id
     WHERE i.huella=$1 AND v.despacho_id=$2`,
    [hash, local.despachoId],
  );
  if (!v) return false;
  const vinculo = await bloquear(c, v);
  if (!vinculo) return false;
  const intento = await c.query(
    "SELECT huella FROM intentos_sso WHERE huella=$1 AND vinculo_id=$2 FOR UPDATE",
    [hash, v.id],
  );
  if (!intento.rowCount) return false;

  // Una prueba local rechazada también agota el intento. Solo un fallo
  // transaccional deshace el borrado. La hora se relee tras verificar y borrar.
  const prueba = await verificarConPlazo(
    local,
    entrada,
    nonce,
    new Date(await hora(c)),
  );
  const {
    rows: [borrado],
  } = await c.query<{ vence: Date }>(
    `DELETE FROM intentos_sso i USING vinculos_sso v
     WHERE i.huella=$1 AND i.vinculo_id=$2 AND v.id=i.vinculo_id AND v.despacho_id=$3
     RETURNING i.vence`,
    [hash, v.id, local.despachoId],
  );
  if (!borrado) throw fallo();
  if (!prueba || prueba.indice !== vinculo.indice) return false;
  const vence = borrado.vence.getTime();
  const fin = await hora(c);
  return fin < vence && fin / 1000 >= prueba.desde && fin / 1000 < prueba.hasta;
}

export async function comprobarIntentoSso(
  confianza: ConfianzaOidc,
  nonce: string,
  entrada: unknown,
): Promise<boolean> {
  const local = capturarConfianza(confianza);
  if (!local || !canonico.safeParse(nonce).success) return false;
  try {
    return await transaccion((c) => consumir(c, local, nonce, entrada));
  } catch {
    throw fallo();
  }
}

// La sesión y la titularidad pertenecen al actor, que puede ser distinto
// de la cuenta vinculada. Ninguna de las dos identidades procede del cliente.
async function administrable(c: PoolClient, actor: string, v: Destino) {
  const { id, despacho_id, cuenta_id } = v;
  const miembros = await c.query<{ cuenta_id: string; rol: string }>(
    `SELECT cuenta_id,rol FROM miembros WHERE despacho_id=$1 AND cuenta_id IN ($2,$3)
     ORDER BY cuenta_id FOR NO KEY UPDATE`,
    [despacho_id, actor, cuenta_id],
  );
  if (!miembros.rows.some((m) => m.cuenta_id === actor && m.rol === "titular"))
    return false;
  if (!miembros.rows.some((m) => m.cuenta_id === cuenta_id)) return false;
  const vinculo = await c.query(
    "SELECT id FROM vinculos_sso WHERE id=$1 AND despacho_id=$2 AND cuenta_id=$3 FOR UPDATE",
    [id, despacho_id, cuenta_id],
  );
  if (!vinculo.rowCount) return false;
  // La cascada no debe esperar por un intento una vez decidida la autorización.
  await c.query(
    "SELECT huella FROM intentos_sso WHERE vinculo_id=$1 ORDER BY huella FOR UPDATE",
    [id],
  );
  return true;
}

async function revocar(
  c: PoolClient,
  sesion: string,
  id: string | null,
): Promise<204 | 401 | 404> {
  const {
    rows: [s],
  } = await c.query<{ actor: string }>(
    "SELECT cuenta_id AS actor FROM sesiones WHERE huella=$1 AND vence>clock_timestamp()",
    [sesion],
  );
  if (!s) return 401;
  const {
    rows: [v],
  } = await c.query<Destino>(
    "SELECT id,despacho_id,cuenta_id FROM vinculos_sso WHERE id=$1",
    [id],
  );
  // Incluso sin destino hay que volver a comprobar la sesión tras las esperas.
  const disponible = v && (await bloquearDespacho(c, v.despacho_id));
  await c.query(
    "SELECT id FROM cuentas WHERE id IN ($1,$2) ORDER BY id FOR NO KEY UPDATE",
    [s.actor, v?.cuenta_id],
  );
  const bloqueada = await c.query(
    "SELECT huella FROM sesiones WHERE huella=$1 AND cuenta_id=$2 FOR NO KEY UPDATE",
    [sesion, s.actor],
  );
  if (!bloqueada.rowCount) return 401;
  const permitido = disponible && (await administrable(c, s.actor, v));
  if (permitido) {
    const borrado = await c.query(
      `DELETE FROM vinculos_sso v USING sesiones s
     WHERE v.id=$1 AND v.despacho_id=$2 AND v.cuenta_id=$3
       AND s.huella=$4 AND s.cuenta_id=$5 AND s.vence>clock_timestamp() RETURNING v.id`,
      [v.id, v.despacho_id, v.cuenta_id, sesion, s.actor],
    );
    if (borrado.rowCount === 1) return 204;
  }
  const vigente = await c.query(
    "SELECT huella FROM sesiones WHERE huella=$1 AND cuenta_id=$2 AND vence>clock_timestamp()",
    [sesion, s.actor],
  );
  if (!vigente.rowCount) return 401;
  if (!permitido) return 404;
  // Con la sesión vigente y el vínculo autorizado aún bloqueado,
  // un borrado sin fila implica que la BD no realizó la operación.
  throw fallo();
}

export async function revocarVinculoSso(
  vinculoId: string,
): Promise<204 | 401 | 404> {
  try {
    const sesion = await sesionActual();
    if (!sesion) return 401;
    const id = identificador.safeParse(vinculoId);
    return await transaccion((c) =>
      revocar(c, sesion, id.success ? id.data : null),
    );
  } catch {
    throw fallo();
  }
}
