import { conCorreo, encabezados, verificarEntrada, type RutaCorreo } from "@/lib/correo/api";
import { limiteCorreo } from "@/lib/correo/mime";
import { repositorioDocumentos } from "@/lib/documentos";
import { json, fallo, leerAcotado } from "@/lib/http";

export function GET(req: Request, ruta: RutaCorreo) {
  return conCorreo(req, ruta, async (a) => json(await repositorioDocumentos().listarCorreos(a)));
}
export function POST(req: Request, ruta: RutaCorreo) {
  return conCorreo(req, ruta, async (a) => {
    const p = encabezados(req.headers);
    if (!p) return fallo("Elija un archivo .eml y confirme que tiene permiso para usarlo.");
    await verificarEntrada(a, p);
    const bytes = await leerAcotado(req, limiteCorreo());
    if (!bytes) return fallo("El correo supera el tamaño admitido.", 413);
    const { ficha, nuevo } = await repositorioDocumentos().guardarCorreo(a, p, bytes);
    return json(ficha, nuevo ? 201 : 200);
  });
}
