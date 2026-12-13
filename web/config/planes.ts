import { z } from "zod";

export interface Plan {
  nombre: string;
  condiciones: string;
  importe: string;
}
// El propietario incorporará la oferta aprobada antes de habilitar los precios.
export const planes: readonly Plan[] = [];
export function preciosVisibles() {
  return z.literal("1").safeParse(process.env.WEB_PRECIOS).success && planes.length > 0;
}
