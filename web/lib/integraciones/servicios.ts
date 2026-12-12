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
];
export function servicioDe(proveedor: string, servicio: string) {
  return servicios.find((s) => s.proveedor === proveedor && s.servicio === servicio);
}
export const esSalida = (s: Servicio) => !["documento", "correo", "cliente"].includes(s.uso);
export const disponible = (s: Servicio) => !esSalida(s) && integracionActiva(s.bandera);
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
