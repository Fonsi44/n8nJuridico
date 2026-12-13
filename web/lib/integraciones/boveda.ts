import type { PoolClient } from "pg";
import { cifrar, descifrar } from "./cifrado";

export type Proveedor = "google" | "microsoft";
export type Permiso = { proveedor: Proveedor; servicio: string };
export type Credencial = { alcances: string[]; acceso: string; renovacion: string | null; vence: Date };
export type Conexion = Permiso & Credencial & { version: string; sujeto: string | null };
const contexto = (cuenta: string, p: Permiso, tipo: string) =>
  [cuenta, p.proveedor, p.servicio, tipo].join(":");
type Alta = Permiso &
  Omit<Credencial, "renovacion"> & { renovacion?: string | null; sujeto?: string | null };
function proteger(cuenta: string, datos: Alta, clave: Buffer) {
  return [
    cifrar(datos.acceso, clave, contexto(cuenta, datos, "acceso")),
    datos.renovacion ? cifrar(datos.renovacion, clave, contexto(cuenta, datos, "renovacion")) : null,
  ];
}

export async function guardarConexion(c: PoolClient, clave: Buffer, cuenta: string, datos: Alta) {
  // Un alta nueva jamás hereda el permiso de renovación de otra concesión.
  await c.query(
    `INSERT INTO conexiones(cuenta_id,proveedor,servicio,alcances,acceso_cifrado,renovacion_cifrada,vence,sujeto)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8)
 ON CONFLICT(cuenta_id,proveedor,servicio) DO UPDATE SET
 alcances=EXCLUDED.alcances, acceso_cifrado=EXCLUDED.acceso_cifrado, renovacion_cifrada=EXCLUDED.renovacion_cifrada,
 vence=EXCLUDED.vence,sujeto=EXCLUDED.sujeto,version=gen_random_uuid(),creada=now()`,
    [
      cuenta,
      datos.proveedor,
      datos.servicio,
      datos.alcances,
      ...proteger(cuenta, datos, clave),
      datos.vence,
      datos.sujeto ?? null,
    ],
  );
}

export async function renovarConexion(
  c: PoolClient,
  clave: Buffer,
  cuenta: string,
  anterior: Conexion,
  nueva: Credencial,
) {
  // Si se desconectó, caducó el vínculo o se concedió un nuevo permiso mientras
  // el proveedor respondía, este canje ya no tiene derecho a modificar la fila.
  const r = await c.query<{ version: string }>(
    `UPDATE conexiones SET alcances=$4,acceso_cifrado=$5,
 renovacion_cifrada=COALESCE($6,renovacion_cifrada),vence=$7, version=gen_random_uuid()
 WHERE cuenta_id=$1 AND proveedor=$2 AND servicio=$3 AND version=$8 AND sujeto IS NOT NULL RETURNING version`,
    [
      cuenta,
      anterior.proveedor,
      anterior.servicio,
      nueva.alcances,
      ...proteger(cuenta, { ...anterior, ...nueva }, clave),
      nueva.vence,
      anterior.version,
    ],
  );
  return r.rows[0]?.version ?? null;
}
type Fila = {
  alcances: string[];
  acceso_cifrado: Buffer;
  renovacion_cifrada: Buffer | null;
  vence: Date;
  sujeto: string | null;
  version: string;
};
function abrir(clave: Buffer, cuenta: string, p: Permiso, f?: Fila): Conexion | null {
  if (!f) return null;
  return {
    ...p,
    alcances: f.alcances,
    vence: f.vence,
    version: f.version,
    sujeto: f.sujeto,
    acceso: descifrar(f.acceso_cifrado, clave, contexto(cuenta, p, "acceso")),
    renovacion: f.renovacion_cifrada
      ? descifrar(f.renovacion_cifrada, clave, contexto(cuenta, p, "renovacion"))
      : null,
  };
}
const campos = "alcances,acceso_cifrado,renovacion_cifrada,vence,sujeto,version";
const filtro = " FROM conexiones WHERE cuenta_id=$1 AND proveedor=$2 AND servicio=$3";
export async function leerConexion(
  c: PoolClient,
  clave: Buffer,
  cuenta: string,
  proveedor: Proveedor,
  servicio: string,
) {
  const r = await c.query<Fila>("SELECT " + campos + filtro, [cuenta, proveedor, servicio]);
  return abrir(clave, cuenta, { proveedor, servicio }, r.rows[0]);
}
export async function desconectar(
  c: PoolClient,
  clave: Buffer,
  cuenta: string,
  proveedor: Proveedor,
  servicio: string,
) {
  const r = await c.query<Fila>("DELETE" + filtro + " RETURNING " + campos, [
    cuenta,
    proveedor,
    servicio,
  ]);
  return abrir(clave, cuenta, { proveedor, servicio }, r.rows[0]);
}
export async function estadoConexiones(c: PoolClient, cuenta: string) {
  const { rows } = await c.query<
    Permiso & {
      vinculada: boolean;
      vigente: boolean;
      renovable: boolean;
      retirada: boolean;
      vencida: boolean;
    }
  >(
    `SELECT proveedor,servicio,sujeto IS NOT NULL AS vinculada,vence>now() AS vigente, renovacion_cifrada IS NOT NULL AS renovable, false AS retirada,false AS vencida
    FROM conexiones WHERE cuenta_id=$1
    UNION ALL SELECT 'google', servicio,false,false,false,true,bool_and(vencida)
    FROM (SELECT servicio,vence<=now() AS vencida FROM revocaciones_google WHERE cuenta_id=$1
     UNION ALL SELECT servicio,true FROM retiradas_vencidas WHERE cuenta_id=$1) AS r GROUP BY servicio`,
    [cuenta],
  );
  return rows;
}
