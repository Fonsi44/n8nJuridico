import { z } from "zod";
import { tituloDocumento, type Formato } from "../documentos/contrato";

const IDENTIFICADOR = /^[A-Za-z0-9_-]{20,80}$/;
const FORMATOS: Record<string, Formato> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/png": "png",
  "image/jpeg": "jpeg",
};
const ficha = z.object({
  id: z.string().regex(IDENTIFICADOR),
  name: z.string().optional(),
  mimeType: z.string(),
  size: z.string().regex(/^\d{1,12}$/).optional(),
});

export type FichaDrive =
  | { ok: true; formato: Formato; titulo: string; id: string }
  | { ok: false; motivo: string };

const rechazo = (motivo: string): FichaDrive => ({ ok: false, motivo });

export function validarFichaDrive(cruda: unknown, limiteBytes: number): FichaDrive {
  const f = ficha.safeParse(cruda);
  if (!f.success) return rechazo("Google Drive no devolvió una ficha válida del archivo.");
  const formato = FORMATOS[f.data.mimeType];
  if (!formato) return rechazo("Solo se importan archivos PDF o Word, PNG y JPEG. Descargue el documento de Google como PDF o Word.");
  if (!f.data.size || Number(f.data.size) > limiteBytes) return rechazo("El archivo supera el límite de tamaño o no declara su tamaño.");
  const titulo = tituloDocumento.safeParse(f.data.name?.slice(0, 120));
  return { ok: true, formato, titulo: titulo.success ? titulo.data : "Documento de Google Drive", id: f.data.id };
}

const BASE = "https://www.googleapis.com/drive/v3/files/";
export const urlFichaDrive = (id: string) => BASE + encodeURIComponent(id) + "?fields=id,name,mimeType,size";
export const urlDescargaDrive = (id: string) => BASE + encodeURIComponent(id) + "?alt=media";

// Lee el cuerpo de una respuesta sin pasar del límite: no se descarga un archivo mayor del permitido.
export async function leerRespuestaAcotada(respuesta: Response, limite: number) {
  const lector = respuesta.body?.getReader();
  if (!lector) return undefined;
  const partes: Uint8Array[] = [];
  let recibido = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) return Buffer.concat(partes, recibido);
      recibido += value.length;
      if (recibido > limite) {
        await lector.cancel();
        return undefined;
      }
      partes.push(value);
    }
  } finally {
    lector.releaseLock();
  }
}
