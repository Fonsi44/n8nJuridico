import { cuerpo, fallo, privado } from "@/lib/http";
import { conCuenta } from "@/lib/expedientes/api";
import { identificador } from "@/lib/expedientes/contrato";
import { solicitudRecordatorio } from "@/lib/agenda/contrato";
import { fechaVigente, recordatorio } from "@/lib/agenda/recordatorio";
type Ruta = { params: Promise<{ id: string }> };
export function POST(peticion: Request, { params }: Ruta) {
  return conCuenta(peticion, async (cuenta) => {
    const expediente = identificador.safeParse((await params).id).data;
    const datos = await cuerpo(peticion, solicitudRecordatorio, 4096);
    if (!expediente || !datos) return fallo("Revise el título y la fecha del recordatorio.");
    const actual = await fechaVigente(cuenta, expediente, datos);
    if (!actual.horario && actual.fecha === "9999-12-31")
      return fallo("No se puede representar el día posterior a esta fecha.");
    return new Response(recordatorio(actual), {
      headers: {
        ...privado,
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="recordatorio.ics"',
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  });
}
