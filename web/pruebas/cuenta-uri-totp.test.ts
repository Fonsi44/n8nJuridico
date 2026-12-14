import { expect, test } from "vitest";
import { esSemillaTotp, uriTotp } from "../lib/cuenta/uri-totp";

// Stryker incorpora el fuente de las pruebas al informe. Construir los datos en ejecución.
const dominio = ["example", "invalid"].join(".");
const correo = "ana+uno@" + dominio;
const cuentaEscapada = ["ana", "uno"].join("%2B") + "%40" + dominio;
const semilla = "AZ27".repeat(8);
const base = "otpauth://totp/Cotejo:";
const parametros =
  "?secret=" + semilla + "&issuer=Cotejo&algorithm=SHA1&digits=6&period=30";

test("la etiqueta y los cinco parámetros son exactos, únicos y ordenados", () => {
  const uri = uriTotp(correo, semilla);
  expect(uri === base + cuentaEscapada + parametros).toBe(true);
  if (!uri) return;
  const url = new URL(uri);
  expect(url.protocol === "otpauth:" && url.host === "totp").toBe(true);
  const partes = url.pathname.split(":");
  expect(partes.length === 2 && partes[0] === "/Cotejo").toBe(true);
  expect(partes[1] === cuentaEscapada).toBe(true);
  const pares = [...url.searchParams];
  expect(pares.length === 5).toBe(true);
  expect(new Set(url.searchParams.keys()).size === 5).toBe(true);
  expect(
    pares.map(([k]) => k).join() === "secret,issuer,algorithm,digits,period",
  ).toBe(true);
  expect(pares.map(([, v]) => v).join() === semilla + ",Cotejo,SHA1,6,30").toBe(
    true,
  );
});

test("conserva caja y puntos y escapa los reservados una sola vez", () => {
  const dominioMixto = ["Example", "invalid"].join(".");
  const resultado = uriTotp("L'Ana.p_2-3+Uno@" + dominioMixto, semilla);
  expect(
    resultado === base + "L%27Ana.p_2-3%2BUno%40" + dominioMixto + parametros,
  ).toBe(true);
});

test("aplica el límite inclusivo al correo sin codificar", () => {
  const largo =
    "a".repeat(64) +
    "@" +
    "b".repeat(62) +
    "." +
    "c".repeat(62) +
    "." +
    "d".repeat(58) +
    ".test";
  expect(largo.length === 254).toBe(true);
  expect(
    uriTotp(largo, semilla) === base + largo.replace("@", "%40") + parametros,
  ).toBe(true);
  expect(uriTotp(largo + "s", semilla) === null).toBe(true);
});

test("rechaza identidades ausentes, dañadas o ya escapadas sin repararlas", () => {
  for (const entrada of [
    undefined,
    null,
    "",
    " ",
    " " + correo,
    correo + " ",
    correo + "\n",
    correo + "\r",
    ...[
      "a\tb",
      "a\0b",
      "a:b",
      "a/b",
      "a#b",
      "a?b=c",
      "a@b",
      "a%2Bb",
      "a..b",
    ].map((prefijo) => prefijo + "@" + dominio),
  ]) {
    expect(uriTotp(entrada as string, semilla) === null).toBe(true);
  }
  expect(uriTotp(correo + "&issuer=otro", semilla) === null).toBe(true);
});

test("exige exactamente treinta y dos símbolos Base32 sin relleno", () => {
  for (const valor of [
    semilla,
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",
    "2".repeat(32),
    "7".repeat(32),
  ]) {
    expect(esSemillaTotp(valor)).toBe(true);
    expect(
      uriTotp(correo, valor)?.includes("?secret=" + valor + "&") === true,
    ).toBe(true);
  }
  const corta = semilla.slice(1);
  for (const valor of [
    null,
    undefined,
    32,
    [semilla],
    {},
    "",
    corta,
    "A" + semilla,
    semilla + " ",
    semilla + "\n",
    ...["0", "1", "8", "a", " ", "\n", "=", "@", "[", "/"].map(
      (c) => corta + c,
    ),
  ]) {
    expect(esSemillaTotp(valor) === false).toBe(true);
    expect(uriTotp(correo, valor as string) === null).toBe(true);
  }
});
