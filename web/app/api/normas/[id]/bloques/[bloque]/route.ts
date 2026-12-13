import { z } from "zod";
import { identificador, bloqueId } from "../../../../../../lib/chat/contrato";
import { leerBloque } from "../../../../../../lib/boe/normas";
import { fallo, json } from "../../../../../../lib/http";

const ruta = z.object({ id: identificador, bloque: bloqueId });
export async function GET(
  _peticion: Request,
  { params }: { params: Promise<{ id: string; bloque: string }> },
) {
  const validado = ruta.safeParse(await params);
  if (!validado.success) return fallo("La referencia del artículo es incorrecta.");
  try {
    const bloque = await leerBloque(validado.data.id, validado.data.bloque);
    return bloque ? json(bloque) : fallo("No se encontró el artículo en la copia.", 404);
  } catch {
    return fallo("No se pudo consultar la copia. Vuelva a intentarlo.", 503);
  }
}
