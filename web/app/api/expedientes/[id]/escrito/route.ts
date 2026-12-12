import { motorDisponible } from "@/config/motor";
import { cuerpo, fallo, json } from "@/lib/http";
import { conCuenta } from "@/lib/expedientes/api";
import { identificador } from "@/lib/expedientes/contrato";
import { integracionActiva } from "@/lib/integraciones/activas";
import { editorDe } from "@/lib/salidas/escrito";
import { peticionEscrito } from "@/lib/salidas/contrato";
import { errorDeSalida } from "@/lib/salidas/error-http";
import { operarEscrito } from "@/lib/salidas/operar";

type Ruta = { params: Promise<{ id: string }> };
export function POST(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id).data;
    const orden = await cuerpo(req, peticionEscrito, 4096);
    if (!id || !orden)
      return fallo("Revise la versión del escrito, el nombre de la copia y el destino.");
    const s = editorDe(orden.servicio);
    if (!s || !integracionActiva(s.bandera)) return fallo("No disponible.", 404);
    const motor = motorDisponible();
    if (!motor?.salidas) return fallo("La puerta de salida del motor está pendiente de conexión.", 503);
    try {
      return json(await operarEscrito(cuenta, id, motor, orden));
    } catch (e) {
      return errorDeSalida(e);
    }
  });
}
