import { comprobarPermisoEntrada } from "../integraciones/entrada";
import { randomBytes } from "node:crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { fichaDocumento } from "./contrato";
import { DocumentoInvalido, type Procedencia, type Asunto } from "./repositorio";
import { identificar } from "./formatos";
import { huellaDe, recuperar } from "./almacen";
import { registrar } from "../expedientes/permisos";
export const campos = "id,titulo,formato,tamano,paginas,creado";
export const fichaBD = fichaDocumento.extend({ creado: z.date().transform((d) => d.toISOString()) });
async function cupo(c: PoolClient, expediente: string, paginas: number | null) {
  const { rows } = await c.query<{ n: number; total: number }>(
    "SELECT COUNT(*)::int AS n, COALESCE(SUM(paginas),0)::int AS total FROM documentos WHERE expediente_id=$1",
    [expediente],
  );
  if (rows[0].n >= 50 || rows[0].total + (paginas ?? 0) > 2000)
    throw new DocumentoInvalido(
      "El expediente admite hasta 50 documentos y 2.000 páginas contabilizadas.",
      413,
    );
}
export async function claveDe(c: PoolClient, expediente: string) {
  await c.query(
    "INSERT INTO claves_documentos (expediente_id,clave) VALUES ($1,$2) ON CONFLICT DO NOTHING",
    [expediente, randomBytes(32)],
  );
  const { rows } = await c.query<{ clave: Buffer }>(
    "SELECT clave FROM claves_documentos WHERE expediente_id=$1",
    [expediente],
  );
  return rows[0].clave;
}

export async function verificarCopia(
  expediente: string,
  id: string,
  huella: string,
  clave: Buffer,
  tamano: number,
) {
  try {
    return await recuperar({ expediente, id, huella }, clave, tamano);
  } catch {
    throw new DocumentoInvalido("No se pudo comprobar el original guardado. Revise el almacén.", 409);
  }
}

async function procedencia(c: PoolClient, id: string, origen?: Procedencia) {
  if (!origen) return;
  await c.query(
    "INSERT INTO origenes_documento(documento_id,proveedor,servicio,id_externo) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",
    [id, origen.proveedor, origen.servicio, origen.idExterno],
  );
}

export async function prepararArchivo(bytes: Buffer) {
  return { ...(await identificar(bytes)), bytes, huella: huellaDe(bytes) };
}
export type Archivo = Awaited<ReturnType<typeof prepararArchivo>>;
export async function registrarArchivo(
  c: PoolClient,
  { cuenta, expediente }: Asunto,
  titulo: string | null,
  { formato, paginas, huella, bytes }: Archivo,
  origen?: Procedencia,
) {
  if (origen)
    await comprobarPermisoEntrada(
      c,
      cuenta.id,
      origen.servicio,
      origen.versionPermiso,
      origen.servicio === "onedrive" ? origen.venceGraph : undefined,
    );
  const previo = await c.query(
    "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 AND sha256=$2",
    [expediente, huella],
  );
  if (previo.rows.length) {
    const ficha = fichaBD.parse(previo.rows[0]);
    await verificarCopia(expediente, ficha.id, huella, await claveDe(c, expediente), ficha.tamano);
    await procedencia(c, ficha.id, origen);
    return { ficha, nuevo: false };
  }
  await cupo(c, expediente, paginas);
  const { rows } = await c.query(
    "INSERT INTO documentos (expediente_id,autor_id,titulo,formato,tamano,sha256,paginas) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING " +
      campos,
    [expediente, cuenta.id, titulo, formato, bytes.length, huella, paginas],
  );
  const ficha = fichaBD.parse(rows[0]);
  await procedencia(c, ficha.id, origen);
  await registrar(c, expediente, cuenta.id, "Añadió el documento " + ficha.id.slice(0, 8) + ".");
  return { ficha, nuevo: true };
}
