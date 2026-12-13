import { z } from "zod";

export const tituloDocumento = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[^\p{Cc}\p{Cf}]+$/u);
export const formato = z.enum(["pdf", "docx", "png", "jpeg"]);
export const datosSubida = z.strictObject({
  titulo: tituloDocumento.nullable(),
  compartidoEsperado: z.boolean(),
  accesoEsperado: z.uuid().optional(),
  usoAutorizado: z.literal(true),
});
export const fichaDocumento = z.strictObject({
  id: z.uuid(),
  titulo: tituloDocumento.nullable(),
  formato,
  tamano: z.int().positive(),
  paginas: z.int().positive().max(2000).nullable(),
  creado: z.iso.datetime(),
});
export type Documento = z.infer<typeof fichaDocumento>;
export type Formato = z.infer<typeof formato>;
export type DatosSubida = z.infer<typeof datosSubida>;

export const mime: Record<Formato, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  png: "image/png",
  jpeg: "image/jpeg",
};
export const nombreVisible = (d: Documento) => d.titulo ?? "Documento " + d.id.slice(0, 8);
export const rutaDocumentos = (id: string) =>
  "/api/expedientes/" + encodeURIComponent(id) + "/documentos";
export const rutaDescarga = (id: string, d: string) => rutaDocumentos(id) + "/" + encodeURIComponent(d);
export function peso(n: number) {
  return n < 1024 * 1024
    ? Math.ceil(n / 1024) + " kB"
    : (n / (1024 * 1024)).toLocaleString("es-ES", { maximumFractionDigits: 1 }) + " MB";
}
