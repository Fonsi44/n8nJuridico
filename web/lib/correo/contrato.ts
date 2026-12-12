import { z } from "zod";
import { datosSubida, tituloDocumento, fichaDocumento } from "../documentos/contrato";
export const permisoCorreo = datosSubida.required().extend({ sinTerceros: z.literal(true) });
export type PermisoCorreo = z.infer<typeof permisoCorreo>;
export const servicioCorreo = z.enum(["gmail", "outlook"]);
export type ServicioCorreo = z.infer<typeof servicioCorreo>;
export const identificadorMensaje = z
  .string()
  .max(512)
  .trim()
  .transform((v) => (v.startsWith("<") ? v : "<" + v + ">"))
  .pipe(
    z
      .string()
      .max(512)
      .regex(/^<[A-Za-z0-9._+%~=-]+@[A-Za-z0-9.-]+>$/),
  );
export const seleccionMensaje = permisoCorreo.extend({
  servicio: servicioCorreo,
  mensaje: identificadorMensaje,
});
export const procedenciaCorreo = z.strictObject({
  versionPermiso: z.uuid(),
  mensaje: identificadorMensaje,
  servicio: servicioCorreo,
  idExterno: z
    .string()
    .min(1)
    .max(1024)
    .regex(/^[A-Za-z0-9_=+\/-]+$/),
});
export type ProcedenciaCorreo = z.infer<typeof procedenciaCorreo>;
export const fichaCorreo = z.strictObject({
  id: z.uuid(),
  titulo: tituloDocumento.nullable(),
  adjuntos: z.int().min(0).max(10),
  creado: z.iso.datetime(),
  tamano: z.int().positive(),
  origenes: z.array(z.enum(["local", "gmail", "outlook"])).min(1),
});
export type FichaCorreo = z.infer<typeof fichaCorreo>;
export const contenidoCorreo = z.strictObject({
  remitente: z.string().min(1).max(512),
  asunto: z.string().max(512),
  fecha: z.iso.datetime({ offset: true }).nullable(),
  texto: z.string().max(200_000),
  adjuntos: z.array(fichaDocumento).max(10),
});
export type ContenidoCorreo = z.infer<typeof contenidoCorreo>;
export const tituloCorreo = (m: FichaCorreo) => m.titulo ?? "Correo " + m.id.slice(0, 8);
export const nombresCorreo = { local: "Archivo .eml", gmail: "Gmail", outlook: "Outlook" };
export const rutaCorreos = (id: string) => "/api/expedientes/" + id + "/correos";
