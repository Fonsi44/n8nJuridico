import { z } from "zod";
import { transaccion } from "../../../../../lib/bd/conexion";
import { restablecerSegundoFactor } from "../../../../../lib/cuenta/recuperacion";
import { cuentaActual } from "../../../../../lib/cuenta/sesion";
import { cuerpo, fallo, json, mismoOrigen } from "../../../../../lib/http";

const solicitud = z.strictObject({ miembroId: z.uuid() });

export async function POST(peticion: Request) {
  try {
    const cuenta = await cuentaActual();
    if (!cuenta) return fallo("Inicie sesión para gestionar su despacho.", 401);
    if (!mismoOrigen(peticion))
      return fallo("Abra Mi despacho y vuelva a intentarlo desde allí.", 403);
    const datos = await cuerpo(peticion, solicitud);
    if (!datos) return fallo("Revise los datos del despacho y vuelva a intentarlo.");
    const { estado, message } = await transaccion((cliente) =>
      restablecerSegundoFactor(cliente, cuenta.id, datos.miembroId),
    );
    return json({ message }, estado);
  } catch {
    return fallo("No se pudo actualizar el despacho. Inténtelo de nuevo más tarde.", 503);
  }
}
