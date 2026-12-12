import { z } from "zod";
import { copia, dia } from "./copia";
import { bloqueId, identificador } from "../chat/contrato";
import { entradaIndice, ficha, contenido, simplificar, termino } from "./articulo";

const fila = z
  .object({ id: identificador, titulo: z.string(), sello: z.string() })
  .transform((r) => ficha.parse({ ...r, sello: dia(r.sello) }));

const campos =
  "SELECT doc_id AS id, metadata->>'titulo' AS titulo, copy_updated_at AS sello FROM source_docs WHERE source='boe'";
export async function buscar(consulta: string, pagina = 1) {
  const trozos = simplificar(termino.parse(consulta)).split(" ");
  const inicio = (z.number().int().min(1).max(1000).parse(pagina) - 1) * 20;
  // Solo títulos en source_docs. strpos trata los comodines de LIKE como caracteres ordinarios.
  const sql =
    campos +
    `
    AND NOT EXISTS (
      SELECT 1 FROM unnest($1::text[]) AS palabra
      WHERE strpos(translate(lower(metadata->>'titulo'), 'áéíóúüñ', 'aeiouun'),palabra)=0
    ) AND metadata->>'titulo' IS NOT NULL
    ORDER BY length(metadata->>'titulo'),doc_id
    LIMIT 21 OFFSET $2`;
  const { rows } = await copia().query(sql, [trozos, inicio]);
  return fila.array().parse(rows);
}

export async function indiceDe(id: string) {
  const parametros = [identificador.parse(id)];
  const doc = await copia().query(campos + " AND doc_id=$1", parametros);
  if (!doc.rows.length) return;
  const datos = fila.parse(doc.rows[0]);
  const { rows } = await copia().query(
    "SELECT block_id AS id, titulo FROM source_blocks WHERE source='boe' AND doc_id=$1 ORDER BY copy_position,block_id",
    parametros,
  );
  return { ...datos, indice: entradaIndice.array().parse(rows) };
}

export async function leerBloque(id: string, bloque: string) {
  const { rows } = await copia().query(
    "SELECT block_id AS id,titulo,versions AS versiones FROM source_blocks WHERE source='boe' AND doc_id=$1 AND block_id=$2",
    [identificador.parse(id), bloqueId.parse(bloque)],
  );
  if (!rows.length) return;
  const datos = contenido.parse(rows[0]);
  datos.versiones.sort(
    (a, b) =>
      a.fechaVigencia.localeCompare(b.fechaVigencia) ||
      a.fechaPublicacion.localeCompare(b.fechaPublicacion),
  );
  return datos;
}
