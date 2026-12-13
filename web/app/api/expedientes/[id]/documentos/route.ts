import { z } from "zod";
import { repositorioDocumentos } from "@/lib/documentos";
import { limiteMB } from "@/lib/documentos/formatos";
import { datosSubida } from "@/lib/documentos/contrato";
import { DocumentoInvalido } from "@/lib/documentos/repositorio";
import { conCuenta } from "@/lib/expedientes/api";
import { fallo, json, leerAcotado } from "@/lib/http";

type Ruta = { params: Promise<{ id: string }> };
export function GET(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const expediente = z.uuid().safeParse((await params).id).data;
    if (!expediente) return fallo("Revise el expediente.");
    return json(await repositorioDocumentos().listar({ cuenta, expediente }));
  });
}

function datos(cabeceras: Headers) {
  if (cabeceras.get("Content-Type") !== "application/octet-stream") return;
  const compartido = cabeceras.get("X-Compartido-Esperado");
  if (compartido !== "0" && compartido !== "1") return;
  const titulo = cabeceras.get("X-Documento-Titulo");
  try {
    return datosSubida.safeParse({
      titulo: titulo ? decodeURIComponent(titulo) : null,
      compartidoEsperado: compartido === "1",
      accesoEsperado: cabeceras.get("X-Version-Acceso") ?? undefined,
      usoAutorizado: cabeceras.get("X-Uso-Autorizado") === "1",
    }).data;
  } catch {
    return;
  }
}
export function POST(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const expediente = z.uuid().safeParse((await params).id).data;
    const entrada = datos(peticion.headers);
    if (!entrada || !expediente)
      return fallo("Revise el título y confirme el uso autorizado del documento.");
    const max = limiteMB();
    if (!max || !process.env.WEB_ALMACEN_DIR)
      return fallo("El almacén local no está configurado. No se ha guardado el documento.", 503);
    const bytes = await leerAcotado(peticion, max * 1024 * 1024);
    if (!bytes) return fallo("El documento supera el límite de " + max + " MB.", 413);
    try {
      const { ficha, nuevo } = await repositorioDocumentos().guardar(
        { cuenta, expediente },
        entrada,
        bytes,
      );
      return json(ficha, nuevo ? 201 : 200);
    } catch (e) {
      if (e instanceof DocumentoInvalido) return fallo(e.message, e.estado);
      throw e;
    }
  });
}
