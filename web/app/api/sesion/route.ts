import { acceder } from "../../../lib/cuenta/acceso";
import { cerrarSesion } from "../../../lib/cuenta/sesion";
import { fallo, json, mismoOrigen } from "../../../lib/http";

export async function POST(peticion: Request) {
  return acceder(peticion, "inicio");
}

export async function DELETE(peticion: Request) {
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  try {
    await cerrarSesion();
    return json({ message: "Sesión cerrada." });
  } catch {
    return fallo("No se pudo cerrar la sesión. Inténtelo de nuevo.", 503);
  }
}
