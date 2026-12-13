import { conCuenta } from "../../../lib/expedientes/api";
import { nuevaCarpeta } from "../../../lib/expedientes/contrato";
import { crearExpediente } from "../../../lib/expedientes/escritura";
import { carpetas } from "../../../lib/expedientes/permisos";
import { cuerpo, fallo, json } from "../../../lib/http";

export function GET(peticion: Request) {
  return conCuenta(peticion, async (cuenta) => json(await carpetas(cuenta)));
}
export function POST(peticion: Request) {
  return conCuenta(peticion, async (cuenta) => {
    const datos = await cuerpo(peticion, nuevaCarpeta);
    if (!datos)
      return fallo(
        "Indique un nombre de hasta 120 caracteres y una consulta válida si desea guardarla.",
      );
    return json(await crearExpediente(cuenta, datos), 201);
  });
}
