import { z } from "zod";
import { numeroArticulo, simplificar } from "../boe/articulo";
import { identificador } from "../chat/contrato";

const clases = [
  "Ley Orgánica",
  "Ley",
  "Real Decreto Legislativo",
  "Real Decreto-ley",
  "Real Decreto",
  "Decreto Legislativo",
  "Decreto",
] as const;
export const referenciaLegal = z.strictObject({
  clase: z.enum(clases),
  numero: z.string().regex(/^[1-9]\d{0,4}\/[12]\d{3}$/),
  articulo: numeroArticulo.optional(),
});
export type ReferenciaLegal = z.infer<typeof referenciaLegal>;
export const coincidencias = z.array(
  z.strictObject({
    id: identificador,
    titulo: z.string().min(1),
    ruta: z.string().regex(/^\/normas\/BOE-[\w-]+(?:\?bloque=[\w%.-]+#articulo)?$/),
    articuloLocalizado: z.boolean(),
  }),
);
export type Coincidencia = z.infer<typeof coincidencias>[number];

const patron =
  /\b(?:(?:articulo|art\.?)\s*(\d{1,5}(?: (?:bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies))?)(?:\.\d+)*\s+(?:de(?:l| la)?\s+)?)?(ley organica|ley|real decreto legislativo|real decreto[- ]ley|real decreto|decreto legislativo|decreto)\s+([1-9]\d{0,4})\s*\/\s*([12]\d{3})\b/g;
export function detectarCitas(fragmento: string): ReferenciaLegal[] {
  const unicas = new Map<string, ReferenciaLegal>();
  const texto = simplificar(fragmento.slice(0, 100000)).replace(/[‐‑–]/g, "-");
  for (const [, articulo, nombre, n, anio] of texto.matchAll(patron)) {
    const clave = nombre.replace("decreto ley", "decreto-ley");
    const clase = clases.find((c) => simplificar(c) === clave);
    const numero = n + "/" + anio;
    const valida = referenciaLegal.safeParse({ clase, numero, ...(articulo ? { articulo } : {}) });
    if (valida.success) unicas.set(JSON.stringify(valida.data), valida.data);
    if (unicas.size === 20) break;
  }
  return [...unicas.values()];
}
export function nombreReferencia(c: ReferenciaLegal) {
  return (c.articulo ? "Artículo " + c.articulo + " · " : "") + c.clase + " " + c.numero;
}
