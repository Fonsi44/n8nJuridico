import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import type { PoolClient } from "pg";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { POST as restablecer } from "../app/api/cuenta/mfa/restablecer/route";
import { POST } from "../app/api/cuenta/mfa/route";
import { POST as alta } from "../app/api/cuenta/route";
import { PATCH as despacho } from "../app/api/despacho/route";
import { POST as inicio, DELETE as cerrar } from "../app/api/sesion/route";
import { transaccion } from "../lib/bd/conexion";
import { descifrar } from "../lib/integraciones/cifrado";
import { configuracionAuth } from "../lib/cuenta/auth";
import { confirmarReto, iniciarReto } from "../lib/cuenta/mfa";
import { usarCodigoRecuperacion } from "../lib/cuenta/recuperacion";
import * as sesiones from "../lib/cuenta/sesion";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { aleatorio, prepararEsquema } from "./aislamiento";

const sesion = "__Host-cotejo";
const reto = "__Host-cotejo-mfa";
const atributos = { path: "/", secure: true, httpOnly: true, sameSite: "strict" };
function navegador() {
  const valores = new Map<string, { value: string; opciones: object }>();
  return {
    get: (nombre: string) => valores.get(nombre),
    set: (nombre: string, value: string, opciones = {}) => valores.set(nombre, { value, opciones }),
  };
}
const contexto = new AsyncLocalStorage<ReturnType<typeof navegador>>();
let principal: ReturnType<typeof navegador>;
vi.mock("next/headers", () => ({ cookies: async () => contexto.getStore() ?? principal }));
let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
beforeEach(() => {
  principal = navegador();
  vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await limpiar?.();
});

const origen = "https://mesa.test";
const datos = () => ({ correo: randomUUID() + "@ejemplo.test", clave: randomUUID() });
function peticion(body: unknown, origin = origen) {
  return new Request(origen + "/api/cuenta/mfa", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function mfa(body: unknown, origin = origen) {
  const r = await POST(peticion(body, origin));
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  return r;
}
const preparar = () => mfa({ accion: "preparar" });
const confirmar = (codigo: string) => mfa({ accion: "confirmar", codigo });
async function semillaAlta() {
  const r = await preparar();
  expect(r.status).toBe(200);
  const contenido = await r.json();
  expect(Object.keys(contenido).sort()).toEqual(["modo", "semilla"]);
  expect(contenido.modo === "alta").toBe(true);
  expect(/^[A-Z2-7]{32}$/.test(contenido.semilla)).toBe(true);
  return decodificarBase32(contenido.semilla);
}
const codigo = (semilla: Buffer, paso = 0) =>
  codigoTotp(semilla, new Date(Date.now() + paso * 30000));

async function registrar() {
  const entrada = datos();
  const r = await alta(peticion(entrada));
  expect(r.status).toBe(202);
  expect(await r.json()).toEqual({ mfa: true });
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  const { rows } = await transaccion((c) =>
    c.query("SELECT id FROM cuentas WHERE correo=$1", [entrada.correo]),
  );
  return { entrada, id: rows[0].id as string };
}

async function consultar(sql: string, ...valores: string[]) {
  return (await transaccion((c) => c.query(sql, valores))).rows;
}

test("la migración cierra las sesiones históricas sin borrar las cuentas", { timeout: 35_000 }, async () => {
  const archivos = (await readdir("migraciones")).filter((n) => n.endsWith(".sql")).sort();
  const indice = archivos.findIndex((n) => n.endsWith("_e_mfa.sql"));
  expect(indice).toBeGreaterThan(0);
  const esquema = aleatorio();
  await transaccion(async (c) => {
    await c.query("SAVEPOINT historico");
    await c.query('CREATE SCHEMA "' + esquema + '"');
    await c.query("SELECT set_config('search_path',$1,true)", [esquema]);
    for (const archivo of archivos.slice(0, indice))
      await c.query(await readFile("migraciones/" + archivo, "utf8"));
    await c.query("INSERT INTO cuentas(correo,clave) VALUES('previa@ejemplo.test','x')");
    await c.query("INSERT INTO sesiones SELECT 'previa',id,now()+interval '1 day' FROM cuentas");
    await c.query(await readFile("migraciones/" + archivos[indice], "utf8"));
    expect((await c.query("SELECT correo FROM cuentas")).rows).toEqual([
      { correo: "previa@ejemplo.test" },
    ]);
    expect((await c.query("SELECT 1 FROM sesiones WHERE vence > now()")).rows).toEqual([]);
    await c.query("ROLLBACK TO historico");
  });
});

test("el primer factor no publica sesión ni da acceso al despacho", { timeout: 35_000 }, async () => {
  expect("abrirSesion" in sesiones).toBe(false);
  const { id, entrada } = await registrar();
  const cookie = principal.get(reto)!;
  expect(cookie.opciones).toEqual({ ...atributos, maxAge: 300 });
  expect(/^[\w-]{43}$/.test(cookie.value)).toBe(true);
  expect(principal.get(sesion) === undefined).toBe(true);
  expect(await sesiones.cuentaActual()).toBeNull();
  expect((await sesiones.sesionActual()) === null).toBe(true);
  expect((await despacho(peticion({}))).status).toBe(401);
  expect(await consultar("SELECT 1 FROM sesiones WHERE cuenta_id=$1", id)).toEqual([]);
  const huella = createHash("sha256").update(cookie.value).digest("hex");
  expect(
    await consultar(
      `SELECT huella=$2 AS ligada, vence BETWEEN now()+interval '4 minutes' AND now()+interval '5 minutes' AS vigente
     FROM retos_mfa WHERE cuenta_id=$1`,
      id,
      huella,
    ),
  ).toEqual([{ ligada: true, vigente: true }]);
  expect(isDeepStrictEqual(
    await consultar(
      "SELECT semilla_cifrada, ultimo, fallos, ventana_inicio FROM factores_mfa WHERE cuenta_id=$1",
      id,
    ),
    [{ semilla_cifrada: null, ultimo: null, fallos: 0, ventana_inicio: null }],
  )).toBe(true);
  expect((await confirmar("000000")).status).toBe(401);
  const [semilla, misma] = await Promise.all([semillaAlta(), semillaAlta()]);
  expect(semilla.equals(misma)).toBe(true);
  await consultar("INSERT INTO sesiones VALUES ('anterior',$1,now()+interval '1 day')", id);
  const r = await confirmar(codigo(semilla));
  expect(r.status).toBe(200);
  const { codigosRecuperacion, ...identidad } = await r.json();
  expect(codigosRecuperacion.length).toBe(10);
  expect(identidad).toStrictEqual({ id, correo: entrada.correo });
  expect(await sesiones.cuentaActual()).toEqual({ id, correo: entrada.correo });
  expect(principal.get(sesion)?.opciones).toEqual({ ...atributos, maxAge: 604800 });
  expect(isDeepStrictEqual(principal.get(reto), {
    value: "",
    opciones: { ...atributos, maxAge: 0, expires: new Date(0) },
  })).toBe(true);
  expect(
    await consultar("SELECT huella='anterior' AS antigua FROM sesiones WHERE cuenta_id=$1", id),
  ).toEqual([{ antigua: false }]);
  expect(await consultar("SELECT 1 FROM retos_mfa WHERE cuenta_id=$1", id)).toEqual([]);
  principal.set(reto, cookie.value);
  expect((await preparar()).status).toBe(401);
});

test("cuerpos estrictos y respuestas privadas incluso en errores", async () => {
  const muestra = { accion: "confirmar", codigo: "123456" };
  const ajeno = await mfa(muestra, "https://ajeno.test");
  expect(ajeno.status).toBe(403);
  expect(await ajeno.json()).toEqual({ message: "Abra la mesa y vuelva a intentarlo desde allí." });
  for (const mal of [
    null,
    {},
    { accion: "preparar", codigo: "123456" },
    { ...muestra, id: randomUUID() },
    { accion: "confirmar" },
    { ...muestra, codigo: 123456 },
    { ...muestra, codigo: "12345" },
    { ...muestra, codigo: "1234567" },
    { ...muestra, codigo: "x123456" },
    { ...muestra, codigo: "123456x" },
    { ...muestra, codigo: "abcdef" },
    { accion: "otro", codigo: "123456" },
  ]) {
    const invalida = await mfa(mal);
    expect(invalida.status).toBe(400);
    expect(await invalida.json()).toEqual({ message: "Revise los datos del segundo factor." });
  }
  expect((await preparar()).status).toBe(401);
  expect((await confirmar(muestra.codigo)).status).toBe(401);
  principal.set(reto, "!");
  expect((await preparar()).status).toBe(401);
  expect((await confirmar(muestra.codigo)).status).toBe(401);
  expect((await sesiones.confirmarSegundoFactor({ ...muestra, cuenta: "otra" })).status).toBe(400);
});

for (const accion of ["regenerar", "reinscribir"]) {
  const validos = accion === "regenerar" ? ["012345"] : ["012345", "a".repeat(20)];
  test(accion + " en POST exige origen y reto tras validar la prueba", async () => {
    for (const codigo of validos) {
      expect((await mfa({ accion, codigo }, "https://otra.test")).status).toBe(403);
      expect((await mfa({ accion, codigo })).status).toBe(401);
    }
  });

  test(accion + " en confirmarReto admite solo su JSON estricto", { timeout: 35_000 }, async () => {
    const interno = async (datos: unknown) => {
      const resultado = await transaccion((c) => confirmarReto(c, null, datos));
      expect(resultado.cuenta === undefined).toBe(true);
      expect(resultado.respuesta.headers.get("cache-control")).toBe("private, no-store");
      return resultado.respuesta.status;
    };
    for (const codigo of validos) expect(await interno({ accion, codigo })).toBe(401);
    const invalidos = [
      123456,
      null,
      ["123456"],
      "12345",
      "1234567",
      "12a456",
      " 123456",
      "123456 ",
      "A".repeat(20),
      "a".repeat(19),
      "a".repeat(21),
      "g".repeat(20),
    ];
    if (accion === "regenerar") invalidos.push("a".repeat(20));
    for (const cuerpo of [
      { accion },
      ...invalidos.map((codigo) => ({ accion, codigo })),
      ...["cuenta", "id", "correo", "semilla", "modo"].map((k) => ({
        accion,
        codigo: validos[0],
        [k]: "extra",
      })),
    ]) {
      expect((await mfa(cuerpo)).status).toBe(400);
      expect(await interno(cuerpo)).toBe(400);
    }
  });
}

test("dos altas simultáneas solo inscriben una semilla y emiten una sesión", { timeout: 35_000 }, async () => {
  const { entrada, id } = await registrar();
  const otro = navegador();
  expect((await contexto.run(otro, () => inicio(peticion(entrada)))).status).toBe(202);
  const a = await semillaAlta();
  const b = await contexto.run(otro, semillaAlta);
  expect(a.equals(b)).toBe(false);
  const resultados = await Promise.all([
    confirmar(codigo(a)),
    contexto.run(otro, () => confirmar(codigo(b))),
  ]);
  expect(resultados.map((r) => r.status).sort()).toEqual([200, 401]);
  expect(await consultar("SELECT 1 AS n FROM sesiones WHERE cuenta_id=$1", id)).toEqual([{ n: 1 }]);
  expect(await consultar("SELECT 1 FROM retos_mfa WHERE cuenta_id=$1", id)).toEqual([]);
  expect([principal, otro].filter((n) => n.get(sesion)).length).toBe(1);
});

test("el intervalo usado se conserva y el factor inscrito nunca vuelve al cliente", { timeout: 35_000 }, async () => {
  const { entrada, id } = await registrar();
  const semilla = await semillaAlta();
  // No generar el código anterior en los últimos milisegundos de su vigencia.
  const reloj = async (): Promise<Date> => (await consultar("SELECT clock_timestamp() AS ahora"))[0].ahora;
  await expect.poll(async () => (await reloj()).getTime() % 30_000, { timeout: 5000 }).toBeLessThan(28_000);
  const anterior = codigoTotp(semilla, new Date((await reloj()).getTime() - 30_000));
  expect((await confirmar(anterior)).status).toBe(200);
  const primera = await sesiones.sesionActual();
  const r = await inicio(peticion(entrada));
  expect(r.status).toBe(202);
  expect(await r.json()).toEqual({ mfa: true });
  expect(await sesiones.cuentaActual()).toBeNull();
  expect(principal.get(sesion)?.value === "").toBe(true);
  expect(await consultar("SELECT 1 FROM sesiones WHERE huella=$1", primera!)).toEqual([]);
  expect(await (await preparar()).json()).toEqual({ modo: "verificar" });
  const repetido = await confirmar(anterior);
  expect(repetido.status).toBe(401);
  await consultar("INSERT INTO sesiones VALUES ('otra',$1,now()+interval '1 day')", id);
  const actual = codigoTotp(semilla, await reloj());
  const dobles = await Promise.all([confirmar(actual), confirmar(actual)]);
  expect(dobles.map((r) => r.status).sort()).toEqual([200, 401]);
  expect(await consultar("SELECT cuenta_id FROM sesiones WHERE huella='otra'")).toEqual([
    { cuenta_id: id },
  ]);
  expect(await dobles.find((r) => r.status === 401)!.json()).toEqual(await repetido.json());
  expect(await sesiones.cuentaActual()).toEqual({ id, correo: entrada.correo });
  expect(
    await consultar("SELECT ultimo IS NOT NULL AS usado FROM factores_mfa WHERE cuenta_id=$1", id),
  ).toEqual([{ usado: true }]);
});

function erroneo(semilla: Buffer) {
  const posibles = [codigo(semilla, -1), codigo(semilla), codigo(semilla, 1)];
  return ["000000", "111111", "222222", "333333"].find((n) => !posibles.includes(n))!;
}

test("el quinto fallo bloquea la cuenta entre retos hasta cinco minutos de base, también en alta", { timeout: 35_000 }, async () => {
  const { entrada, id } = await registrar();
  const mal = erroneo(await semillaAlta());
  const contador = () =>
    consultar("SELECT fallos,ventana_inicio FROM factores_mfa WHERE cuenta_id=$1", id);
  const rechazo = await confirmar(mal);
  expect(rechazo.status).toBe(401);
  expect(await rechazo.json()).toEqual({ message: "No se pudo verificar el acceso." });
  const [primero] = await contador();
  expect(primero).toEqual({ fallos: 1, ventana_inicio: expect.any(Date) });
  await inicio(peticion(entrada));
  const semilla = await semillaAlta();
  const resultados = await Promise.all(
    Array.from({ length: 4 }, () => confirmar(erroneo(semilla))),
  );
  expect(resultados.map((r) => r.status).sort()).toEqual([401, 401, 401, 429]);
  expect(await contador()).toEqual([{ ...primero, fallos: 5 }]);
  const bloqueado = await confirmar(codigo(semilla));
  expect(bloqueado.status).toBe(429);
  expect(await bloqueado.json()).toEqual({ message: "Demasiados intentos. Espere unos minutos." });
  expect((await inicio(peticion(entrada))).status).toBe(202);
  expect((await preparar()).status).toBe(429);
  expect((await confirmar("123456")).status).toBe(429);
  expect(await contador()).toEqual([{ ...primero, fallos: 5 }]);
  expect(await sesiones.cuentaActual()).toBeNull();
  await consultar(
    "UPDATE factores_mfa SET ventana_inicio=now()-interval '5 minutes' WHERE cuenta_id=$1",
    id,
  );
  const nueva = await semillaAlta();
  expect(await contador()).toEqual([{ fallos: 0, ventana_inicio: null }]);
  expect((await confirmar(codigo(nueva))).status).toBe(200);
  principal = navegador();
  await inicio(peticion(entrada));
  for (let i = 1; i <= 5; i++)
    expect((await confirmar(erroneo(nueva))).status).toBe(i < 5 ? 401 : 429);
  expect((await preparar()).status).toBe(429);
  await consultar(
    "UPDATE factores_mfa SET ventana_inicio=now()-interval '5 minutes' WHERE cuenta_id=$1",
    id,
  );
  expect((await confirmar(erroneo(nueva))).status).toBe(401);
  expect((await contador())[0].fallos).toBe(1);
});

test("el cierre cancela el reto y la sesión y vence ambas cookies", async () => {
  const { entrada, id } = await registrar();
  const semilla = await semillaAlta();
  await confirmar(codigo(semilla));
  const otro = navegador();
  await contexto.run(otro, () => inicio(peticion(entrada)));
  principal.set(reto, otro.get(reto)!.value);
  expect((await cerrar(peticion({}))).status).toBe(200);
  for (const nombre of [sesion, reto]) {
    expect(principal.get(nombre)).toEqual({
      value: "",
      opciones: { ...atributos, expires: new Date(0), maxAge: 0 },
    });
  }
  expect(await consultar("SELECT 1 FROM sesiones WHERE cuenta_id=$1", id)).toEqual([]);
  expect((await contexto.run(otro, preparar)).status).toBe(401);
  expect((await cerrar(peticion({}))).status).toBe(200);
});

test.each(["vencido", "sin miembros", "retirada", "borrado"])(
  "denegación por %s",
  async (causa) => {
    const { id } = await registrar();
    const semilla = await semillaAlta();
    if (causa === "vencido")
      await consultar("UPDATE retos_mfa SET vence=now() WHERE cuenta_id=$1", id);
    if (causa === "sin miembros" || causa === "borrado")
      await consultar("DELETE FROM miembros WHERE cuenta_id=$1", id);
    if (causa === "retirada")
      await consultar("UPDATE cuentas SET correo='retirada:' || id, clave=NULL WHERE id=$1", id);
    if (causa === "borrado") await consultar("DELETE FROM cuentas WHERE id=$1", id);
    if (causa === "retirada" || causa === "borrado") {
      expect(await consultar("SELECT 1 FROM factores_mfa WHERE cuenta_id=$1", id)).toEqual([]);
      expect(await consultar("SELECT 1 FROM retos_mfa WHERE cuenta_id=$1", id)).toEqual([]);
    }
    expect((await preparar()).status).toBe(401);
    expect((await confirmar(codigo(semilla))).status).toBe(401);
    expect(await sesiones.cuentaActual()).toBeNull();
  },
);

test("clave independiente, válida y leída en cada operación, sin cambios parciales", async () => {
  const valida = process.env.WEB_MFA_KEY!;
  const entrada = datos();
  for (const invalida of [
    undefined,
    "",
    valida + "!",
    randomBytes(31).toString("base64"),
    randomBytes(33).toString("base64"),
    process.env.WEB_TOKEN_KEY,
  ]) {
    vi.stubEnv("WEB_MFA_KEY", invalida);
    expect((await alta(peticion(entrada))).status).toBe(503);
  }
  expect(principal.get(reto) === undefined).toBe(true);
  expect(await consultar("SELECT 1 FROM cuentas WHERE correo=$1", entrada.correo)).toEqual([]);
  vi.stubEnv("WEB_MFA_KEY", valida);
  expect((await alta(peticion(entrada))).status).toBe(202);
  const semilla = await semillaAlta();
  vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
  for (const r of [await preparar(), await confirmar(codigo(semilla))]) {
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ message: "No se pudo completar el acceso." });
  }
  expect(await sesiones.cuentaActual()).toBeNull();
  vi.stubEnv("WEB_MFA_KEY", valida);
  expect((await confirmar(codigo(semilla))).status).toBe(200);
});

test("el cifrado liga al reto, propósito y cuenta y el alta cambia el sobre", async () => {
  const { id, entrada } = await registrar();
  const semilla = await semillaAlta();
  const [pendiente] = await consultar(
    "SELECT huella, semilla_cifrada FROM retos_mfa WHERE cuenta_id=$1",
    id,
  );
  expect(pendiente.semilla_cifrada.length).toBe(61);
  const clave = Buffer.from(process.env.WEB_MFA_KEY!, "base64");
  const original = descifrar(
    pendiente.semilla_cifrada,
    clave,
    "mfa:alta:" + id + ":" + pendiente.huella,
  );
  expect(decodificarBase32(original).equals(semilla)).toBe(true);
  const otro = navegador();
  await contexto.run(otro, () => inicio(peticion(entrada)));
  await consultar(
    `UPDATE retos_mfa SET semilla_cifrada=(SELECT semilla_cifrada FROM retos_mfa
    WHERE cuenta_id=$1 AND semilla_cifrada IS NOT NULL) WHERE cuenta_id=$1 AND semilla_cifrada IS NULL`,
    id,
  );
  expect((await contexto.run(otro, preparar)).status).toBe(503);
  expect((await confirmar(codigo(semilla))).status).toBe(200);
  const [inscrito] = await consultar(
    "SELECT semilla_cifrada FROM factores_mfa WHERE cuenta_id=$1",
    id,
  );
  expect(inscrito.semilla_cifrada.length).toBe(61);
  expect(descifrar(inscrito.semilla_cifrada, clave, "mfa:factor:" + id) === original).toBe(true);
  expect(inscrito.semilla_cifrada.equals(pendiente.semilla_cifrada)).toBe(false);
  const segunda = await registrar();
  expect((await confirmar(codigo(await semillaAlta()))).status).toBe(200);
  await inicio(peticion(entrada));
  await consultar(
    `UPDATE factores_mfa SET semilla_cifrada=(SELECT semilla_cifrada FROM factores_mfa WHERE cuenta_id=$2)
    WHERE cuenta_id=$1`,
    id,
    segunda.id,
  );
  expect((await confirmar(codigo(semilla))).status).toBe(503);
  expect(await sesiones.cuentaActual()).toBeNull();
});

test.each(["google", "microsoft-entra-id"])(
  "el retorno de %s exige MFA desde el primer acceso",
  async (provider) => {
    const signIn = configuracionAuth().callbacks!.signIn!;
    const email = datos().correo;
    const sub = randomUUID();
    const account = { type: "oidc" as const, provider, providerAccountId: sub };
    const profile = { sub, email, email_verified: true, tid: "organizacion", xms_edov: true };
    expect(await signIn({ user: {}, account, profile })).toBe("/cuenta/mfa");
    expect(await sesiones.cuentaActual()).toBeNull();
    const r = await confirmar(codigo(await semillaAlta()));
    expect(r.status).toBe(200);
    const { codigosRecuperacion, ...identidad } = await r.json();
    expect(codigosRecuperacion.length).toBe(10);
    expect(identidad).toStrictEqual({ correo: email, id: expect.any(String) });
    expect(await sesiones.cuentaActual()).toStrictEqual(identidad);
    principal = navegador();
    expect(await signIn({ user: {}, account, profile })).toBe("/cuenta/mfa");
    expect(await sesiones.cuentaActual()).toBeNull();
    expect(await (await preparar()).json()).toEqual({ modo: "verificar" });
  },
);
test("conCuenta completa el reto en el mismo contexto con la clave efímera del servidor", async () => {
  const { default: config } = await import("../playwright.config");
  const { conCuenta } = await import("../recorridos/utiles");
  const servidores = config.webServer;
  if (!Array.isArray(servidores)) throw Error("Falta el servidor de prueba");
  const env = servidores[1].env!;
  expect(Boolean(servidores[0].env?.WEB_MFA_KEY)).toBe(false);
  expect(Buffer.from(env.WEB_MFA_KEY ?? "", "base64").length).toBe(32);
  expect(env.WEB_MFA_KEY === env.WEB_TOKEN_KEY).toBe(false);
  vi.stubEnv("WEB_MFA_KEY", env.WEB_MFA_KEY);
  const pasos: string[] = [];
  const page = {
    request: {
      async post(ruta: string, { data }: { data: { accion?: string } }) {
        pasos.push(ruta + " " + (data.accion ?? "alta"));
        const r = ruta === "/api/cuenta" ? await alta(peticion(data)) : await mfa(data);
        return { status: () => r.status, json: () => r.json() };
      },
    },
  };
  const originales = await conCuenta(page as unknown as import("@playwright/test").Page);
  expect(pasos).toEqual([
    "/api/cuenta alta",
    "/api/cuenta/mfa preparar",
    "/api/cuenta/mfa confirmar",
  ]);
  expect(Object.keys(originales).sort()).toEqual(["clave", "correo"]);
  expect(await sesiones.cuentaActual()).toEqual({
    correo: originales.correo,
    id: expect.any(String),
  });
});

test("si se aborta el COMMIT, no se consumen el reto ni el intervalo ni se publica la sesión", { timeout: 35_000 }, async () => {
  const { id } = await registrar();
  const semilla = await semillaAlta();
  await consultar(`CREATE FUNCTION interrumpir() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'fallo de prueba'; END; $$`);
  try {
    await consultar(`CREATE CONSTRAINT TRIGGER interrumpir AFTER INSERT ON sesiones
      DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION interrumpir()`);
    const respuesta = await confirmar(codigo(semilla));
    expect(respuesta.status).toBe(503);
    expect(await respuesta.json()).toEqual({ message: "No se pudo completar el acceso." });
    expect(principal.get(sesion) === undefined).toBe(true);
    expect(await consultar("SELECT ultimo FROM factores_mfa WHERE cuenta_id=$1", id)).toEqual([
      { ultimo: null },
    ]);
    expect(semilla.equals(await semillaAlta())).toBe(true);
  } finally {
    await consultar("DROP TRIGGER IF EXISTS interrumpir ON sesiones");
    await consultar("DROP FUNCTION interrumpir()");
  }
  expect((await confirmar(codigo(semilla))).status).toBe(200);
});

test("el cierre también funciona con solo un reto o solo una sesión", async () => {
  const { entrada, id } = await registrar();
  const valor = principal.get(reto)!.value;
  expect((await cerrar(peticion({}))).status).toBe(200);
  principal.set(reto, valor);
  expect((await preparar()).status).toBe(401);
  expect((await inicio(peticion(entrada))).status).toBe(202);
  expect((await confirmar(codigo(await semillaAlta()))).status).toBe(200);
  expect((await cerrar(peticion({}))).status).toBe(200);
  expect(await consultar("SELECT 1 FROM sesiones WHERE cuenta_id=$1", id)).toEqual([]);
});

test("la apertura sustituye una sesión aparecida entre el primer y el segundo factor", async () => {
  const { id } = await registrar();
  const semilla = await semillaAlta();
  const alternativo = navegador();
  const otra = await contexto.run(alternativo, registrar);
  await contexto.run(alternativo, async () => {
    expect((await confirmar(codigo(await semillaAlta()))).status).toBe(200);
  });
  const anterior = alternativo.get(sesion)!.value;
  principal.set(sesion, anterior);
  expect((await confirmar(codigo(semilla))).status).toBe(200);
  expect(await consultar("SELECT 1 FROM sesiones WHERE cuenta_id=$1", otra.id)).toEqual([]);
  expect(await contexto.run(alternativo, sesiones.cuentaActual)).toBeNull();
  const actual = principal.get(sesion)!.value;
  expect(actual !== anterior && /^[\w-]{43}$/.test(actual)).toBe(true);
  const huella = createHash("sha256").update(actual).digest("hex");
  expect((await sesiones.sesionActual()) === huella).toBe(true);
  expect(
    await consultar(
      `SELECT huella=$2 AS ligada, vence BETWEEN now()+interval '6 days 23 hours' AND now()+interval '7 days' AS vigente
     FROM sesiones WHERE cuenta_id=$1`,
      id,
      huella,
    ),
  ).toEqual([{ ligada: true, vigente: true }]);
  for (const mal of [
    "!",
    "a".repeat(42),
    "a".repeat(44),
    "!" + actual,
    actual + "!",
    "!".repeat(43),
  ]) {
    principal.set(sesion, mal);
    expect((await sesiones.sesionActual()) === null).toBe(true);
  }
  for (const caracter of "Aa0-_") {
    const valor = caracter.repeat(43);
    principal.set(sesion, valor);
    expect(
      (await sesiones.sesionActual()) === createHash("sha256").update(valor).digest("hex"),
    ).toBe(true);
  }
});
test("la consulta y el cierre sin cookies no dependen de la base de datos", async () => {
  const consultas = vi.spyOn(await import("../lib/bd/conexion"), "transaccion");
  try {
    expect(await sesiones.cuentaActual()).toBeNull();
    expect((await cerrar(peticion({}))).status).toBe(200);
    expect(consultas.mock.calls.length).toBe(0);
  } finally {
    consultas.mockClear();
    consultas.mockRestore();
  }
});

test("iniciar otro reto descarta el vencido sin renovar su plazo", async () => {
  const { id, entrada } = await registrar();
  const anterior = principal.get(reto)!.value;
  await consultar("UPDATE retos_mfa SET vence=now() WHERE cuenta_id=$1", id);
  expect((await inicio(peticion(entrada))).status).toBe(202);
  expect(principal.get(reto)!.value !== anterior).toBe(true);
  expect(
    await consultar("SELECT vence>now() AS vigente FROM retos_mfa WHERE cuenta_id=$1", id),
  ).toEqual([{ vigente: true }]);
});

async function confirmarConHoraDeBase(semilla: Buffer) {
  const [{ ahora }] = await consultar("SELECT clock_timestamp() AS ahora");
  return confirmar(codigoTotp(semilla, ahora));
}

test(
  "preparar espera por el factor confirmado aun sin ventana ni alta pendiente",
  { timeout: 35_000 },
  async () => {
    const { id, entrada } = await registrar();
    expect((await confirmarConHoraDeBase(await semillaAlta())).status).toBe(200);
    expect((await inicio(peticion(entrada))).status).toBe(202);
    const pendientes: Promise<Response>[] = [];
    try {
      await transaccion(async (c) => {
        const { rowCount } = await c.query(
          `SELECT cuenta_id FROM factores_mfa WHERE cuenta_id=$1
         AND semilla_cifrada IS NOT NULL AND ventana_inicio IS NULL FOR UPDATE`,
          [id],
        );
        expect(rowCount).toBe(1);
        const retoVigente = await c.query(
          `SELECT 1 FROM retos_mfa WHERE cuenta_id=$1 AND semilla_cifrada IS NULL
         AND vence>clock_timestamp() AND huella=$2`,
          [id, createHash("sha256").update(principal.get(reto)!.value).digest("hex")],
        );
        expect(retoVigente.rowCount).toBe(1);
        pendientes.push(preparar());
        await expect
          .poll(
            async () => {
              await c.query("SELECT pg_stat_clear_snapshot()");
              const espera = await c.query(
                `SELECT 1 FROM pg_stat_activity WHERE pg_backend_pid() = ANY(pg_blocking_pids(pid))
           AND query = 'SELECT cuenta_id FROM factores_mfa WHERE cuenta_id=$1 FOR UPDATE'`,
              );
              return espera.rowCount;
            },
            { timeout: 5000 },
          )
          .toBe(1);
      });
      const respuesta = await pendientes[0];
      expect(respuesta.status).toBe(200);
      expect(isDeepStrictEqual(await respuesta.json(), { modo: "verificar" })).toBe(true);
    } finally {
      await Promise.allSettled(pendientes);
    }
  },
);

function observarSesiones(c: PoolClient) {
  const espia = vi.spyOn(c, "query");
  return {
    borrados() {
      let total = 0;
      for (const [sql] of espia.mock.calls) {
        if (typeof sql === "string" && /^DELETE FROM sesiones\b/i.test(sql)) total++;
      }
      return total;
    },
    limpiar() {
      espia.mockClear();
      espia.mockRestore();
    },
  };
}

test(
  "iniciarReto solo solicita borrar una sesión si este navegador la tiene",
  { timeout: 35_000 },
  async () => {
    const { id, entrada } = await registrar();
    const alta = await confirmarConHoraDeBase(await semillaAlta());
    expect(alta.status).toBe(200);
    const { codigosRecuperacion } = await alta.json();
    const cuenta = { id, correo: entrada.correo };
    const otra = await sesiones.sesionActual();
    const vigentes = async () =>
      (await consultar("SELECT huella FROM sesiones WHERE cuenta_id=$1 AND vence>now()", id))
        .map((s) => s.huella)
        .sort();

    async function observarInicio(esperados: number) {
      let consultas: ReturnType<typeof observarSesiones> | undefined;
      try {
        const creado = await iniciarReto(async (c) => {
          consultas = observarSesiones(c);
          return cuenta;
        });
        expect(creado).toBe(true);
        expect(consultas?.borrados()).toBe(esperados);
      } finally {
        consultas?.limpiar();
      }
    }

    await contexto.run(navegador(), async () => {
      expect((await sesiones.sesionActual()) === null).toBe(true);
      await observarInicio(0);
      expect(isDeepStrictEqual(await vigentes(), [otra])).toBe(true);
      expect((await mfa({ accion: "recuperar", codigo: codigosRecuperacion[0] })).status).toBe(200);
      const actual = await sesiones.sesionActual();
      expect(isDeepStrictEqual(await vigentes(), [actual, otra].sort())).toBe(true);
      await observarInicio(1);
      expect((await sesiones.sesionActual()) === null).toBe(true);
      expect(isDeepStrictEqual(await vigentes(), [otra])).toBe(true);
    });
    expect(isDeepStrictEqual(await sesiones.cuentaActual(), cuenta)).toBe(true);
  },
);

test("la fila de contador sin semilla permite preparar el alta y luego solo verificar", async () => {
  const { id, entrada } = await registrar();
  expect(isDeepStrictEqual(
    await consultar("SELECT semilla_cifrada, ultimo FROM factores_mfa WHERE cuenta_id=$1", id),
    [{ semilla_cifrada: null, ultimo: null }],
  )).toBe(true);
  const semilla = await semillaAlta();
  expect(await sesiones.cuentaActual()).toBeNull();
  expect(principal.get(sesion) === undefined).toBe(true);
  expect((await confirmarConHoraDeBase(semilla)).status).toBe(200);
  expect((await inicio(peticion(entrada))).status).toBe(202);
  expect(await (await preparar()).json()).toStrictEqual({ modo: "verificar" });
});

test(
  "el contador solo no permite renovar ni sustituir, tampoco con alta pendiente",
  { timeout: 35_000 },
  async () => {
    const { id } = await registrar();
    const plantado = "a".repeat(20);
    await consultar(
      "INSERT INTO codigos_recuperacion_mfa(cuenta_id,huella) VALUES ($1,$2)",
      id,
      createHash("sha256").update(plantado).digest("hex"),
    );
    expect((await mfa({ accion: "reinscribir", codigo: plantado })).status).toBe(401);
    const semilla = await semillaAlta();
    const [{ ahora }] = await consultar("SELECT clock_timestamp() AS ahora");
    for (const accion of ["regenerar", "reinscribir"]) {
      expect((await mfa({ accion, codigo: codigoTotp(semilla, ahora) })).status).toBe(401);
    }
    expect((await mfa({ accion: "reinscribir", codigo: plantado })).status).toBe(401);
    expect(
      await consultar(
        `SELECT fallos, semilla_cifrada IS NULL AS sin_factor, usado_en IS NULL AS disponible
     FROM factores_mfa JOIN codigos_recuperacion_mfa USING (cuenta_id) WHERE cuenta_id=$1`,
        id,
      ),
    ).toEqual([{ fallos: 4, sin_factor: true, disponible: true }]);
    expect((await semillaAlta()).equals(semilla)).toBe(true);
    expect(await sesiones.cuentaActual()).toBeNull();
  },
);

test("el contador solo no admite recuperación y el titular lo retira una sola vez", { timeout: 35_000 }, async () => {
  const { id: actor } = await registrar();
  const semilla = await semillaAlta();
  expect((await confirmarConHoraDeBase(semilla)).status).toBe(200);
  const [{ despacho_id }] = await consultar(
    "SELECT despacho_id FROM miembros WHERE cuenta_id=$1",
    actor,
  );
  const correo = datos().correo;
  const [{ id }] = await consultar(
    "INSERT INTO cuentas(correo,verificada) VALUES ($1,true) RETURNING id",
    correo,
  );
  await consultar("INSERT INTO miembros VALUES ($1,$2,'miembro')", despacho_id, id);
  const miembro = navegador();
  await contexto.run(miembro, async () => {
    expect(await iniciarReto(async () => ({ id, correo }))).toBe(true);
    const contador = () =>
      consultar("SELECT semilla_cifrada,fallos FROM factores_mfa WHERE cuenta_id=$1", id);
    expect(isDeepStrictEqual(await contador(), [{ semilla_cifrada: null, fallos: 0 }])).toBe(true);
    const codigo = "0123456789abcdefabcd";
    await consultar(
      "INSERT INTO codigos_recuperacion_mfa(cuenta_id,huella) VALUES ($1,$2)",
      id,
      createHash("sha256").update(codigo).digest("hex"),
    );
    const uso = () =>
      consultar("SELECT usado_en FROM codigos_recuperacion_mfa WHERE cuenta_id=$1", id);
    expect(await transaccion((c) => usarCodigoRecuperacion(c, id, codigo))).toBe(false);
    expect(await uso()).toEqual([{ usado_en: null }]);
    expect((await mfa({ accion: "recuperar", codigo })).status).toBe(401);
    expect(isDeepStrictEqual(await contador(), [{ semilla_cifrada: null, fallos: 1 }])).toBe(true);
    expect(await uso()).toEqual([{ usado_en: null }]);
    expect(await consultar("SELECT 1 FROM sesiones WHERE cuenta_id=$1", id)).toEqual([]);
    expect(await consultar("SELECT 1 FROM retos_mfa WHERE cuenta_id=$1", id)).toHaveLength(1);
    expect(miembro.get(sesion) === undefined).toBe(true);
  });

  const ajeno = "https://otra.test";
  expect((await contexto.run(miembro, () => restablecer(peticion({}, ajeno)))).status).toBe(401);
  expect((await restablecer(peticion({}, ajeno))).status).toBe(403);
  expect((await restablecer(peticion({}))).status).toBe(400);
  const propio = await restablecer(peticion({ miembroId: actor }));
  expect(propio.status).toBe(403);
  expect(await propio.json()).toStrictEqual({
    message: "No puede restablecer su propio segundo factor.",
  });
  const actividad = () =>
    consultar(
      "SELECT despacho_id,actor_id,detalle FROM actividad_despacho WHERE despacho_id=$1",
      despacho_id,
    );
  expect(await actividad()).toEqual([]);
  for (let i = 0; i < 2; i++) {
    const respuesta = await restablecer(peticion({ miembroId: id }));
    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toStrictEqual({ message: "Segundo factor restablecido." });
    for (const tabla of ["factores_mfa", "codigos_recuperacion_mfa", "retos_mfa", "sesiones"]) {
      expect(await consultar("SELECT 1 FROM " + tabla + " WHERE cuenta_id=$1", id)).toEqual([]);
    }
    expect(await actividad()).toStrictEqual([
      {
        despacho_id,
        actor_id: actor,
        detalle: "Segundo factor restablecido para " + correo,
      },
    ]);
  }

  await contexto.run(miembro, async () => {
    await iniciarReto(async () => ({ id, correo }));
    expect((await confirmarConHoraDeBase(await semillaAlta())).status).toBe(200);
    const denegada = await restablecer(peticion({ miembroId: randomUUID() }));
    expect(denegada.status).toBe(403);
    expect(await denegada.json()).toStrictEqual({
      message: "Solo el titular puede gestionar el despacho.",
    });
  });
  const [otro] = await consultar("INSERT INTO despachos DEFAULT VALUES RETURNING id");
  await consultar("INSERT INTO miembros VALUES ($1,$2,'titular')", otro.id, id);
  const multiple = await restablecer(peticion({ miembroId: id }));
  expect(multiple.status).toBe(403);
  expect(await multiple.json()).toStrictEqual({
    message: "No se puede restablecer desde aquí. Contacte con soporte.",
  });
  expect(await actividad()).toHaveLength(1);
});

test("completarAlta limita el resultado de los recorridos a la identidad", async () => {
  const { completarAlta } = await import("../recorridos/utiles");
  const { id, entrada } = await registrar();
  const request = {
    async post(_ruta: string, { data }: { data: unknown }) {
      const r = await mfa(data);
      return { status: () => r.status, json: () => r.json() };
    },
  };
  const cuenta = await completarAlta(
    request as unknown as import("@playwright/test").APIRequestContext,
    entrada.correo,
  );
  expect(Object.keys(cuenta).sort()).toEqual(["correo", "id"]);
  expect(cuenta).toStrictEqual({ id, correo: entrada.correo });
});
