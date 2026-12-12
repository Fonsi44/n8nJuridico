import { z } from "zod";
import { transaccion } from "@/lib/bd/conexion";
import { repositorioDocumentos } from "@/lib/documentos";
import { limiteMB } from "@/lib/documentos/formatos";
import { DocumentoInvalido } from "@/lib/documentos/repositorio";
import { conCuenta } from "@/lib/expedientes/api";
import { cuerpo, fallo, json } from "@/lib/http";
import { integracionActiva } from "@/lib/integraciones/activas";
import { descargarDeDrive } from "@/lib/integraciones/drive-servidor";

type Ruta = { params: Promise<{ id: string }> };
const entrada = z.strictObject({
  archivo: z.string().min(20).max(80),
  titulo: z.string().trim().min(1).max(120).nullable(),
  compartidoEsperado: z.boolean(),
  accesoEsperado: z.uuid().optional(),
  usoAutorizado: z.literal(true),
});

export function POST(peticion: Request, { params }: Ruta) {
  if (!integracionActiva("google_drive")) return Promise.resolve(fallo("No disponible.", 404));
  return conCuenta(peticion, async (cuenta) => {
    const expediente = z.uuid().safeParse((await params).id).data;
    const datos = await cuerpo(peticion, entrada);
    const max = limiteMB();
    if (!expediente || !datos) return fallo("Revise el archivo elegido y confirme el uso autorizado.");
    if (!max || !process.env.WEB_ALMACEN_DIR) return fallo("El almacén local no está configurado.", 503);
    const descarga = await descargarDeDrive(cuenta.id, datos.archivo, max * 1024 * 1024);
    if (!descarga.ok) return fallo(descarga.motivo, descarga.estado);
    try {
      const { ficha: guardada, nuevo } = await repositorioDocumentos().guardar(
        { cuenta, expediente },
        {
          titulo: datos.titulo ?? descarga.titulo,
          compartidoEsperado: datos.compartidoEsperado,
          accesoEsperado: datos.accesoEsperado,
          usoAutorizado: true,
        },
        descarga.bytes,
      );
      await transaccion((c) =>
        c.query(
          `INSERT INTO origenes_documento (documento_id, proveedor, servicio, id_externo)
           VALUES ($1, 'google', 'drive', $2) ON CONFLICT (documento_id) DO NOTHING`,
          [guardada.id, descarga.id],
        ),
      );
      return json(guardada, nuevo ? 201 : 200);
    } catch (e) {
      if (e instanceof DocumentoInvalido) return fallo(e.message, e.estado);
      throw e;
    }
  });
}
