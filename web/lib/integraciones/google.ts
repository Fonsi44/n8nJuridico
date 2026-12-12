import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const ALCANCE_DRIVE = "https://www.googleapis.com/auth/drive.file";
// Lo que el inicio de sesión ya concedió y Google repite con include_granted_scopes.
const DEL_INICIO = new Set([
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
]);

export const desafioPkce = (verificador: string) =>
  createHash("sha256").update(verificador).digest("base64url");

export function urlAutorizacion(p: {
  clientId: string;
  redirectUri: string;
  estado: string;
  desafio: string;
  correo?: string;
  alcance?: string;
}) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  const q = url.searchParams;
  q.set("client_id", p.clientId);
  q.set("redirect_uri", p.redirectUri);
  q.set("response_type", "code");
  q.set("scope", p.alcance ?? ALCANCE_DRIVE);
  q.set("access_type", "offline");
  q.set("include_granted_scopes", "false");
  q.set("prompt", "consent");
  q.set("code_challenge", p.desafio);
  q.set("code_challenge_method", "S256");
  q.set("state", p.estado);
  if (p.correo) q.set("login_hint", p.correo);
  return url.toString();
}

export function peticionIntercambio(p: {
  codigo: string;
  verificador: string;
  clientId: string;
  secreto: string;
  redirectUri: string;
}) {
  return {
    url: "https://oauth2.googleapis.com/token",
    cuerpo: new URLSearchParams({
      grant_type: "authorization_code",
      code: p.codigo,
      code_verifier: p.verificador,
      client_id: p.clientId,
      client_secret: p.secreto,
      redirect_uri: p.redirectUri,
    }).toString(),
  };
}

const respuestaToken = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1).optional(),
  expires_in: z.number().int().positive().max(86400),
  scope: z.string().min(1),
});

export function leerRespuestaToken(cruda: unknown, ahora = new Date(), alcance = ALCANCE_DRIVE) {
  const r = respuestaToken.safeParse(cruda);
  if (!r.success) return null;
  const alcances = r.data.scope.split(" ");
  if (!alcances.includes(alcance)) return null;
  if (alcances.some((a) => a !== alcance && !DEL_INICIO.has(a))) return null;
  return {
    acceso: r.data.access_token,
    renovacion: r.data.refresh_token ?? null,
    vence: new Date(ahora.getTime() + r.data.expires_in * 1000),
    alcances,
  };
}

export function peticionRenovacion(p: { renovacion: string; clientId: string; secreto: string }) {
  return {
    url: "https://oauth2.googleapis.com/token",
    cuerpo: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: p.renovacion,
      client_id: p.clientId,
      client_secret: p.secreto,
    }).toString(),
  };
}

export const peticionRevocacion = (token: string) => ({
  url: "https://oauth2.googleapis.com/revoke",
  cuerpo: new URLSearchParams({ token }).toString(),
});

// La cookie de sesión de Cotejo es Strict y no llega desde Google: la cuenta que inició la conexión viaja
// firmada en una cookie propia (Lax, corta) junto al estado y el verificador PKCE.
export type Conexion = { cuenta: string; estado: string; verificador: string };
const firma = (partes: string[], clave: string) =>
  createHmac("sha256", clave).update(partes.join(".")).digest("base64url");

export function firmarConexion(c: Conexion, clave: string) {
  if (!clave) throw Error("Falta la clave de firma.");
  const partes = [c.cuenta, c.estado, c.verificador];
  return [...partes, firma(partes, clave)].join(".");
}

export function abrirConexion(valor: string, clave: string): Conexion | null {
  if (!clave) return null;
  const partes = valor.split(".");
  if (partes.length !== 4 || partes.some((p) => p === "")) return null;
  const esperada = Buffer.from(firma(partes.slice(0, 3), clave));
  const dada = Buffer.from(partes[3]);
  if (esperada.length !== dada.length || !timingSafeEqual(esperada, dada)) return null;
  return { cuenta: partes[0], estado: partes[1], verificador: partes[2] };
}
