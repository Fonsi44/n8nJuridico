import { z } from "zod";
import { repositorioDocumentos } from "@/lib/documentos";
import { mime } from "@/lib/documentos/contrato";
import { conCuenta } from "@/lib/expedientes/api";
import { fallo, privado } from "@/lib/http";

type Ruta = { params: Promise<{ id: string; documento: string }> };
const parametros = z.object({ id: z.uuid(), documento: z.uuid() });
export function GET(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const ruta = parametros.safeParse(await params);
    if (!ruta.success) return fallo("Revise el documento.");
    const { id: expediente, documento } = ruta.data;
    const { ficha, bytes } = await repositorioDocumentos().abrir({ cuenta, expediente }, documento);
    return new Response(new Uint8Array(bytes), {
      headers: {
        ...privado,
        "Content-Type": mime[ficha.formato],
        "Content-Length": String(bytes.length),
        "Content-Disposition": 'attachment; filename="' + ficha.id + "." + ficha.formato + '"',
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  });
}
