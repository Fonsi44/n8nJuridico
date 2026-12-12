import { Pool } from "pg";
import { z } from "zod";
import { identificador } from "../chat/contrato";

let conexion: Pool | undefined;
export function copia() {
  conexion ??= new Pool({
    connectionString: z.url().parse(process.env.WEB_BOE_DATABASE_URL),
    max: 2,
    options: "-c default_transaction_read_only=on",
    connectionTimeoutMillis: 4000,
    statement_timeout: 5000,
    allowExitOnIdle: true,
  });
  return conexion;
}
export async function cerrarCopia() {
  await conexion?.end();
  conexion = undefined;
}
export function dia(sello: unknown) {
  const cadena = z.string().parse(sello).slice(0, 8);
  return z.iso.date().parse([cadena.slice(0, 4), cadena.slice(4, 6), cadena.slice(6)].join("-"));
}
export async function actualizacion(id?: string) {
  const { rows } = id
    ? await copia().query<{ sello: string }>(
        "SELECT copy_updated_at AS sello FROM source_docs WHERE source='boe' AND doc_id=$1",
        [identificador.parse(id)],
      )
    : await copia().query<{ sello: string }>(
        "SELECT max(copy_updated_at) AS sello FROM source_docs WHERE source='boe'",
      );
  return rows[0]?.sello ? dia(rows[0].sello) : null;
}

export async function actualizaciones(ids: string[]) {
  const normas = identificador.array().parse([...new Set(ids)]);
  if (!normas.length) return new Map<string, string>();
  const { rows } = await copia().query<{ id: string; sello: string }>(
    "SELECT doc_id AS id,copy_updated_at AS sello FROM source_docs WHERE source='boe' AND doc_id=ANY($1::text[])",
    [normas],
  );
  return new Map(rows.filter((r) => r.sello).map((r) => [r.id, dia(r.sello)]));
}
