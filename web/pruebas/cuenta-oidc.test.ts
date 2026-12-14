import { createHmac, randomBytes, randomUUID } from "node:crypto";
import {
  calculateJwkThumbprint,
  exportJWK,
  generateKeyPair,
  SignJWT,
  type JWTPayload,
} from "jose";
import { beforeAll, expect, test, vi } from "vitest";
import {
  indiceSso,
  verificarOidc,
  type ConfianzaOidc,
} from "../lib/cuenta/oidc";

const ahora = new Date("2026-01-02T03:04:05.000Z");
const segundos = ahora.getTime() / 1000;
const nonce = randomBytes(32).toString("base64url");
const sujeto = " Profesional-ñ ";
let confianza: ConfianzaOidc;
let privada: CryptoKey;
let segunda: Awaited<ReturnType<typeof generateKeyPair>>;
beforeAll(async () => {
  const [par, otro] = await Promise.all([
    generateKeyPair("RS256"),
    generateKeyPair("RS256"),
  ]);
  privada = par.privateKey;
  segunda = otro;
  confianza = {
    despachoId: randomUUID(),
    emisor: "https://id.example.test/ruta/",
    clienteId: "cliente",
    kid: "local1",
    clavePublica: par.publicKey,
    claveIndice: randomBytes(32),
  };
});

async function esperado(c: ConfianzaOidc, sub = sujeto) {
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
        sub,
      ]),
    )
    .digest("hex");
}
function firmar(datos: JWTPayload = {}, cabecera = {}, clave = privada) {
  return new SignJWT({
    iss: confianza.emisor,
    aud: confianza.clienteId,
    sub: sujeto,
    nonce,
    iat: segundos,
    exp: segundos + 600,
    ...datos,
  })
    .setProtectedHeader({ alg: "RS256", kid: confianza.kid, ...cabecera })
    .sign(clave);
}

test("un sujeto sin correo solo acredita el índice institucional exacto", async () => {
  const indice = await esperado(confianza);
  expect(
    (await verificarOidc(confianza, await firmar(), nonce, ahora)) === indice,
  ).toBe(true);
  expect((await indiceSso(confianza, sujeto)) === indice).toBe(true);
});

test("la huella separa los contextos, conserva espacios y caja e ignora el correo", async () => {
  const indice = await esperado(confianza);
  const variantes = [
    { despachoId: randomUUID() },
    { emisor: "https://id.example.test" },
    { emisor: confianza.emisor.slice(0, -1) },
    { clienteId: "otro" },
    { kid: "otro" },
    { clavePublica: segunda.publicKey },
    { claveIndice: randomBytes(32) },
  ];
  for (const cambio of variantes) {
    const c = { ...confianza, ...cambio };
    const valor = await indiceSso(c, sujeto);
    expect(valor === (await esperado(c)) && valor !== indice).toBe(true);
  }
  for (const sub of [sujeto.trim(), sujeto.toLowerCase(), "ß".repeat(200)]) {
    const valor = await indiceSso(confianza, sub);
    expect(valor === (await esperado(confianza, sub)) && valor !== indice).toBe(
      true,
    );
    expect(
      (await verificarOidc(confianza, await firmar({ sub }), nonce, ahora)) ===
        valor,
    ).toBe(true);
  }
  for (const email of ["a@example.test", "b@example.test"]) {
    const token = await firmar(
      { email, azp: confianza.clienteId, nbf: segundos },
      { typ: "JWT" },
    );
    expect(
      (await verificarOidc(confianza, token, nonce, ahora)) === indice,
    ).toBe(true);
  }
});

async function invalido(c: ConfianzaOidc, sub: string) {
  const error = await indiceSso(c, sub).catch((e: unknown) => e);
  expect(
    error instanceof Error &&
      error.message === "Identidad no válida." &&
      !("cause" in error),
  ).toBe(true);
  expect(
    (await verificarOidc(c, await firmar({ sub }), nonce, ahora)) === null,
  ).toBe(true);
}

test("la configuración es estricta, local y exclusiva de RS256", async () => {
  const ec = await generateKeyPair("ES256");
  const distinta = await generateKeyPair("RS384");
  const corta = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256",
      modulusLength: 1024,
      publicExponent: new Uint8Array([1, 0, 1]),
    },
    false,
    ["sign", "verify"],
  );
  const der = await crypto.subtle.exportKey("spki", confianza.clavePublica);
  const pss = await crypto.subtle.importKey(
    "spki",
    der,
    { name: "RSA-PSS", hash: "SHA-256" },
    true,
    ["verify"],
  );
  const sinUso = await crypto.subtle.importKey(
    "spki",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    true,
    [],
  );
  for (const cambio of [
    { extra: true },
    { despachoId: "no" },
    { kid: "" },
    { kid: "  " },
    { clienteId: " " },
    { clienteId: 3 },
    { claveIndice: randomBytes(31) },
    { claveIndice: randomBytes(33) },
    { claveIndice: new Uint8Array(32) },
    { clavePublica: privada },
    { clavePublica: corta.publicKey },
    { clavePublica: pss },
    { clavePublica: sinUso },
    { clavePublica: ec.publicKey },
    { clavePublica: distinta.publicKey },
    {
      clavePublica: {
        type: "public",
        usages: ["verify"],
        algorithm: confianza.clavePublica.algorithm,
      },
    },
    ...[
      "http://example.test",
      "https:example.test",
      "https:///",
      "relativo",
      "https://u@example.test",
      "https://:p@example.test",
      "https://@example.test",
      "https://id.test?",
      "https://id.test#",
      "https://id.test/?q",
      "https://id.test/#ancla",
      " https://id.test",
      "https://id.test\n",
    ].map((emisor) => ({ emisor })),
  ])
    await invalido({ ...confianza, ...cambio } as ConfianzaOidc, sujeto);
  for (const sub of ["", " \t", "a".repeat(201), null, {}, 1])
    await invalido(confianza, sub as string);
});

test("ni el contenedor ni sus bytes se vuelven a consultar o se modifican", async () => {
  const copia = {
    ...confianza,
    claveIndice: Buffer.from(confianza.claveIndice),
  };
  const original = await esperado(copia);
  let sub = sujeto;
  const token = await firmar();
  const a = indiceSso(copia, sub);
  const b = verificarOidc(copia, token, nonce, ahora);
  expect(
    copia.claveIndice.equals(confianza.claveIndice) &&
      copia.clavePublica === confianza.clavePublica,
  ).toBe(true);
  copia.claveIndice.fill(0);
  Object.assign(copia, {
    ...confianza,
    despachoId: randomUUID(),
    clienteId: "otro",
    kid: "nuevo",
    emisor: "https://otro.test",
    clavePublica: segunda.publicKey,
    claveIndice: randomBytes(32),
  });
  sub = "distinto";
  expect(
    (await a) === original && (await b) === original && sub !== sujeto,
  ).toBe(true);
  expect(
    copia.clavePublica === segunda.publicKey && copia.kid === "nuevo",
  ).toBe(true);
});

test("se fija el instante inicial incluso si el llamador mueve el reloj", async () => {
  const token = await firmar();
  for (const [inicio, final, valido] of [
    [0, 301, true],
    [301, 0, false],
    [-1, 0, false],
    [0, -1, true],
    [NaN, 0, false],
  ] as const) {
    const fecha = new Date(ahora.getTime() + inicio * 1000);
    const resultado = verificarOidc(confianza, token, nonce, fecha);
    fecha.setTime(ahora.getTime() + final * 1000);
    expect(((await resultado) !== null) === valido).toBe(true);
    expect(fecha.getTime() === ahora.getTime() + final * 1000).toBe(true);
  }
});

test("emisor, destinatario, nonce y tiempos estrictos en segundos", async () => {
  for (const clave of ["iss", "aud", "iat", "exp", "sub", "nonce"]) {
    for (const valor of [undefined, null, {}, false]) {
      const t = await firmar({ [clave]: valor });
      expect((await verificarOidc(confianza, t, nonce, ahora)) === null).toBe(
        true,
      );
    }
  }
  for (const cambio of [
    { iss: confianza.emisor.slice(0, -1) },
    { iss: confianza.emisor.toUpperCase() },
    { aud: "otro" },
    { aud: [confianza.clienteId] },
    { aud: [confianza.clienteId, "otro"], azp: confianza.clienteId },
    { azp: "otro" },
    { azp: null },
    { nonce: "otro" },
    { iat: segundos + 1 },
    { iat: segundos + 1, nbf: segundos - 1 },
    { iat: segundos - 300 },
    { iat: segundos - 0.1 },
    { exp: segundos + 0.5 },
    { exp: segundos },
    { exp: 2 ** 53 },
    { nbf: segundos + 1 },
    { nbf: segundos - 0.5 },
    { nbf: "ayer" },
  ])
    expect(
      (await verificarOidc(
        confianza,
        await firmar(cambio as JWTPayload),
        nonce,
        ahora,
      )) === null,
    ).toBe(true);
  const limite = await firmar({ iat: segundos - 299, exp: segundos + 1 });
  expect(
    (await verificarOidc(
      confianza,
      limite,
      nonce,
      new Date(ahora.getTime() + 999),
    )) !== null,
  ).toBe(true);
  for (const n of ["", "  ", 3])
    expect(
      (await verificarOidc(
        confianza,
        await firmar({ nonce: n }),
        n as string,
        ahora,
      )) === null,
    ).toBe(true);
});

test("firma y cabecera fijadas sin resolución por red", async () => {
  const red = vi.spyOn(globalThis, "fetch").mockRejectedValue(Error());
  const jwk = await exportJWK(confianza.clavePublica);
  const url = "https://id.example.test/claves";
  for (const cabecera of [
    { kid: "otro" },
    { kid: undefined },
    { jku: url },
    { x5u: url },
    { jwk },
    { x5c: ["x"] },
    { x5t: "x" },
    { "x5t#S256": "x" },
  ]) {
    expect(
      (await verificarOidc(
        confianza,
        await firmar({}, cabecera),
        nonce,
        ahora,
      )) === null,
    ).toBe(true);
  }
  const ajeno = await firmar({}, {}, segunda.privateKey);
  const otra = { ...confianza, clavePublica: segunda.publicKey };
  expect((await verificarOidc(confianza, ajeno, nonce, ahora)) === null).toBe(
    true,
  );
  expect(
    (await verificarOidc(otra, ajeno, nonce, ahora)) === (await esperado(otra)),
  ).toBe(true);
  const hmac = await new SignJWT({
    iss: confianza.emisor,
    aud: confianza.clienteId,
    sub: sujeto,
    nonce,
    iat: segundos,
    exp: segundos + 10,
  })
    .setProtectedHeader({ alg: "HS256", kid: confianza.kid })
    .sign(randomBytes(32));
  for (const entrada of [
    hmac,
    null,
    [],
    1,
    "",
    "a.b.c",
    { id_token: await firmar() },
    (await firmar()) + " ",
  ]) {
    expect(
      (await verificarOidc(confianza, entrada, nonce, ahora)) === null,
    ).toBe(true);
  }
  expect(red.mock.calls.length).toBe(0);
});

test("el límite se aplica a la cadena compacta firmada completa", async () => {
  const base = (await firmar({ relleno: "" })).length;
  const cerca = Math.floor(((16384 - base) * 3) / 4);
  const longitudes = new Set<number>();
  for (let n = cerca - 4; n <= cerca + 4; n++) {
    const t = await firmar({ relleno: "a".repeat(n) });
    longitudes.add(t.length);
    expect(
      ((await verificarOidc(confianza, t, nonce, ahora)) !== null) ===
        t.length <= 16384,
    ).toBe(true);
  }
  expect(longitudes.has(16384)).toBe(true);
});

test("una firma con representación base64url no canónica no acredita identidad", async () => {
  const token = await firmar();
  const alfabeto =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const alias =
    token.slice(0, -1) + alfabeto[alfabeto.indexOf(token.slice(-1)) + 1];
  expect(
    token !== alias &&
      Buffer.from(token.split(".")[2], "base64url").equals(
        Buffer.from(alias.split(".")[2], "base64url"),
      ),
  ).toBe(true);
  expect((await verificarOidc(confianza, alias, nonce, ahora)) === null).toBe(
    true,
  );
});
