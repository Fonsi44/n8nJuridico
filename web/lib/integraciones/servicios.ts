import { motorDisponible } from "../../config/motor";
import { createHash } from "node:crypto";
import { integracionActiva } from "./activas";
import type { Permiso, Proveedor } from "./boveda";
import { desafioPkce, urlAutorizacion, ALCANCE_DRIVE } from "./google";
import { urlAutorizacionMicrosoft } from "./microsoft";

export type Servicio = Permiso & {
  nombre: string;
  alcance: string;
  bandera: string;
  detalle: string;
  uso: "documento" | "agenda" | "correo" | "cliente" | "escrito" | "tarea" | "reunion";
};
export const selector = "OneDrive.ReadOnly";
export const archivosGraph = "https://graph.microsoft.com/Files.Read";
export const servicios: readonly Servicio[] = [
  {
    proveedor: "google",
    servicio: "drive",
    nombre: "Google Drive",
    alcance: ALCANCE_DRIVE,
    bandera: "google_drive",
    detalle:
      "Seleccione un documento en Google Picker para copiarlo al expediente. El permiso cubre los archivos que abra o cree con Cotejo.",
    uso: "documento",
  },
  {
    proveedor: "microsoft",
    servicio: "onedrive",
    nombre: "OneDrive personal",
    alcance: selector,
    bandera: "onedrive",
    detalle:
      "El selector copia un archivo. Microsoft pide permiso de lectura de todos los archivos de su cuenta personal.",
    uso: "documento",
  },
  {
    proveedor: "google",
    servicio: "calendar",
    nombre: "Google Calendar",
    alcance: "https://www.googleapis.com/auth/calendar.events.owned",
    bandera: "google_calendar",
    detalle:
      "Crear y actualizar recordatorios en su calendario principal. El permiso permite modificar eventos de los calendarios de los que sea propietario.",
    uso: "agenda",
  },
  {
    proveedor: "microsoft",
    servicio: "calendario",
    nombre: "Calendario de Outlook",
    alcance: "https://graph.microsoft.com/Calendars.ReadWrite",
    bandera: "outlook_calendar",
    detalle:
      "Crear y actualizar recordatorios en su calendario predeterminado. Microsoft pide permiso de lectura y escritura de sus calendarios.",
    uso: "agenda",
  },
  {
    proveedor: "google",
    servicio: "gmail",
    nombre: "Gmail",
    uso: "correo",
    bandera: "gmail",
    alcance: "https://www.googleapis.com/auth/gmail.readonly",
    detalle:
      "Importar un mensaje y sus adjuntos mediante su identificador. Google pide permiso de lectura de todo el buzón.",
  },
  {
    proveedor: "microsoft",
    servicio: "outlook",
    nombre: "Correo de Outlook",
    uso: "correo",
    bandera: "outlook",
    alcance: "https://graph.microsoft.com/Mail.Read",
    detalle:
      "Importar un mensaje y sus adjuntos mediante su identificador. Microsoft pide permiso de lectura de todo el buzón.",
  },
];
export function servicioDe(proveedor: string, servicio: string) {
  return servicios.find((s) => s.proveedor === proveedor && s.servicio === servicio);
}
export const esSalida = (s: Servicio) => !["documento", "correo", "cliente"].includes(s.uso);
export const disponible = (s: Servicio) =>
  integracionActiva(s.bandera) && (!esSalida(s) || !!motorDisponible()?.salidas);
export function origenPermitido(peticion: Request, proveedor: Proveedor) {
  const url = new URL(peticion.url);
  const host = peticion.headers.get("host") ?? url.host;
  if (url.protocol !== "http:") return null;
  if (host === "localhost:3100") return "http://localhost:3100";
  return host === "127.0.0.1:3100" && proveedor === "google" ? "http://127.0.0.1:3100" : null;
}
export const rutaMicrosoft = "/api/auth/callback/microsoft-entra-id";
export const retorno = (s: Servicio, origen: string) =>
  origen + (s.proveedor === "google" ? "/api/integraciones/google/drive/retorno" : rutaMicrosoft);
export const retoIdentidad = (verificador: string) =>
  createHash("sha256")
    .update("identidad:" + verificador)
    .digest("base64url");
export function configurarPermiso(
  s: Servicio,
  origen: string,
  clientId: string,
  estado: string,
  verificador: string,
) {
  const p = { clientId, redirectUri: retorno(s, origen), estado, desafio: desafioPkce(verificador) };
  const url = new URL(
    s.proveedor === "google"
      ? urlAutorizacion({ ...p, alcance: s.alcance })
      : urlAutorizacionMicrosoft({
          ...p,
          alcances: s.servicio === "onedrive" ? [selector, archivosGraph] : [s.alcance],
          autoridad: s.servicio === "onedrive" ? "consumers" : "common",
        }),
  );
  url.searchParams.set("scope", "openid " + url.searchParams.get("scope"));
  url.searchParams.set("nonce", retoIdentidad(verificador));
  return url.toString();
}
