import { z } from "zod";
import { bloqueId, identificador, version, type Version } from "../chat/contrato";

export const termino = z.string().trim().min(2).max(170);
export const numeroArticulo = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^\d{1,5}(?: (?:bis|ter|qu[aá]ter|quinquies|sexies|septies|octies|nonies|decies))?$/u);
export const entradaIndice = z.object({ id: bloqueId, titulo: z.string() });
export const ficha = z.object({ id: identificador, titulo: z.string(), sello: z.iso.date() });
export const contenido = entradaIndice.extend({ versiones: z.array(version) });
export type Entrada = z.infer<typeof entradaIndice>;
export type Ficha = z.infer<typeof ficha>;
export type Contenido = z.infer<typeof contenido>;

export function simplificar(texto: string) {
  return texto.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ");
}

export function elegirArticulo(indice: Entrada[], numero: string) {
  const n = numeroArticulo.safeParse(numero);
  if (!n.success) return;
  const buscado = "articulo " + simplificar(n.data);
  const coincidencias = indice.filter((b) => simplificar(b.titulo).split(/[.:]/)[0].trim() === buscado);
  if (coincidencias.length === 1) return coincidencias[0];
}

export function indiceVersion(versiones: Version[], base: Version) {
  return versiones.findIndex(
    (v) =>
      v.fechaVigencia === base.fechaVigencia &&
      v.fechaPublicacion === base.fechaPublicacion &&
      v.idNorma === base.idNorma &&
      v.text === base.text,
  );
}

export function rutaNorma(id: string, bloque?: string) {
  const ruta = "/normas/" + encodeURIComponent(id);
  return bloque ? ruta + "?bloque=" + encodeURIComponent(bloque) : ruta;
}
