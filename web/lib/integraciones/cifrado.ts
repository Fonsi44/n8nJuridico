import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// AES-256-GCM. El contexto (proveedor, servicio y cuenta) viaja como dato autenticado: un sobre copiado
// a otra cuenta o a otro servicio no se abre. Formato: versión(1) | iv(12) | etiqueta(16) | cifrado.
const VERSION = 1;

function comprobar(clave: Buffer) {
  if (clave.length !== 32) throw Error("La clave de cifrado debe medir 32 bytes.");
}

export function cifrar(texto: string, clave: Buffer, contexto: string) {
  comprobar(clave);
  const iv = randomBytes(12);
  const cifrador = createCipheriv("aes-256-gcm", clave, iv);
  cifrador.setAAD(Buffer.from(contexto));
  const dato = Buffer.concat([cifrador.update(texto, "utf8"), cifrador.final()]);
  return Buffer.concat([Buffer.from([VERSION]), iv, cifrador.getAuthTag(), dato]);
}

export function descifrar(sobre: Buffer, clave: Buffer, contexto: string) {
  comprobar(clave);
  if (sobre.length < 30 || sobre[0] !== VERSION) throw Error("Sobre de cifrado no válido.");
  const descifrador = createDecipheriv("aes-256-gcm", clave, sobre.subarray(1, 13));
  descifrador.setAAD(Buffer.from(contexto));
  descifrador.setAuthTag(sobre.subarray(13, 29));
  return Buffer.concat([descifrador.update(sobre.subarray(29)), descifrador.final()]).toString("utf8");
}

export function claveDeTokens() {
  const clave = Buffer.from(process.env.WEB_TOKEN_KEY ?? "", "base64");
  comprobar(clave);
  return clave;
}
