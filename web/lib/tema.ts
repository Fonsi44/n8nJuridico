import { z } from "zod";

export const temas = z.enum(["sistema", "claro", "oscuro"]);
export type Tema = z.infer<typeof temas>;
export function leerTema(valor: unknown): Tema {
  return temas.catch("sistema").parse(valor);
}
