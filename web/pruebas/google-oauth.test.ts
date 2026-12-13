import { randomBytes } from "node:crypto";
import { expect, test, vi } from "vitest";
import { configuracionAuth } from "../lib/cuenta/auth";
import { aleatorio, prepararEsquema } from "./aislamiento";
import {
  abrirConexion,
  desafioPkce,
  firmarConexion,
  leerRespuestaToken,
  peticionIntercambio,
  peticionRenovacion,
  peticionRevocacion,
  urlAutorizacion,
} from "../lib/integraciones/google";
import { integracionActiva } from "../lib/integraciones/activas";

const DRIVE = "https://www.googleapis.com/auth/drive.file";

test("el desafío PKCE es el SHA-256 en base64url del verificador (vector del RFC 7636)", () => {
  expect(desafioPkce("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
    "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  );
});

test("la URL de autorización pide solo drive.file, acceso sin conexión y PKCE", () => {
  const url = new URL(
    urlAutorizacion({
      clientId: "id.apps.googleusercontent.com",
      redirectUri: "http://localhost:3100/api/integraciones/google/drive/retorno",
      estado: "estado-1",
      desafio: "desafio-1",
      correo: "ana@ejemplo.test",
    }),
  );
  expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  const p = url.searchParams;
  expect(p.get("scope")).toBe(DRIVE);
  expect(p.get("response_type")).toBe("code");
  expect(p.get("access_type")).toBe("offline");
  expect(p.get("include_granted_scopes")).toBe("false");
  expect(p.get("prompt")).toBe("consent");
  expect(p.get("code_challenge")).toBe("desafio-1");
  expect(p.get("code_challenge_method")).toBe("S256");
  expect(p.get("state")).toBe("estado-1");
  expect(p.get("login_hint")).toBe("ana@ejemplo.test");
  expect(p.get("client_secret")).toBeNull();
});

test("el intercambio del código lleva el verificador y el secreto en el cuerpo, nunca en la URL", () => {
  const p = peticionIntercambio({
    codigo: "cod",
    verificador: "ver",
    clientId: "id",
    secreto: "sec",
    redirectUri: "http://localhost:3100/r",
  });
  expect(p.url).toBe("https://oauth2.googleapis.com/token");
  expect(p.url).not.toContain("sec");
  const cuerpo = new URLSearchParams(p.cuerpo);
  expect(Object.fromEntries(cuerpo)).toEqual({
    grant_type: "authorization_code",
    code: "cod",
    code_verifier: "ver",
    client_id: "id",
    client_secret: "sec",
    redirect_uri: "http://localhost:3100/r",
  });
});

test("la respuesta del token se convierte en acceso, renovación, caducidad y alcances", () => {
  const ahora = new Date("2026-12-12T12:00:00Z");
  const t = leerRespuestaToken(
    { access_token: "a", refresh_token: "r", expires_in: 3599, scope: DRIVE, token_type: "Bearer" },
    ahora,
  );
  expect(t).toEqual({
    acceso: "a",
    renovacion: "r",
    vence: new Date("2026-12-12T12:59:59Z"),
    alcances: [DRIVE],
  });
});

test("una respuesta sin renovación es válida (se conserva la anterior)", () => {
  const t = leerRespuestaToken(
    { access_token: "a", expires_in: 10, scope: DRIVE, token_type: "Bearer" },
    new Date(0),
  );
  expect(t?.renovacion).toBeNull();
});

test("los permisos del inicio de sesión que Google devuelve con include_granted_scopes se aceptan", () => {
  const t = leerRespuestaToken(
    {
      access_token: "a",
      expires_in: 10,
      token_type: "Bearer",
      scope: "openid https://www.googleapis.com/auth/userinfo.email " + DRIVE,
    },
    new Date(0),
  );
  expect(t?.alcances).toContain(DRIVE);
});

test("una respuesta con permisos ajenos o sin drive.file se rechaza", () => {
  const base = { access_token: "a", expires_in: 10, token_type: "Bearer" };
  expect(
    leerRespuestaToken({ ...base, scope: DRIVE + " https://mail.google.com/" }, new Date(0)),
  ).toBeNull();
  expect(leerRespuestaToken({ ...base, scope: "openid email" }, new Date(0))).toBeNull();
});

test("una respuesta malformada se rechaza", () => {
  expect(leerRespuestaToken({ error: "invalid_grant" }, new Date(0))).toBeNull();
  expect(leerRespuestaToken(null, new Date(0))).toBeNull();
  expect(
    leerRespuestaToken(
      { access_token: "a", expires_in: -1, scope: DRIVE, token_type: "Bearer" },
      new Date(0),
    ),
  ).toBeNull();
});

test("la renovación pide un acceso nuevo con la renovación guardada y sin PKCE", () => {
  const p = peticionRenovacion({ renovacion: "r", clientId: "id", secreto: "sec" });
  expect(p.url).toBe("https://oauth2.googleapis.com/token");
  expect(Object.fromEntries(new URLSearchParams(p.cuerpo))).toEqual({
    grant_type: "refresh_token",
    refresh_token: "r",
    client_id: "id",
    client_secret: "sec",
  });
});

test("la revocación lleva el token en el cuerpo", () => {
  const p = peticionRevocacion("tok");
  expect(p.url).toBe("https://oauth2.googleapis.com/revoke");
  expect(new URLSearchParams(p.cuerpo).get("token")).toBe("tok");
  expect(p.url).not.toContain("tok");
});

test("las integraciones están apagadas salvo que la bandera valga exactamente 1", () => {
  expect(integracionActiva("google_drive", {})).toBe(false);
  expect(integracionActiva("google_drive", { WEB_GOOGLE_DRIVE: "0" })).toBe(false);
  expect(integracionActiva("google_drive", { WEB_GOOGLE_DRIVE: "true" })).toBe(false);
  expect(integracionActiva("google_drive", { WEB_GOOGLE_DRIVE: "1" })).toBe(true);
});

test("la cookie de conexión ata la cuenta al estado y se abre solo con la misma clave", () => {
  const valor = firmarConexion(
    { cuenta: "c1", estado: "e1", verificador: "v1" },
    "clave-de-prueba",
  );
  expect(abrirConexion(valor, "clave-de-prueba")).toEqual({
    cuenta: "c1",
    estado: "e1",
    verificador: "v1",
  });
  expect(abrirConexion(valor, "otra-clave")).toBeNull();
});

test("una cookie de conexión alterada, truncada o vacía no se abre", () => {
  const valor = firmarConexion({ cuenta: "c1", estado: "e1", verificador: "v1" }, "k");
  expect(abrirConexion(valor.replace("c1", "c2"), "k")).toBeNull();
  expect(abrirConexion(valor.slice(0, -3), "k")).toBeNull();
  expect(abrirConexion("", "k")).toBeNull();
  expect(abrirConexion("a.b.c", "k")).toBeNull();
});
const publicar = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: publicar }) }));

test("Google solo solicita identidad y redirige al reto sin publicar sesión", async () => {
  const limpiar = await prepararEsquema(aleatorio());
  try {
    vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
    vi.stubEnv("AUTH_GOOGLE_ID", "cliente");
    expect(configuracionAuth().providers).toEqual([]);
    vi.stubEnv("AUTH_GOOGLE_SECRET", "prueba");
    vi.stubEnv("AUTH_GOOGLE_ID", "");
    expect(configuracionAuth().providers).toEqual([]);
    vi.stubEnv("AUTH_GOOGLE_ID", "cliente");
    const config = configuracionAuth();
    expect(config).toMatchObject({
      basePath: "/api/auth",
      trustHost: true,
      pages: { error: "/mesa", signIn: "/mesa" },
      session: { strategy: "jwt", maxAge: 60 },
      providers: [
        {
          id: "google",
          options: {
            clientId: "cliente",
            clientSecret: "prueba",
            authorization: { params: { scope: "openid email profile" } },
          },
        },
      ],
    });
    expect(config.secret === process.env.AUTH_SECRET).toBe(true);
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    config.logger!.error!(Error("detalle interno"));
    expect(registro).toHaveBeenCalledWith("Falló la identificación externa.");
    const callback = config.callbacks!.signIn!;
    const account = { type: "oidc" as const, provider: "google", providerAccountId: "sujeto" };
    const profile = { sub: "sujeto", email: "local@ejemplo.test", email_verified: true };
    const fallo = "/mesa?acceso=denegado";
    expect(await callback({ user: {}, account: null, profile })).toBe(fallo);
    expect(await callback({ user: {}, account })).toBe(fallo);
    expect(await callback({ user: {}, account: { ...account, provider: "otro" }, profile })).toBe(
      fallo,
    );
    expect(
      await callback({ user: {}, account, profile: { ...profile, email_verified: false } }),
    ).toBe(fallo);
    expect(publicar).not.toHaveBeenCalled();
    expect(await callback({ user: {}, account, profile })).toBe("/cuenta/mfa");
    expect(publicar.mock.calls.map(([nombre]) => nombre)).toEqual(["__Host-cotejo-mfa"]);
  } finally {
    vi.unstubAllEnvs();
    await limpiar();
  }
});
