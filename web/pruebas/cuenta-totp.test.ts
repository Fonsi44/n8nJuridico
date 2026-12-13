import { expect, test } from "vitest";
import { codigoTotp, verificarTotp, codificarBase32, decodificarBase32 } from "../lib/cuenta/totp";

const semilla = Buffer.from("12345678901234567890");

test.each([
  [59, "287082"],
  [1111111109, "081804"],
  [1111111111, "050471"],
  [1234567890, "005924"],
  [2000000000, "279037"],
  [20000000000, "353130"],
] as const)("RFC 6238, apéndice B, SHA-1 truncado a seis cifras en %i", (t, codigo) => {
  const ahora = new Date(t * 1000);
  expect(codigoTotp(semilla, ahora)).toBe(codigo);
  expect(verificarTotp(semilla, codigo, ahora, null)).toBe(BigInt(Math.floor(t / 30)));
});

test("límites de 30 s, sin adelantar ni repetir y sin intervalo negativo", () => {
  const comprobar = (ms: number, codigo: string, ultimo: bigint | null = null) =>
    verificarTotp(semilla, codigo, new Date(ms), ultimo);
  // Primeros tres contadores de RFC 4226, apéndice D.
  expect(comprobar(0, "755224")).toBe(0n);
  expect(comprobar(0, "287082")).toBeNull();
  expect(comprobar(29999, "287082")).toBeNull();
  expect(comprobar(30000, "755224")).toBe(0n);
  expect(comprobar(59999, "755224", 0n)).toBeNull();
  expect(comprobar(59999, "287082", 0n)).toBe(1n);
  expect(comprobar(60000, "755224")).toBeNull();
  expect(comprobar(60000, "287082", 0n)).toBe(1n);
  expect(comprobar(60000, "287082", 1n)).toBeNull();
  expect(comprobar(60000, "287082", 2n)).toBeNull();
  expect(comprobar(60000, "359152", 1n)).toBe(2n);
  expect(comprobar(60000, "359152", 2n)).toBeNull();
  expect(comprobar(60000, "359152", 3n)).toBeNull();
  for (const mal of ["", "35915", "3591520", "35915a", "359152\n", "３５９１５２", "000000"])
    expect(comprobar(60000, mal)).toBeNull();
});

test.each([
  ["", ""],
  ["f", "MY"],
  ["fo", "MZXQ"],
  ["foo", "MZXW6"],
  ["foob", "MZXW6YQ"],
  ["fooba", "MZXW6YTB"],
  ["foobar", "MZXW6YTBOI"],
])("Base32 sin relleno de RFC 4648, sección 10, %s", (texto, codigo) => {
  expect(codificarBase32(Buffer.from(texto))).toBe(codigo);
  expect(decodificarBase32(codigo)).toEqual(Buffer.from(texto));
});

test("Base32 es canónica, sin caracteres ajenos ni bits sobrantes distintos de cero", () => {
  for (const mal of [
    "my",
    "M0",
    "M1",
    "M8",
    "M9",
    "M/",
    "MY=",
    "MY\n",
    "MY ",
    "A",
    "AAA",
    "AAAAAA",
    "MZ",
    "MZXW7",
  ])
    expect(() => decodificarBase32(mal)).toThrow("Base32 no válida");
  const todos = Buffer.from(Array.from({ length: 256 }, (_, i) => i));
  expect(decodificarBase32(codificarBase32(todos))).toEqual(todos);
  expect(codificarBase32(Buffer.alloc(20, 255))).toBe("7".repeat(32));
});
