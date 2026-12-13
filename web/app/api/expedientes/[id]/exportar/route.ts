import { z } from "zod";
import { conCuenta } from "@/lib/expedientes/api";
import { identificador } from "@/lib/expedientes/contrato";
import { cuerpo, fallo, privado } from "@/lib/http";
import { CitaAusente, escrito } from "@/lib/redaccion/escrito";
import { ErrorDeImpresion } from "@/lib/redaccion/impresion";
import { exportar } from "@/lib/redaccion/exportar";

type Ruta = { params: Promise<{ id: string }> };
const tipos = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
};
const opciones = z.strictObject({ formato: z.enum(["pdf", "docx"]), escrito });
export function POST(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return fallo("Revise el identificador de expediente.");
    const datos = await cuerpo(req, opciones, 320 * 1024);
    if (!datos) return fallo("Revise el formato, los caracteres, la longitud y las citas del escrito.");
    try {
      const bytes = await exportar(cuenta, id.data, datos.escrito, datos.formato);
      return new Response(new Uint8Array(bytes), {
        headers: {
          ...privado,
          "Content-Type": tipos[datos.formato],
          "Content-Length": String(bytes.length),
          "Content-Disposition": 'attachment; filename="escrito.' + datos.formato + '"',
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    } catch (e) {
      if (e instanceof CitaAusente) return fallo(e.message);
      if (e instanceof ErrorDeImpresion) return fallo(e.message, e.estado);
      throw e;
    }
  });
}
