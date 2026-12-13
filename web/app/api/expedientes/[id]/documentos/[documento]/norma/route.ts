import { z } from "zod";
import { conCuenta } from "@/lib/expedientes/api";
import { repositorioDocumentos } from "@/lib/documentos";
import { referenciaLegal } from "@/lib/documentos/citas";
import { resolverCita } from "@/lib/boe/resolver";
import { cuerpo, fallo, json } from "@/lib/http";

type Ruta = { params: Promise<{ id: string; documento: string }> };
const parametros = z.object({ id: z.uuid(), documento: z.uuid() });
export function POST(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const ruta = parametros.safeParse(await params);
    const cita = await cuerpo(peticion, referenciaLegal, 512);
    if (!ruta.success || !cita)
      return fallo("Seleccione la referencia de una norma con el número y el año.");
    const { id: expediente, documento } = ruta.data;
    const ficha = await repositorioDocumentos().ficha({ cuenta, expediente }, documento);
    if (ficha.formato !== "pdf") return fallo("Elija un PDF.");
    return json(await resolverCita(cita));
  });
}
