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
  {
    proveedor: "google",
    servicio: "docs",
    nombre: "Google Docs",
    alcance: "https://www.googleapis.com/auth/drive.file",
    bandera: "google_docs",
    uso: "escrito",
    detalle:
      "Crear una copia editable del escrito revisado. El permiso permite ver y modificar archivos abiertos o creados con Cotejo en Drive.",
  },
  {
    proveedor: "microsoft",
    servicio: "word",
    nombre: "Word en OneDrive",
    alcance: "https://graph.microsoft.com/Files.ReadWrite.AppFolder",
    bandera: "onedrive_word",
    uso: "escrito",
    detalle:
      "Crear un archivo Word en la carpeta de la aplicación en OneDrive. El permiso se limita a leer y modificar los archivos de esa carpeta.",
  },
  {
    proveedor: "google",
    servicio: "people",
    nombre: "Contactos de Google",
    alcance: "https://www.googleapis.com/auth/contacts.readonly",
    bandera: "google_contacts",
    uso: "cliente",
    detalle:
      "Buscar por correo y revisar una ficha antes de incorporarla. El permiso permite leer todos sus contactos.",
  },
  {
    proveedor: "microsoft",
    servicio: "contactos",
    nombre: "Contactos de Outlook",
    alcance: "https://graph.microsoft.com/Contacts.Read",
    bandera: "outlook_contacts",
    uso: "cliente",
    detalle:
      "Buscar en la carpeta de contactos predeterminada. El permiso permite leer todos sus contactos.",
  },
  {
    proveedor: "google",
    servicio: "tasks",
    nombre: "Google Tasks",
    alcance: "https://www.googleapis.com/auth/tasks",
    bandera: "google_tasks",
    uso: "tarea",
    detalle:
      "Crear y actualizar tareas en su lista predeterminada. El permiso permite leer y modificar todas sus tareas y listas de Google.",
  },
  {
    proveedor: "microsoft",
    servicio: "todo",
    nombre: "Microsoft To Do",
    alcance: "https://graph.microsoft.com/Tasks.ReadWrite",
    bandera: "microsoft_todo",
    uso: "tarea",
    detalle:
      "Crear y actualizar tareas en su lista predeterminada. El permiso permite leer y modificar sus tareas y listas de Microsoft.",
  },
  {
    proveedor: "google",
    servicio: "meet",
    nombre: "Google Meet",
    alcance: "https://www.googleapis.com/auth/calendar.events.owned",
    bandera: "google_meet",
    uso: "reunion",
    detalle:
      "Crear una cita privada con enlace de Meet en su calendario principal, sin invitados. El permiso permite modificar eventos en los calendarios de los que sea propietario.",
  },
  {
    proveedor: "microsoft",
    servicio: "teams",
    nombre: "Microsoft Teams",
    alcance: "https://graph.microsoft.com/Calendars.ReadWrite",
    bandera: "microsoft_teams",
    uso: "reunion",
    detalle:
      "Crear una cita privada con enlace de Teams en su calendario predeterminado, sin invitados. Requiere un calendario compatible y permite leer y modificar sus calendarios.",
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
