import { conCuenta } from "../../../../lib/expedientes/api";
import { cambio, identificador } from "../../../../lib/expedientes/contrato";
import { modificarExpediente } from "../../../../lib/expedientes/escritura";
import { leerExpediente } from "../../../../lib/expedientes/lectura";
import { cuerpo, fallo, json } from "../../../../lib/http";

type Ruta = { params: Promise<{ id: string }> };
export function GET(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return fallo("El identificador del expediente no es válido.");
    return json(await leerExpediente(cuenta, id.data));
  });
}
export function PATCH(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    const datos = await cuerpo(peticion, cambio, 32 * 1024);
    if (!datos || !id.success) return fallo("Revise los campos del expediente y vuelva a guardar.");
    return json(await modificarExpediente(cuenta, id.data, datos));
  });
}
