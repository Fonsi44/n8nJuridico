import type { AuthConfig } from "@auth/core";
import Google from "@auth/core/providers/google";
import MicrosoftEntraID from "@auth/core/providers/microsoft-entra-id";
import { resolverIdentidad } from "./identidad";
import { identidadDePerfil } from "./perfil";
import { abrirSesion } from "./sesion";

const proveedores = { google: "google", "microsoft-entra-id": "microsoft" } as const;
// Al entrar solo se pide la identidad básica; cada integración pide después su propio permiso.
const ALCANCE = "openid email profile";
const fallo = "/mesa?acceso=denegado";

function disponibles() {
  const lista = [];
  const { AUTH_GOOGLE_ID: gid, AUTH_GOOGLE_SECRET: gsecreto } = process.env;
  if (gid && gsecreto) {
    lista.push(Google({ clientId: gid, clientSecret: gsecreto, authorization: { params: { scope: ALCANCE } } }));
  }
  const { AUTH_MICROSOFT_ENTRA_ID_ID: mid, AUTH_MICROSOFT_ENTRA_ID_SECRET: msecreto } = process.env;
  if (mid && msecreto) {
    lista.push(
      MicrosoftEntraID({
        clientId: mid,
        clientSecret: msecreto,
        issuer: process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER,
        authorization: { params: { scope: ALCANCE } },
      }),
    );
  }
  return lista;
}

export function configuracionAuth(): AuthConfig {
  return {
    basePath: "/api/auth",
    providers: disponibles(),
    secret: process.env.AUTH_SECRET,
    trustHost: true,
    // Auth.js solo hace el intercambio con el proveedor; la sesión de Cotejo es la propia.
    session: { strategy: "jwt", maxAge: 60 },
    pages: { error: "/mesa", signIn: "/mesa" },
    callbacks: {
      async signIn({ account, profile }) {
        const proveedor = account ? proveedores[account.provider as keyof typeof proveedores] : undefined;
        const identidad = proveedor && profile ? identidadDePerfil(proveedor, profile) : null;
        if (!identidad) return fallo;
        const cuenta = await abrirSesion((cliente) => resolverIdentidad(cliente, identidad));
        return cuenta ? true : fallo;
      },
    },
  };
}
