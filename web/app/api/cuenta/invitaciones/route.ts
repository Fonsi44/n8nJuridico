import { z } from "zod";
import { aceptarInvitacion } from "../../../../lib/cuenta/despacho";
import { cuentaActual } from "../../../../lib/cuenta/sesion";
import { cuerpo, fallo, json, mismoOrigen } from "../../../../lib/http";

const invitacion = z.strictObject({ codigo: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });

export async function POST(peticion: Request) {
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  try {
    const cuenta = await cuentaActual();
    if (!cuenta) return fallo("Inicie sesión para aceptar la invitación.", 401);
    const datos = await cuerpo(peticion, invitacion);
    if (!datos) return fallo("Revise el código de invitación.");
    if (!(await aceptarInvitacion(cuenta.id, datos.codigo))) {
      return fallo("La invitación no es válida o ha caducado.");
    }
    return json({ message: "Se ha incorporado al despacho." });
  } catch {
    return fallo("No se pudo aceptar la invitación. Inténtelo más tarde.", 503);
  }
}
