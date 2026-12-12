import { z } from "zod";
import { repositorioDocumentos } from "@/lib/documentos";
import { cotejoOriginal, tipoOriginal } from "@/lib/documentos/cotejo";
import { DocumentoInvalido } from "@/lib/documentos/repositorio";
import { conCuenta } from "@/lib/expedientes/api";
import { fallo, json } from "@/lib/http";

const referencia = z.strictObject({ id: z.uuid(), tipo: tipoOriginal, original: z.uuid() });
type Ruta = { params: Promise<{ id: string; tipo: string; original: string }> };
export function GET(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const ruta = referencia.safeParse(await params).data;
    if (!ruta) return fallo("Revise la referencia al original.");
    const { id: expediente, tipo, original } = ruta;
    try {
      const datos = await repositorioDocumentos().cotejar({ cuenta, expediente }, tipo, original);
      return json(cotejoOriginal.parse(datos));
    } catch (e) {
      if (e instanceof DocumentoInvalido) return fallo(e.message, e.estado);
      throw e;
    }
  });
}
