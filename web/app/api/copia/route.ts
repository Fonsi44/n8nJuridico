import { actualizacion } from "../../../lib/boe/copia";
import { fallo, json } from "../../../lib/http";

export async function GET() {
  try {
    return json({ fecha: await actualizacion() });
  } catch {
    return fallo("No se pudo leer la fecha de la copia.", 503);
  }
}
