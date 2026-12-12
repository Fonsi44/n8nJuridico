import type { PoolClient } from "pg";
import type { Asunto, Procedencia } from "../documentos/repositorio";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { CambioDeAcceso, comprobarAlcance } from "../expedientes/escritura";
import { DocumentoInvalido } from "../documentos/repositorio";
import { disponible, esSalida, servicios } from "./servicios";

// El identificador de la versión se conserva solo en el servidor. Un permiso
// nuevo, incluso de la misma cuenta, no valida una descarga anterior.
export async function comprobarPermisoEntrada(
  c: PoolClient,
  cuenta: string,
  servicio: string,
  version: string,
  venceGraph?: Date,
) {
  const s = servicios.find((s) => s.servicio === servicio && !esSalida(s));
  const error = () =>
    new DocumentoInvalido(
      "Cambió el permiso de lectura. Revise Conexiones y vuelva a elegir el elemento.",
      409,
    );
  if (!s || !disponible(s)) throw error();
  const r = await c.query(
    `SELECT 1 FROM conexiones
   WHERE cuenta_id=$1 AND proveedor=$2 AND servicio=$3 AND version=$4 AND sujeto IS NOT NULL
   AND $5=ANY(alcances) AND (CASE WHEN servicio='onedrive' THEN $6::timestamptz ELSE vence END)>clock_timestamp() FOR SHARE`,
    [cuenta, s.proveedor, servicio, version, s.alcance, venceGraph ?? null],
  );
  if (!r.rowCount) throw error();
}

export type Lectura = {
  asunto: Asunto;
  permiso: { compartidoEsperado: boolean; accesoEsperado: string };
};

// Entre la lectura de la referencia y la del original se pueden retirar
// tanto el acceso al expediente como el permiso del proveedor.
export function revalidarLectura(
  { asunto, permiso }: Lectura,
  servicio: string,
  version: string,
  venceGraph?: Date,
) {
  return conExpediente(asunto.cuenta, asunto.expediente, async (c, ficha) => {
    comprobarAlcance(ficha, permiso);
    await comprobarPermisoEntrada(c, asunto.cuenta.id, servicio, version, venceGraph);
  });
}
export function errorLectura(e: unknown) {
  if (e instanceof DocumentoInvalido || e instanceof RecursoAusente || e instanceof CambioDeAcceso)
    throw e;
  return null;
}

export type DescargaDocumento =
  { ok: true; bytes: Buffer; origen: Procedencia } | { ok: false; motivo: string; estado: number };
