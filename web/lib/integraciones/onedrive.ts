import { z } from "zod";
import { tituloDocumento, type Formato } from "../documentos/contrato";

export const idOneDrive = z
  .string()
  .regex(/^[A-Za-z0-9!_.-]{1,90}$/)
  .refine((id) => id !== "." && id !== "..");
const FORMATOS: Record<string, Formato> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/png": "png",
  "image/jpeg": "jpeg",
};
const ficha = z.object({
  id: idOneDrive,
  name: z.string().optional(),
  size: z.number().int().positive().optional(),
  file: z.object({ mimeType: z.string() }).optional(),
  folder: z.unknown().optional(),
});

export type FichaOneDrive =
  | { ok: true; tamano: number; formato: Formato; titulo: string; id: string }
  | { ok: false; motivo: string };
const rechazo = (motivo: string): FichaOneDrive => ({ ok: false, motivo });

export function validarFichaOneDrive(cruda: unknown, limiteBytes: number): FichaOneDrive {
  const f = ficha.safeParse(cruda);
  if (!f.success) return rechazo("OneDrive no devolvió una ficha válida del archivo.");
  if (f.data.folder || !f.data.file) return rechazo("Elija un archivo, no una carpeta.");
  const formato = FORMATOS[f.data.file.mimeType];
  if (!Object.hasOwn(FORMATOS, f.data.file.mimeType) || !formato)
    return rechazo("Solo se importan archivos PDF o Word, PNG y JPEG.");
  if (f.data.size === undefined || f.data.size > limiteBytes) {
    return rechazo("El archivo supera el límite de tamaño o no declara su tamaño.");
  }
  const titulo = tituloDocumento.safeParse(f.data.name?.slice(0, 120));
  return {
    ok: true,
    formato,
    titulo: titulo.success ? titulo.data : "Documento de OneDrive",
    id: f.data.id,
    tamano: Number(f.data.size),
  };
}

const BASE = "https://graph.microsoft.com/v1.0/drives/";
const ruta = (disco: string, elemento: string) =>
  BASE +
  encodeURIComponent(idOneDrive.parse(disco)) +
  "/items/" +
  encodeURIComponent(idOneDrive.parse(elemento));
export const urlFichaOneDrive = (disco: string, elemento: string) =>
  ruta(disco, elemento) + "?$select=id,name,size,file,folder";
export const urlContenidoOneDrive = (disco: string, elemento: string) =>
  ruta(disco, elemento) + "/content";

const primero = z.object({
  id: idOneDrive,
  parentReference: z.object({ driveId: idOneDrive }),
});
const orden = z.object({ items: z.array(z.unknown()).length(1) });
// El selector devuelve más datos de los necesarios: solo se conservan el disco y el elemento del único archivo seleccionado.
export function leerElegidoOneDrive(cruda: unknown) {
  const o = orden.safeParse(cruda);
  const p = o.success ? primero.safeParse(o.data.items[0]) : null;
  return p?.success ? { driveId: p.data.parentReference.driveId, itemId: p.data.id } : null;
}

// Qué se contesta al selector por el canal de mensajes; null = no hay respuesta que dar.
export function respuestaAComando(comando: string | undefined, token: string | null, utilizable = true) {
  if (comando === "authenticate") {
    return token
      ? { result: "token", token }
      : { result: "error", error: { code: "unableToObtainToken", message: "No hay token." } };
  }
  if (comando === "pick")
    return utilizable
      ? { result: "success" }
      : {
          result: "error",
          error: { code: "unusableItem", message: "Elija un único archivo de su OneDrive." },
        };
  if (comando === "close") return null;
  return { result: "error", error: { code: "unsupportedCommand", message: String(comando) } };
}

// El enlace temporal de Graph no se registra ni se devuelve al navegador.
export function destinoDeDescarga(valor: string | null) {
  if (!valor || !URL.canParse(valor)) return null;
  const u = new URL(valor);
  if (u.protocol !== "https:" || u.port || u.username || u.password || u.hash) return null;
  if (
    ![".files.1drv.com", ".files.1drv.ms", ".files.live.com", ".storage.live.com"].some((fin) =>
      u.hostname.endsWith(fin),
    )
  )
    return null;
  return u;
}
