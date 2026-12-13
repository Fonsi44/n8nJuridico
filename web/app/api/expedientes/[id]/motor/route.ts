import { motorDisponible } from "@/config/motor";
import { solicitudMotor } from "@/contratos/motor";
import { operar, RevisionDistinta } from "@/lib/motor/acceso";
import { identificador } from "@/lib/expedientes/contrato";
import { conCuenta } from "@/lib/expedientes/api";
import { cuerpo, fallo, json } from "@/lib/http";

type Ruta = { params: Promise<{ id: string }> };
async function gestionar(req: Request, { params }: Ruta) {
  const proveedor = motorDisponible();
  const { id } = await params;
  if (!proveedor || !identificador.safeParse(id).success)
    return fallo("El análisis del expediente no está disponible.", 404);
  return conCuenta(req, async (cuenta) => {
    const orden =
      req.method === "PATCH" ? await cuerpo(req, solicitudMotor, 4 * 1024 * 1024) : undefined;
    if (req.method === "PATCH" && (!orden || orden.expediente_id !== id))
      return fallo("Revise los datos de la decisión.");
    try {
      return json(await operar(cuenta, id, proveedor.servicio, orden));
    } catch (e) {
      if (e instanceof RevisionDistinta)
        return fallo("Ha cambiado la revisión. Actualice el expediente antes de decidir.", 409);
      throw e;
    }
  });
}
export const GET = gestionar;
export const PATCH = gestionar;
