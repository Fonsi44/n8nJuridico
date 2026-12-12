import { identificador } from "../../../../lib/chat/contrato";
import { actualizacion } from "../../../../lib/boe/copia";
import { fallo, json } from "../../../../lib/http";

export async function GET(_peticion: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = identificador.safeParse((await params).id);
  if (!id.success) return fallo("Identificador de norma incorrecto.");
  try {
    return json({ fecha: await actualizacion(id.data) });
  } catch {
    return fallo("No se pudo leer la fecha de la copia.", 503);
  }
}
