import {
  accionHoras,
  ConflictoHoras,
  DuracionExcesiva,
  leerHoras,
  operarHoras,
} from "../../../../../lib/despacho/horas";
import { ImporteExcesivo } from "../../../../../lib/despacho/minuta";
import { conCuenta } from "../../../../../lib/expedientes/api";
import { identificador } from "../../../../../lib/expedientes/contrato";
import { cuerpo, fallo, json, privado } from "../../../../../lib/http";

type Ruta = { params: Promise<{ id: string }> };
const invalida = () => fallo("Revise el expediente y los datos del parte.");

export function GET(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return invalida();
    return json(await leerHoras({ cuenta, expediente: id.data }));
  });
}

export function POST(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    const entrada = await cuerpo(req, accionHoras);
    if (!id.success || !entrada) return invalida();
    try {
      const resultado = await operarHoras({ cuenta, expediente: id.data }, entrada);
      if (!("csv" in resultado)) return json(resultado);
      return new Response(resultado.csv, {
        headers: {
          ...privado,
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="minuta.csv"',
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (e) {
      if (e instanceof ConflictoHoras)
        return fallo("Revise el estado de los partes y vuelva a intentarlo.", 409);
      if (e instanceof ImporteExcesivo || e instanceof DuracionExcesiva) return invalida();
      throw e;
    }
  });
}
