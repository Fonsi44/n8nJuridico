import { z } from "zod";
import { conCuenta } from "@/lib/expedientes/api";
import { identificador } from "@/lib/expedientes/contrato";
import { cuerpo, fallo, json } from "@/lib/http";
import { leerBorrador, guardarBorrador, borrarBorrador } from "@/lib/redaccion/borradores";
import { peticionBorrador, CitaAusente } from "@/lib/redaccion/escrito";

type Ruta = { params: Promise<{ id: string }> };
const descarte = z.strictObject({ version: z.uuid() });
const conflicto = () =>
  fallo("El borrador ha cambiado en otra pestaña. Conserve sus cambios antes de volver a abrirlo.", 409);

async function gestionar(req: Request, { params }: Ruta) {
  return conCuenta(req, async (cuenta) => {
    const id = identificador.safeParse((await params).id);
    if (!id.success) return fallo("Revise el identificador de expediente.");
    if (["GET", "HEAD"].includes(req.method)) return json(await leerBorrador(cuenta, id.data));
    if (req.method === "DELETE") {
      const datos = await cuerpo(req, descarte);
      if (!datos) return fallo("Indique la versión que desea eliminar.");
      return (await borrarBorrador(cuenta, id.data, datos.version))
        ? json({ borrado: true })
        : conflicto();
    }
    const datos = await cuerpo(req, peticionBorrador, 320 * 1024);
    if (!datos) return fallo("Revise la longitud, los caracteres y las citas del escrito.");
    try {
      const respuesta = await guardarBorrador(cuenta, id.data, datos);
      if (!respuesta) return conflicto();
      return json(respuesta);
    } catch (e) {
      if (e instanceof CitaAusente) return fallo(e.message);
      throw e;
    }
  });
}
export const GET = gestionar;
export const PUT = gestionar;
export const DELETE = gestionar;
