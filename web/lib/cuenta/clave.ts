import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// 32 MiB de trabajo por derivación más margen para la implementación de Node.
const opciones = { N: 32768, r: 8, p: 3, maxmem: 48 * 1024 * 1024 };
const prefijo = ["scrypt", opciones.N, opciones.r, opciones.p, ""].join("$");

function derivar(clave: string, sal: Buffer) {
  return new Promise<Buffer>((resolver, rechazar) => {
    scrypt(clave, sal, 32, opciones, (error, resultado) => {
      if (error) rechazar(error);
      else resolver(resultado);
    });
  });
}

export async function protegerClave(clave: string) {
  const sal = randomBytes(16);
  const resultado = await derivar(clave, sal);
  return prefijo + sal.toString("hex") + "$" + resultado.toString("hex");
}

export async function comprobarClave(clave: string, guardada?: string) {
  const partes = guardada?.startsWith(prefijo)
    ? /^([a-f0-9]{32})\$([a-f0-9]{64})$/.exec(guardada.slice(prefijo.length))
    : null;
  // El coste de derivación es el mismo aunque el correo no figure en la base.
  const sal = partes ? Buffer.from(partes[1], "hex") : randomBytes(16);
  const esperada = partes ? Buffer.from(partes[2], "hex") : Buffer.alloc(32);
  const resultado = await derivar(clave, sal);
  return timingSafeEqual(resultado, esperada) && partes !== null;
}
