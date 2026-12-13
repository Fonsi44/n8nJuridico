import { z } from "zod";
import { idMicrosoft, localMicrosoft, rutaMicrosoft } from "./retorno";

const ficha = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  signinUrl: z.url(),
  callbackUrl: z.url(),
});
export const identificadores = z.enum(["google", idMicrosoft]);
export type Identificador = z.infer<typeof identificadores>;
export const catalogo = z.partialRecord(identificadores, ficha);

// El registro de Entra solo admite localhost. La interfaz ofrece abrir allí
// una mesa nueva antes de iniciar la identificación.
export function catalogoRegistrado(datos: unknown) {
  const lista = catalogo.safeParse(datos).data;
  if (!lista) return null;
  const ms = lista[idMicrosoft];
  if (ms) {
    ms.signinUrl = localMicrosoft + "/api/auth/signin/" + idMicrosoft;
    ms.callbackUrl = localMicrosoft + rutaMicrosoft;
  }
  return lista;
}
