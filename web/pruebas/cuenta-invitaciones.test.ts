import { createHash, randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { POST } from "../app/api/cuenta/invitaciones/route";
import { PATCH } from "../app/api/despacho/route";
import { transaccion } from "../lib/bd/conexion";
import { leerDespacho } from "../lib/cuenta/despacho";
import { resolverIdentidad } from "../lib/cuenta/identidad";
import { POST as alta } from "../app/api/cuenta/route";
import { POST as mfa } from "../app/api/cuenta/mfa/route";
import { configuracionAuth } from "../lib/cuenta/auth";
import type { Cuenta } from "../lib/cuenta/sesion";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { aleatorio, prepararEsquema } from "./aislamiento";

// Cada participante conserva su propio navegador durante las pruebas.
const navegadores = new Map<string, Map<string, string>>();
let cookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) => ({ value: cookies.get(nombre) }),
    set: (nombre: string, valor: string) => cookies.set(nombre, valor),
  }),
}));

let limpiar: () => Promise<void>;
let titular: Cuenta;
let invitada: Cuenta;
const correo = "ana@ejemplo.test";
async function entrar(cuenta: Cuenta) {
  cookies = navegadores.get(cuenta.id)!;
}

async function crear(email: string, local = false): Promise<Cuenta> {
  cookies = new Map();
  if (local) {
    const respuesta = await alta(
      solicitud({ correo: email, clave: randomBytes(24).toString("hex") }),
    );
    expect(respuesta.status).toBe(202);
  } else {
    const signIn = configuracionAuth().callbacks!.signIn!;
    expect(
      await signIn({
        user: {},
        account: { provider: "google", providerAccountId: email, type: "oidc" },
        profile: { sub: email, email, email_verified: true },
      }),
    ).toBe("/cuenta/mfa");
  }
  const preparar = await mfa(solicitud({ accion: "preparar" }));
  expect(preparar.status).toBe(200);
  const { semilla } = await preparar.json();
  const codigo = codigoTotp(decodificarBase32(semilla), new Date());
  const confirmar = await mfa(solicitud({ accion: "confirmar", codigo }));
  expect(confirmar.status).toBe(200);
  const cuenta = await confirmar.json();
  expect(cuenta.correo).toBe(email);
  navegadores.set(cuenta.id, cookies);
  return { id: cuenta.id, correo: cuenta.correo };
}

beforeAll(async () => {
  vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
  limpiar = await prepararEsquema(aleatorio());
});
beforeEach(async () => {
  titular ??= await crear("titular@ejemplo.test");
  invitada ??= await crear(correo);
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await limpiar?.();
});

const origen = "https://mesa.test";
function solicitud(datos: object, origin = origen, metodo = "POST") {
  return new Request(origen + (metodo === "POST" ? "/api/cuenta/invitaciones" : "/api/despacho"), {
    method: metodo,
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(datos),
  });
}
async function invitar(destino = correo): Promise<string> {
  await entrar(titular);
  const respuesta = await PATCH(
    solicitud({ accion: "incorporar", correo: destino }, origen, "PATCH"),
  );
  expect(respuesta.status).toBe(200);
  expect(respuesta.headers.get("cache-control")).toBe("private, no-store");
  const datos = await respuesta.json();
  expect(datos).toEqual({ message: expect.stringMatching(/^[\w-]{43}$/) });
  return datos.message;
}
const aceptar = (codigo: string) => POST(solicitud({ codigo }));
const huella = (codigo: string) => createHash("sha256").update(codigo).digest("hex");
async function rechazada(codigo: string) {
  const respuesta = await aceptar(codigo);
  expect(respuesta.status).toBe(400);
  expect(await respuesta.json()).toEqual({ message: "La invitación no es válida o ha caducado." });
}

test("el código solo sale al invitar y solo el destinatario puede consumirlo una vez", async () => {
  const codigo = await invitar(" ANA@ejemplo.test ");
  const { rows } = await transaccion((c) =>
    c.query(
      "SELECT *,vence > now() AND vence <= now()+interval '24 hours' AS vigente FROM invitaciones WHERE correo=$1",
      [correo],
    ),
  );
  expect(rows).toMatchObject([{ huella: huella(codigo), vigente: true }]);
  expect(JSON.stringify(rows)).not.toContain(codigo);
  expect((await leerDespacho(titular.id))?.actividad[0].detalle).toBe(
    "Invitó a ana@ejemplo.test al despacho.",
  );
  await rechazada(codigo);
  await entrar(invitada);
  await rechazada(randomBytes(32).toString("base64url"));
  expect((await leerDespacho(invitada.id))?.otros).toEqual([]);
  const respuestas = await Promise.all([aceptar(codigo), aceptar(codigo)]);
  expect(respuestas.map((r) => r.status).sort()).toEqual([200, 400]);
  expect(await respuestas.find((r) => r.ok)!.json()).toEqual({
    message: "Se ha incorporado al despacho.",
  });
  await rechazada(codigo);
  expect((await leerDespacho(invitada.id))?.otros).toEqual([
    { nombre: "Mi despacho", rol: "miembro" },
  ]);
  const despacho = await leerDespacho(titular.id);
  expect(despacho?.integrantes).toContainEqual({ ...invitada, rol: "miembro" });
  expect(despacho?.actividad[0]).toMatchObject({
    actor: correo,
    detalle: "Aceptó la invitación al despacho.",
  });
  expect(JSON.stringify(despacho)).not.toContain(codigo);
  const duplicado = await invitar();
  await entrar(invitada);
  await rechazada(duplicado);
  const pendiente = await invitar();
  expect(
    (await PATCH(solicitud({ accion: "retirar", miembro: invitada.id }, origen, "PATCH"))).status,
  ).toBe(200);
  await entrar(invitada);
  await rechazada(pendiente);
  await rechazada(codigo);
});

test("reenviar sustituye el código y una invitación caducada no da acceso", async () => {
  const primera = await invitar();
  const segunda = await invitar();
  expect(segunda).not.toBe(primera);
  await entrar(invitada);
  await rechazada(primera);
  await transaccion((c) =>
    c.query("UPDATE invitaciones SET vence=now() WHERE huella=$1", [huella(segunda)]),
  );
  await rechazada(segunda);
  expect((await leerDespacho(invitada.id))?.otros).toEqual([]);
});

test("invitación previa al alta, con consentimiento por código y sin verificar el correo", async () => {
  const destino = "pendiente@ejemplo.test";
  const codigo = await invitar(destino);
  const provisional = await crear(destino, true);
  expect((await aceptar(codigo)).status).toBe(200);
  const { rows } = await transaccion((c) =>
    c.query("SELECT verificada FROM cuentas WHERE id=$1", [provisional?.id]),
  );
  expect(rows).toEqual([{ verificada: false }]);
});

test("se exigen origen propio, sesión y cuerpo estricto", async () => {
  const codigo = await invitar();
  const ajeno = await POST(solicitud({ codigo }, "https://ajeno.test"));
  expect(ajeno.status).toBe(403);
  expect(await ajeno.json()).toEqual({ message: "Abra la mesa y vuelva a intentarlo desde allí." });
  cookies = new Map();
  const anonima = await aceptar(codigo);
  expect(anonima.status).toBe(401);
  expect(await anonima.json()).toEqual({ message: "Inicie sesión para aceptar la invitación." });
  await entrar(invitada);
  for (const cuerpo of [
    { codigo, correo },
    {},
    { codigo: "x" },
    { codigo: "!".repeat(43) },
    { codigo: "!" + codigo },
    { codigo: codigo + "!" },
    { codigo: "a".repeat(42) },
    { codigo: "b".repeat(44) },
  ]) {
    const respuesta = await POST(solicitud(cuerpo));
    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({ message: "Revise el código de invitación." });
  }
  for (const caracter of "Aa0-_") await rechazada(caracter.repeat(43));
  vi.spyOn(await import("next/headers"), "cookies").mockRejectedValueOnce(Error("interno"));
  const fallo = await aceptar(codigo);
  expect(fallo.status).toBe(503);
  expect(await fallo.json()).toEqual({
    message: "No se pudo aceptar la invitación. Inténtelo más tarde.",
  });
});

test("la retirada del titular cancela los códigos que emitió antes de verificar", async () => {
  const correoTitular = "previa@ejemplo.test";
  await crear(correoTitular, true);
  const respuesta = await PATCH(solicitud({ accion: "incorporar", correo }, origen, "PATCH"));
  expect(respuesta.status).toBe(200);
  const { message: codigo } = await respuesta.json();
  await transaccion((c) =>
    resolverIdentidad(c, {
      proveedor: "google",
      sujeto: "previa",
      correo: correoTitular,
      correoVerificado: true,
    }),
  );
  await entrar(invitada);
  await rechazada(codigo);
});
