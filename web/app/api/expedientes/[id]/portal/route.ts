import {
  accionPortal,
  ConflictoPortal,
  leerPortal,
  operarPortal,
} from "../../../../../lib/despacho/portal";
import { conCuenta } from "../../../../../lib/expedientes/api";
import { identificador } from "../../../../../lib/expedientes/contrato";
import { cuerpo, fallo, json } from "../../../../../lib/http";

type Ruta = { params: Promise<{ id: string }> };
const invalida = () => fallo("Revise los datos de la preparación.");

export function GET(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return invalida();
    return json(await leerPortal({ cuenta, expediente: id.data }));
  });
}

export function POST(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    const entrada = await cuerpo(req, accionPortal);
    if (!id.success || !entrada) return invalida();
    try {
      return json(await operarPortal({ cuenta, expediente: id.data }, entrada));
    } catch (e) {
      if (e instanceof ConflictoPortal)
        return fallo("Revise la preparación y su vencimiento.", 409);
      throw e;
    }
  });
}
