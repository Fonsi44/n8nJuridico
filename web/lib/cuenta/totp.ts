import { createHmac, timingSafeEqual } from "node:crypto";

const alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function codificarBase32(semilla: Buffer): string {
  const bits = Array.from(semilla, (b) => b.toString(2).padStart(8, "0")).join("");
  return bits.replace(/.{1,5}/g, (grupo) => alfabeto[parseInt(grupo.padEnd(5, "0"), 2)]);
}

export function decodificarBase32(s: string): Buffer {
  const bits = Array.from(s, (letra) => {
    const indice = alfabeto.indexOf(letra);
    if (indice < 0) throw Error("Base32 no válida");
    return indice.toString(2).padStart(5, "0");
  }).join("");
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((octeto) => parseInt(octeto, 2)));
  if (codificarBase32(bytes) !== s) throw Error("Base32 no válida");
  return bytes;
}

function intervalo(ahora: Date) {
  return BigInt(Math.floor(ahora.getTime() / 30_000));
}

function codigoEn(semilla: Buffer, paso: bigint) {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(paso);
  const mac = createHmac("sha1", semilla).update(contador).digest();
  const valor = mac.readUInt32BE(mac[19] & 15) & 0x7fffffff;
  return String(valor % 1_000_000).padStart(6, "0");
}

export function codigoTotp(semilla: Buffer, ahora: Date): string {
  return codigoEn(semilla, intervalo(ahora));
}

export function verificarTotp(
  semilla: Buffer,
  codigo: string,
  ahora: Date,
  ultimo: bigint | null,
): bigint | null {
  if (!/^[0-9]{6}$/.test(codigo)) return null;
  const paso = intervalo(ahora);
  const recibido = Buffer.from(codigo);
  const coincide = (n: bigint) => timingSafeEqual(recibido, Buffer.from(codigoEn(semilla, n)));
  // Comparar ambos antes de decidir. Si coinciden los dos, se consume el más reciente.
  const actual = coincide(paso);
  const anterior = paso > 0n && coincide(paso - 1n);
  const aceptado = actual ? paso : anterior ? paso - 1n : null;
  if (aceptado === null || (ultimo !== null && aceptado <= ultimo)) return null;
  return aceptado;
}
