import { z } from "zod";
import { identificador } from "../chat/contrato";
import { coincidencias, referenciaLegal, type ReferenciaLegal } from "../documentos/citas";
import { elegirArticulo, rutaNorma, simplificar } from "./articulo";
import { copia } from "./copia";
import { indiceDe } from "./normas";

const cabecera = z.object({ id: identificador, titulo: z.string() });
type Titulo = z.infer<typeof cabecera>;
async function resolver(t: Titulo, articulo?: string) {
  const indice = articulo ? await indiceDe(t.id) : undefined;
  const bloque = indice && articulo ? elegirArticulo(indice.indice, articulo) : undefined;
  return {
    ...t,
    ruta: rutaNorma(t.id, bloque?.id) + (bloque ? "#articulo" : ""),
    articuloLocalizado: !!bloque,
  };
}
export async function resolverCita(entrada: ReferenciaLegal) {
  const { clase, numero, articulo } = referenciaLegal.parse(entrada);
  const titulo = clase + " " + numero;
  // Un prefijo completo de título impide confundir una ley con otra que la modifica.
  const { rows } = await copia().query(
    "SELECT doc_id AS id,metadata->>'titulo' AS titulo FROM source_docs WHERE source='boe' AND metadata->>'titulo' ILIKE $1 ORDER BY doc_id LIMIT 21",
    [titulo + "%"],
  );
  const cabeceras = cabecera
    .array()
    .parse(rows)
    .filter(
      (t) =>
        simplificar(t.titulo)
          .split(/[,.:;]/, 1)[0]
          .trim() === simplificar(titulo),
    );
  const resultados = await Promise.all(cabeceras.map((t) => resolver(t, articulo)));
  return coincidencias.parse(resultados);
}
