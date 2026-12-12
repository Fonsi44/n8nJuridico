import { z } from "zod";

const GRAPH = "https://graph.microsoft.com/";
// Solo lo que el encargo contempla, con el menor permiso que sirve a cada integración.
// OneDrive.ReadOnly es el alcance con el que el selector de cuentas personales pide su token; no lleva prefijo de Graph.
const DE_SELECTOR = "OneDrive.ReadOnly";
export const ALCANCES_MICROSOFT = [
  ...[
    "Files.Read",
    "Files.ReadWrite.AppFolder",
    "Calendars.ReadWrite",
    "Mail.Read",
    "Contacts.Read",
    "Tasks.ReadWrite",
  ].map((a) => GRAPH + a),
  DE_SELECTOR,
];
export type Autoridad = "common" | "consumers";
const AUTORIDADES: readonly string[] = ["common", "consumers"];
const DEL_INICIO = new Set(["openid", "profile", "email", "offline_access"]);
const base = (autoridad: Autoridad = "common") => {
  if (!AUTORIDADES.includes(autoridad)) throw Error("Autoridad de Microsoft no permitida.");
  return "https://login.microsoftonline.com/" + autoridad + "/oauth2/v2.0/";
};

function comprobarAlcances(alcances: string[]) {
  if (alcances.length === 0 || alcances.some((a) => !ALCANCES_MICROSOFT.includes(a))) {
    throw Error("Alcance de Microsoft no permitido.");
  }
  return [...alcances, "offline_access"].join(" ");
}

export function urlAutorizacionMicrosoft(p: {
  clientId: string;
  redirectUri: string;
  estado: string;
  desafio: string;
  alcances: string[];
  correo?: string;
  autoridad?: Autoridad;
}) {
  const url = new URL(base(p.autoridad) + "authorize");
  const q = url.searchParams;
  q.set("client_id", p.clientId);
  q.set("redirect_uri", p.redirectUri);
  q.set("response_type", "code");
  q.set("response_mode", "query");
  q.set("scope", comprobarAlcances(p.alcances));
  q.set("code_challenge", p.desafio);
  q.set("code_challenge_method", "S256");
  q.set("state", p.estado);
  if (p.correo) q.set("login_hint", p.correo);
  return url.toString();
}

export function peticionIntercambioMicrosoft(p: {
  codigo: string;
  identificar?: boolean;
  verificador: string;
  clientId: string;
  secreto: string;
  redirectUri: string;
  alcances: string[];
  autoridad?: Autoridad;
}) {
  return {
    url: base(p.autoridad) + "token",
    cuerpo: new URLSearchParams({
      grant_type: "authorization_code",
      code: p.codigo,
      code_verifier: p.verificador,
      client_id: p.clientId,
      client_secret: p.secreto,
      redirect_uri: p.redirectUri,
      scope: (p.identificar ? "openid " : "") + comprobarAlcances(p.alcances),
    }).toString(),
  };
}

export function peticionRenovacionMicrosoft(p: {
  renovacion: string;
  clientId: string;
  secreto: string;
  alcances: string[];
  autoridad?: Autoridad;
}) {
  return {
    url: base(p.autoridad) + "token",
    cuerpo: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: p.renovacion,
      client_id: p.clientId,
      client_secret: p.secreto,
      scope: comprobarAlcances(p.alcances),
    }).toString(),
  };
}

const respuesta = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1).optional(),
  expires_in: z.number().int().positive().max(86400),
  scope: z.string().min(1),
});

// Microsoft puede devolver los alcances con o sin prefijo de Graph.
const completo = (a: string) =>
  DEL_INICIO.has(a) || a === DE_SELECTOR || a.includes("/") ? a : GRAPH + a;

export function leerTokenMicrosoft(cruda: unknown, pedidos: string[], ahora = new Date()) {
  const r = respuesta.safeParse(cruda);
  if (!r.success) return null;
  const alcances = r.data.scope.split(" ").map(completo);
  if (alcances.some((a) => !DEL_INICIO.has(a) && !ALCANCES_MICROSOFT.includes(a))) return null;
  if (
    !pedidos.length ||
    !pedidos.every((a) => alcances.includes(a)) ||
    alcances.some((a) => !DEL_INICIO.has(a) && !pedidos.includes(a))
  )
    return null;
  return {
    acceso: r.data.access_token,
    renovacion: r.data.refresh_token ?? null,
    vence: new Date(ahora.getTime() + r.data.expires_in * 1000),
    alcances,
  };
}
