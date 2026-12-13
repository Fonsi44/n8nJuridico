import { conCuenta } from "@/lib/expedientes/api";
import { identificador } from "@/lib/expedientes/contrato";
import { cuerpo, fallo, json } from "@/lib/http";
import { integracionActiva } from "@/lib/integraciones/activas";
import { servicioAgenda } from "@/lib/salidas/agenda";
import { consultaReunion } from "@/lib/salidas/vinculo";
import { leerReunion } from "@/lib/salidas/reuniones";
import { motorDisponible } from "@/config/motor";

type Ruta = { params: Promise<{ id: string }> };
// Lectura privada del recibo local. La dirección nunca forma parte de la URL solicitada.
export function POST(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id).data;
    const orden = await cuerpo(req, consultaReunion, 2048);
    if (!id || !orden) return fallo("Revise la cita y el proveedor.");
    const s = servicioAgenda(orden.servicio);
    if (!s || !integracionActiva(s.bandera)) return fallo("No disponible.", 404);
    if (!motorDisponible()?.salidas)
      return fallo("La puerta de salida del motor está pendiente de conexión.", 503);
    return json(await leerReunion(cuenta, id, orden));
  });
}
