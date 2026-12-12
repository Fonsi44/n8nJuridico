import { z } from "zod";
import { conCorreo } from "@/lib/correo/api";
import { repositorioDocumentos } from "@/lib/documentos";
import { json, fallo } from "@/lib/http";
type Ruta = { params: Promise<{ id: string; correo: string }> };
export function GET(req: Request, ruta: Ruta) {
  return conCorreo(req, ruta, async (a) => {
    const correo = z.uuid().safeParse((await ruta.params).correo).data;
    if (!correo) return fallo("Revise la referencia al mensaje.");
    return json(await repositorioDocumentos().abrirCorreo(a, correo));
  });
}
