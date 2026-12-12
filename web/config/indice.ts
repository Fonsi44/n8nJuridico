import { z } from "zod";
import type { Ficha } from "../lib/boe/articulo";

// El proveedor entregará hasta 21 coincidencias por página. No se conecta a source_blocks.
export type IndiceDelNucleo = (consulta: string, pagina: number) => Promise<Ficha[]>;
export function indiceDeTexto(proveedor?: IndiceDelNucleo) {
  return z.literal("1").safeParse(process.env.WEB_BUSQUEDA_TEXTO).success ? proveedor : undefined;
}
