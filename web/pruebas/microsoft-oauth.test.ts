import { randomBytes } from "node:crypto";
import { expect, test, vi } from "vitest";
import { configuracionAuth } from "../lib/cuenta/auth";
import { aleatorio, prepararEsquema } from "./aislamiento";
import {
  leerTokenMicrosoft,
  peticionIntercambioMicrosoft,
  peticionRenovacionMicrosoft,
  urlAutorizacionMicrosoft,
} from "../lib/integraciones/microsoft";

const FILES = "https://graph.microsoft.com/Files.Read";

test("la URL de autorización pide solo los alcances indicados más offline_access, con PKCE", () => {
  const url = new URL(
    urlAutorizacionMicrosoft({
      clientId: "id",
      redirectUri: "http://localhost:3100/api/integraciones/microsoft/onedrive/retorno",
      estado: "e1",
      desafio: "d1",
      alcances: [FILES],
      correo: "ana@ejemplo.test",
    }),
  );
  expect(url.origin + url.pathname).toBe(
    "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
  );
  const p = url.searchParams;
  expect(p.get("scope")?.split(" ").sort()).toEqual([FILES, "offline_access"].sort());
  expect(p.get("response_type")).toBe("code");
  expect(p.get("code_challenge")).toBe("d1");
  expect(p.get("code_challenge_method")).toBe("S256");
  expect(p.get("state")).toBe("e1");
  expect(p.get("login_hint")).toBe("ana@ejemplo.test");
  expect(p.get("response_mode")).toBe("query");
});

test("no se pueden pedir alcances que no sean URL de Graph o de SharePoint de solo lectura conocida", () => {
  expect(() =>
    urlAutorizacionMicrosoft({
      clientId: "i",
      redirectUri: "r",
      estado: "e",
      desafio: "d",
      alcances: ["Mail.ReadWrite.All"],
    }),
  ).toThrow();
});

test("el intercambio y la renovación llevan el secreto en el cuerpo y los alcances pedidos", () => {
  const i = peticionIntercambioMicrosoft({
    codigo: "c",
    verificador: "v",
    clientId: "id",
    secreto: "sec",
    redirectUri: "http://localhost/r",
    alcances: [FILES],
  });
  expect(i.url).toBe("https://login.microsoftonline.com/common/oauth2/v2.0/token");
  expect(i.url).not.toContain("sec");
  const ci = Object.fromEntries(new URLSearchParams(i.cuerpo));
  expect(ci).toMatchObject({
    grant_type: "authorization_code",
    code: "c",
    code_verifier: "v",
    client_secret: "sec",
  });
  const r = peticionRenovacionMicrosoft({
    renovacion: "r",
    clientId: "id",
    secreto: "sec",
    alcances: [FILES],
  });
  const cr = Object.fromEntries(new URLSearchParams(r.cuerpo));
  expect(cr).toMatchObject({
    grant_type: "refresh_token",
    refresh_token: "r",
    client_id: "id",
    client_secret: "sec",
  });
  expect(cr.scope).toContain(FILES);
});

const base = { token_type: "Bearer", expires_in: 3599 };

test("una respuesta con los alcances pedidos se convierte en acceso, renovación y caducidad", () => {
  const t = leerTokenMicrosoft(
    { ...base, access_token: "a", refresh_token: "r", scope: "openid profile email " + FILES },
    [FILES],
    new Date("2026-12-12T12:00:00Z"),
  );
  expect(t).toEqual({
    acceso: "a",
    renovacion: "r",
    vence: new Date("2026-12-12T12:59:59Z"),
    alcances: ["openid", "profile", "email", FILES],
  });
});

test("una respuesta con permisos ajenos o sin los pedidos se rechaza", () => {
  expect(
    leerTokenMicrosoft(
      { ...base, access_token: "a", scope: FILES + " https://graph.microsoft.com/Mail.ReadWrite" },
      [FILES],
      new Date(0),
    ),
  ).toBeNull();
  expect(
    leerTokenMicrosoft({ ...base, access_token: "a", scope: "openid" }, [FILES], new Date(0)),
  ).toBeNull();
});

test("una respuesta malformada se rechaza", () => {
  expect(leerTokenMicrosoft({ error: "invalid_grant" }, [FILES], new Date(0))).toBeNull();
  expect(leerTokenMicrosoft(null, [FILES], new Date(0))).toBeNull();
  expect(
    leerTokenMicrosoft(
      { ...base, access_token: "a", expires_in: 0, scope: FILES },
      [FILES],
      new Date(0),
    ),
  ).toBeNull();
});

test("la cuenta personal usa la autoridad consumers y acepta el alcance OneDrive.ReadOnly del selector", () => {
  const url = new URL(
    urlAutorizacionMicrosoft({
      clientId: "id",
      redirectUri: "r",
      estado: "e",
      desafio: "d",
      alcances: ["OneDrive.ReadOnly", FILES],
      autoridad: "consumers",
    }),
  );
  expect(url.pathname).toBe("/consumers/oauth2/v2.0/authorize");
  expect(url.searchParams.get("scope")?.split(" ")).toContain("OneDrive.ReadOnly");
  const i = peticionIntercambioMicrosoft({
    codigo: "c",
    verificador: "v",
    clientId: "id",
    secreto: "s",
    redirectUri: "r",
    alcances: [FILES],
    autoridad: "consumers",
  });
  expect(i.url).toBe("https://login.microsoftonline.com/consumers/oauth2/v2.0/token");
  const r = peticionRenovacionMicrosoft({
    renovacion: "r",
    clientId: "i",
    secreto: "s",
    alcances: ["OneDrive.ReadOnly"],
    autoridad: "consumers",
  });
  expect(r.url).toBe("https://login.microsoftonline.com/consumers/oauth2/v2.0/token");
  expect(new URLSearchParams(r.cuerpo).get("scope")).toBe("OneDrive.ReadOnly offline_access");
});

test("una autoridad desconocida se rechaza", () => {
  expect(() =>
    urlAutorizacionMicrosoft({
      clientId: "i",
      redirectUri: "r",
      estado: "e",
      desafio: "d",
      alcances: [FILES],
      autoridad: "otro" as never,
    }),
  ).toThrow();
});

test("la respuesta con OneDrive.ReadOnly y Files.Read sin prefijo se acepta", () => {
  const t = leerTokenMicrosoft(
    { ...base, access_token: "a", scope: "OneDrive.ReadOnly Files.Read openid" },
    ["OneDrive.ReadOnly", FILES],
    new Date(0),
  );
  expect(t?.alcances).toEqual(["OneDrive.ReadOnly", FILES, "openid"]);
});

test("el permiso delegado a una integración excluye los permisos concedidos a las demás", () => {
  expect(
    leerTokenMicrosoft({ ...base, access_token: "a", scope: "Files.Read Mail.Read" }, [FILES]),
  ).toBeNull();
  expect(leerTokenMicrosoft({ ...base, access_token: "a", scope: "Files.Read" }, [])).toBeNull();
});
const publicar = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: publicar }) }));

test("Microsoft pide solo identidad, sin foto ni sesión antes de MFA", async () => {
  const limpiar = await prepararEsquema(aleatorio());
  try {
    vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
    vi.stubEnv("AUTH_MICROSOFT_ENTRA_ID_ID", "cliente");
    expect(configuracionAuth().providers).toEqual([]);
    vi.stubEnv("AUTH_MICROSOFT_ENTRA_ID_SECRET", "prueba");
    vi.stubEnv("AUTH_MICROSOFT_ENTRA_ID_ID", "");
    expect(configuracionAuth().providers).toEqual([]);
    vi.stubEnv("AUTH_MICROSOFT_ENTRA_ID_ID", "cliente");
    vi.stubEnv("AUTH_MICROSOFT_ENTRA_ID_ISSUER", "https://local.test");
    const config = configuracionAuth();
    const provider = "microsoft-entra-id";
    expect(config.providers).toMatchObject([
      {
        id: provider,
        options: {
          clientId: "cliente",
          clientSecret: "prueba",
          issuer: "https://local.test",
          authorization: { params: { scope: "openid email profile" } },
        },
      },
    ]);
    const profile = {
      sub: "externa",
      email: "externa@ejemplo.test",
      tid: "organizacion",
      xms_edov: true,
    };
    const { options } = config.providers[0] as unknown as {
      options: { profile: (p: typeof profile) => unknown };
    };
    expect(options.profile(profile)).toEqual({
      id: profile.sub,
      email: profile.email,
      name: null,
      image: null,
    });
    const callback = config.callbacks!.signIn!;
    const account = { type: "oidc" as const, provider, providerAccountId: profile.sub };
    expect(await callback({ user: {}, account, profile: { ...profile, xms_edov: false } })).toBe(
      "/mesa?acceso=denegado",
    );
    expect(publicar).not.toHaveBeenCalled();
    expect(await callback({ user: {}, account, profile })).toBe("/cuenta/mfa");
    expect(publicar.mock.calls.map(([nombre]) => nombre)).toEqual(["__Host-cotejo-mfa"]);
  } finally {
    vi.unstubAllEnvs();
    await limpiar();
  }
});
