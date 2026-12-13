import { invalida, prepararAlta, solicitudMfa } from "../../../../lib/cuenta/mfa";
import { confirmarSegundoFactor } from "../../../../lib/cuenta/sesion";
import { cuerpo, fallo, mismoOrigen } from "../../../../lib/http";

export async function POST(peticion: Request) {
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  const datos = await cuerpo(peticion, solicitudMfa);
  if (!datos) return invalida();
  try {
    if (datos.accion === "preparar") return await prepararAlta();
    return await confirmarSegundoFactor(datos);
  } catch {
    return fallo("No se pudo completar el acceso.", 503);
  }
}
