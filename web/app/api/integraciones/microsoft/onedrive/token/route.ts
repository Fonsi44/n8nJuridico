import { cuentaActual } from "../../../../../../lib/cuenta/sesion";
import { fallo, json, mismoOrigen } from "../../../../../../lib/http";
import { integracionActiva } from "../../../../../../lib/integraciones/activas";
import {
  ALCANCE_SELECTOR,
  tokenParaAlcance,
} from "../../../../../../lib/integraciones/microsoft-servidor";

// El selector corre en una ventana del navegador y pide un token propio, de corta vida y solo de lectura.
export async function POST(peticion: Request) {
  if (!integracionActiva("onedrive")) return fallo("No disponible.", 404);
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  const cuenta = await cuentaActual();
  if (!cuenta) return fallo("Inicie sesión.", 401);
  const token = await tokenParaAlcance(cuenta.id, ALCANCE_SELECTOR).catch(() => null);
  if (!token) return fallo("Conecte OneDrive de nuevo.", 409);
  return json({
    accessToken: token.acceso,
    expiraEn: Math.floor((token.vence.getTime() - Date.now()) / 1000),
  });
}
