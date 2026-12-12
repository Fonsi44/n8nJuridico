import { z } from "zod";
import { tituloDocumento } from "./contrato";

export const tipoOriginal = z.enum(["documento", "correo"]);
export type TipoOriginal = z.infer<typeof tipoOriginal>;

const registro = z.strictObject({
  id: z.uuid(),
  tamano: z
    .int()
    .positive()
    .max(64 * 1024 * 1024),
  creado: z.iso.datetime(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
});
const entrada = z.strictObject({ importado: z.iso.datetime() });
const adjunto = entrada.extend({
  servicio: z.literal("adjunto"),
  correo: tituloDocumento,
  orden: z.int().min(1).max(10),
});
export const cotejoOriginal = z.discriminatedUnion("tipo", [
  registro.extend({
    tipo: z.literal("documento"),
    adjuntos: z.null(),
    origenes: z.array(
      z.union([entrada.extend({ servicio: z.enum(["local", "drive", "onedrive"]) }), adjunto]),
    ),
  }),
  registro.extend({
    tipo: z.literal("correo"),
    adjuntos: z.int().min(0).max(10),
    origenes: z.array(entrada.extend({ servicio: z.enum(["local", "gmail", "outlook"]) })).min(1),
  }),
]);
export type CotejoOriginal = z.infer<typeof cotejoOriginal>;
