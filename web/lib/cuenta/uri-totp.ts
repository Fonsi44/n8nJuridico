// NUEVO-PORQUE: validar y construir la URI sin React ni la criptografía de Node del servidor.
import { z } from "zod";

const emisor = "Cotejo";
const cuenta = z.string().max(254).pipe(z.email());

export function esSemillaTotp(valor: unknown): valor is string {
  return typeof valor === "string" && /^[A-Z2-7]{32}$/.test(valor);
}

function componente(valor: string) {
  return encodeURIComponent(valor).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );
}

export function uriTotp(correo: string, semilla: string): string | null {
  if (!esSemillaTotp(semilla) || !cuenta.safeParse(correo).success) return null;
  const marca = componente(emisor);
  return `otpauth://totp/${marca}:${componente(correo)}?secret=${semilla}&issuer=${marca}&algorithm=SHA1&digits=6&period=30`;
}
