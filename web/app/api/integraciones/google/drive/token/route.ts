import { cuentaActual } from "../../../../../../lib/cuenta/sesion";
import { fallo, json, mismoOrigen } from "../../../../../../lib/http";
import { integracionActiva } from "../../../../../../lib/integraciones/activas";
import { accesoVigente } from "../../../../../../lib/integraciones/google-servidor";

// El Picker corre en el navegador y necesita un acceso de corta vida limitado a drive.file.
export async function POST(peticion: Request) {
  if (!integracionActiva("google_drive")) return fallo("No disponible.", 404);
  if (!mismoOrigen(peticion)) return fallo("Abra la mesa y vuelva a intentarlo desde allí.", 403);
  const cuenta = await cuentaActual();
  if (!cuenta) return fallo("Inicie sesión.", 401);
  const vigente = await accesoVigente(cuenta.id).catch(() => null);
  if (!vigente) return fallo("Conecte Google Drive de nuevo.", 409);
  return json({
    accessToken: vigente.acceso,
    expiraEn: Math.floor((vigente.vence.getTime() - Date.now()) / 1000),
    clavePicker: process.env.WEB_GOOGLE_PICKER_KEY ?? null,
    appId: (process.env.AUTH_GOOGLE_ID ?? "").split("-")[0] || null,
  });
}
