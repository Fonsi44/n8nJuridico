import { cambiarDespacho, cambioDespacho } from "../../../lib/cuenta/despacho";
import { cuentaActual } from "../../../lib/cuenta/sesion";
import { cuerpo, fallo, json, mismoOrigen } from "../../../lib/http";

export async function PATCH(peticion: Request) {
  if (!mismoOrigen(peticion)) return fallo("Abra Mi despacho y vuelva a intentarlo desde allí.", 403);
  try {
    const cuenta = await cuentaActual();
    if (!cuenta) return fallo("Inicie sesión para gestionar su despacho.", 401);
    const cambio = await cuerpo(peticion, cambioDespacho);
    if (!cambio) return fallo("Revise los datos del despacho y vuelva a intentarlo.");
    const { estado, mensaje } = await cambiarDespacho(cuenta.id, cambio);
    return estado === 200 ? json({ message: mensaje }) : fallo(mensaje, estado);
  } catch {
    return fallo("No se pudo actualizar el despacho. Inténtelo de nuevo más tarde.", 503);
  }
}
