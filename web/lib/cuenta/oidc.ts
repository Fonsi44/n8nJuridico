import { createHmac } from "node:crypto";
import { types } from "node:util";
import { calculateJwkThumbprint, exportJWK, jwtVerify } from "jose";
import { z } from "zod";

export type ConfianzaOidc = Readonly<{
  despachoId: string;
  emisor: string;
  clienteId: string;
  kid: string;
  clavePublica: CryptoKey;
  claveIndice: Buffer;
}>;

function verificaRs256(clave: CryptoKey) {
  const algoritmo = clave.algorithm as RsaHashedKeyAlgorithm;
  return (
    clave.type === "public" &&
    clave.usages.includes("verify") &&
    algoritmo.name === "RSASSA-PKCS1-v1_5" &&
    algoritmo.hash.name === "SHA-256" &&
    algoritmo.modulusLength >= 2048 &&
    clave.extractable
  );
}
const texto = z.string().regex(/\S/);
const sujetoValido = texto.max(200);
const configuracion = z.strictObject({
  despachoId: z.uuid(),
  emisor: z
    .string()
    .regex(/^https:\/\/[^/@?#\s\\]+(?:\/[^?#\s\\]*)?$/i)
    .refine(URL.canParse),
  clienteId: texto,
  kid: texto,
  clavePublica: z.custom<CryptoKey>(types.isCryptoKey).refine(verificaRs256),
  claveIndice: z
    .custom<Buffer>(Buffer.isBuffer)
    .refine((b) => b.length === 32)
    .transform((b) => Buffer.from(b)),
});

// Zod construye un contenedor nuevo. Solo se comparte la clave pública local.
export function capturarConfianza(c: ConfianzaOidc): ConfianzaOidc | null {
  try {
    return configuracion.parse(c);
  } catch {
    return null;
  }
}

async function calcular(c: ConfianzaOidc, sujeto: string) {
  const huella = await calculateJwkThumbprint(await exportJWK(c.clavePublica));
  return createHmac("sha256", c.claveIndice)
    .update(
      JSON.stringify([
        "sso/v1",
        c.despachoId,
        c.emisor,
        c.clienteId,
        c.kid,
        huella,
        sujeto,
      ]),
    )
    .digest("hex");
}

export async function indiceSso(
  confianza: ConfianzaOidc,
  sujeto: string,
): Promise<string> {
  try {
    const c = capturarConfianza(confianza);
    if (c) return await calcular(c, sujetoValido.parse(sujeto));
  } catch {
    // No propagar errores de validación o criptografía con datos de entrada.
  }
  throw new Error("Identidad no válida.");
}

// jose comprueba la firma sobre bytes. Exigimos además que cada segmento
// del JWS use su representación base64url canónica sin relleno.
const compacto = z
  .string()
  .min(1)
  .max(16_384)
  .pipe(
    z
      .string()
      .refine((token) =>
        token
          .split(".")
          .every(
            (parte) =>
              Buffer.from(parte, "base64url").toString("base64url") === parte,
          ),
      ),
  );
const cabecera = z.strictObject({
  alg: z.literal("RS256"),
  kid: texto,
  typ: z.string().optional(),
});
const tiempos = z.object({
  iat: z.int(),
  exp: z.int(),
  nbf: z.int().optional(),
});

function plazo(datos: unknown, fecha: Date) {
  const { iat, exp, nbf } = tiempos.parse(datos);
  const desde = Math.max(iat, nbf ?? iat);
  const hasta = Math.min(exp, iat + 300);
  const instante = fecha.getTime() / 1000;
  if (instante < desde || instante >= hasta) return null;
  return { desde, hasta };
}

// El consumo necesita volver a contrastar el plazo con Postgres tras la firma.
export async function verificarConPlazo(
  confianza: ConfianzaOidc,
  entrada: unknown,
  nonce: string,
  ahora: Date,
) {
  try {
    const fecha = new Date(Date.prototype.getTime.call(ahora));
    const c = capturarConfianza(confianza);
    if (!c || !Number.isFinite(fecha.getTime())) return null;
    const { payload, protectedHeader } = await jwtVerify(
      compacto.parse(entrada),
      c.clavePublica,
      {
        algorithms: ["RS256"],
        issuer: c.emisor,
        audience: c.clienteId,
        currentDate: fecha,
        requiredClaims: ["iss", "aud", "sub", "exp", "iat", "nonce"],
      },
    );
    if (
      cabecera.parse(protectedHeader).kid !== c.kid ||
      payload.aud !== c.clienteId ||
      (payload.azp !== undefined && payload.azp !== c.clienteId) ||
      payload.nonce !== texto.parse(nonce)
    )
      return null;
    const ventana = plazo(payload, fecha);
    if (!ventana) return null;
    const indice = await calcular(c, sujetoValido.parse(payload.sub));
    return { indice, ...ventana };
  } catch {
    return null;
  }
}

export async function verificarOidc(
  confianza: ConfianzaOidc,
  entrada: unknown,
  nonce: string,
  ahora: Date,
): Promise<string | null> {
  const prueba = await verificarConPlazo(confianza, entrada, nonce, ahora);
  return prueba?.indice ?? null;
}
