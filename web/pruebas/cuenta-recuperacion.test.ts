import { createHash, randomBytes, randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import type { PoolClient } from "pg";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { POST as restablecerMfa } from "../app/api/cuenta/mfa/restablecer/route";
import { POST as mfa } from "../app/api/cuenta/mfa/route";
import { transaccion } from "../lib/bd/conexion";
import { confirmarReto, iniciarReto, nombreReto, nombreSesion } from "../lib/cuenta/mfa";
import { restablecerSegundoFactor, usarCodigoRecuperacion } from "../lib/cuenta/recuperacion";
import { cerrarSesion, cuentaActual, type Cuenta } from "../lib/cuenta/sesion";
import { codificarBase32, codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { cifrar, descifrar } from "../lib/integraciones/cifrado";
import { aleatorio, prepararEsquema } from "./aislamiento";

const cookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) => ({ value: cookies.get(nombre) }),
    set: (nombre: string, valor: string) => cookies.set(nombre, valor),
  }),
}));

// El doble de next/headers siempre lee el mismo Map. Cada navegador conserva
// incluso los valores vacíos que publica el servidor para borrar cookies.
function navegador() {
  const guardadas = new Map<string, string>();
  function copiar(origen: typeof cookies, destino: typeof cookies) {
    destino.clear();
    for (const [nombre, valor] of origen) destino.set(nombre, valor);
  }
  return async function desde<T>(operacion: () => Promise<T>) {
    const anterior = new Map(cookies);
    copiar(guardadas, cookies);
    try {
      return await operacion();
    } finally {
      copiar(cookies, guardadas);
      copiar(anterior, cookies);
    }
  };
}

let limpiar: () => Promise<void>;
beforeAll(async () => {
  vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
  limpiar = await prepararEsquema(aleatorio());
});
beforeEach(() => cookies.clear());
afterAll(async () => {
  vi.unstubAllEnvs();
  await limpiar?.();
});

const origen = "https://mesa.test";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
function peticion(datos: unknown, origin = origen, ruta = "/api/cuenta/mfa") {
  return new Request(origen + ruta, {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(datos),
  });
}

async function enviar(datos: unknown, origin = origen) {
  const r = await mfa(peticion(datos, origin));
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  return r;
}

async function consulta(sql: string, ...args: string[]) {
  return (await transaccion((c) => c.query(sql, args))).rows;
}

async function despacho(): Promise<string> {
  const [fila] = await consulta("INSERT INTO despachos DEFAULT VALUES RETURNING id");
  return fila.id;
}

async function crear(despachoId?: string): Promise<Cuenta> {
  const [cuenta] = await consulta(
    "INSERT INTO cuentas(correo,verificada) VALUES ($1,true) RETURNING id,correo",
    randomUUID() + "@ejemplo.test",
  );
  await consulta(
    "INSERT INTO miembros(despacho_id,cuenta_id,rol) VALUES ($1,$2,$3)",
    despachoId ?? (await despacho()),
    cuenta.id,
    despachoId ? "miembro" : "titular",
  );
  return { id: cuenta.id, correo: cuenta.correo };
}

async function primerFactor(cuenta: Cuenta) {
  expect(await iniciarReto(async () => cuenta)).toBe(true);
  return cookies.get(nombreReto)!;
}

async function preparar(cuenta: Cuenta) {
  await primerFactor(cuenta);
  const r = await enviar({ accion: "preparar" });
  expect(r.status).toBe(200);
  const datos = await r.json();
  expect(Object.keys(datos).sort()).toEqual(["modo", "semilla"]);
  expect(datos.modo === "alta").toBe(true);
  return decodificarBase32(datos.semilla);
}

async function confirmar(semilla: Buffer) {
  const [{ ahora }] = await consulta("SELECT clock_timestamp() AS ahora");
  return { accion: "confirmar", codigo: codigoTotp(semilla, ahora) };
}
const recuperar = (codigo: string) => enviar({ accion: "recuperar", codigo });

async function codigos(r: Response, cuenta: Cuenta): Promise<string[]> {
  expect(r.status).toBe(200);
  const { codigosRecuperacion, ...identidad } = await r.json();
  expect(isDeepStrictEqual(identidad, cuenta)).toBe(true);
  expect(Array.isArray(codigosRecuperacion)).toBe(true);
  expect(codigosRecuperacion.length).toBe(10);
  expect(new Set(codigosRecuperacion).size).toBe(10);
  expect(codigosRecuperacion.every((s: string) => /^[0-9a-f]{20}$/.test(s))).toBe(true);
  return codigosRecuperacion;
}

async function inscribir(cuenta: Cuenta) {
  const semilla = await preparar(cuenta);
  const lote = await codigos(await enviar(await confirmar(semilla)), cuenta);
  expect(isDeepStrictEqual(await cuentaActual(), cuenta)).toBe(true);
  return { semilla, lote };
}

test("el alta entrega diez códigos una vez y solo persiste sus huellas", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  const semilla = await preparar(cuenta);
  const reto = cookies.get(nombreReto)!;
  const datos = await confirmar(semilla);
  const respuestas = await Promise.all([enviar(datos), enviar(datos)]);
  expect(respuestas.map((r) => r.status).sort()).toEqual([200, 401]);
  const lote = await codigos(
    respuestas.find((r) => r.status === 200)!,
    cuenta,
  );
  expect(await respuestas.find((r) => r.status === 401)!.json()).toStrictEqual({
    message: "No se pudo verificar el acceso.",
  });
  const filas = await consulta(
    "SELECT * FROM codigos_recuperacion_mfa WHERE cuenta_id=$1",
    cuenta.id,
  );
  expect(Object.keys(filas[0]).sort()).toEqual(["cuenta_id", "huella", "usado_en"]);
  expect(isDeepStrictEqual(filas.map((f) => f.huella).sort(), lote.map(hash).sort())).toBe(true);
  expect(filas.every((f) => f.usado_en === null)).toBe(true);
  expect(await cuentaActual()).toStrictEqual(cuenta);
  cookies.set(nombreReto, reto);
  expect((await enviar(datos)).status).toBe(401);
  await primerFactor(cuenta);
  expect(await (await enviar({ accion: "preparar" })).json()).toStrictEqual({ modo: "verificar" });
});

test("recuperar exige un reto y valida tanto el cuerpo externo como el interno", { timeout: 35_000 }, async () => {
  const codigo = "0123456789abcdefabcd";
  expect((await recuperar(codigo)).status).toBe(401);
  expect((await enviar({ accion: "recuperar", codigo }, "https://otra.test")).status).toBe(403);
  const mal = [
    { accion: "recuperar", codigo, cuentaId: randomUUID() },
    ...[codigo.toUpperCase(), codigo.slice(1), "x" + codigo, codigo + "x", "g".repeat(20), 1].map(
      (valor) => ({ accion: "recuperar", codigo: valor }),
    ),
  ];
  for (const datos of mal) expect((await enviar(datos)).status).toBe(400);
  for (const datos of [...mal, { accion: "preparar" }]) {
    const resultado = await transaccion((c) => confirmarReto(c, null, datos));
    expect(resultado.respuesta.status).toBe(400);
    expect(resultado.cuenta).toBeUndefined();
  }
});

test("la migración enlaza los códigos al factor y exige una huella única", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  await primerFactor(cuenta);
  const insertar = () =>
    consulta(
      "INSERT INTO codigos_recuperacion_mfa(cuenta_id,huella) VALUES($1,$2)",
      cuenta.id,
      hash("muestra"),
    );
  await insertar();
  await expect(insertar()).rejects.toMatchObject({ code: "23505" });
  await consulta("DELETE FROM factores_mfa WHERE cuenta_id=$1", cuenta.id);
  expect(
    await consulta("SELECT 1 FROM codigos_recuperacion_mfa WHERE cuenta_id=$1", cuenta.id),
  ).toEqual([]);
  await expect(insertar()).rejects.toMatchObject({ code: "23503" });
});

async function estado(id: string) {
  const [fila] = await consulta(
    `SELECT (SELECT count(*)::int FROM factores_mfa WHERE cuenta_id=$1) AS factores,
            (SELECT count(*)::int FROM retos_mfa WHERE cuenta_id=$1) AS retos,
            (SELECT count(*)::int FROM sesiones WHERE cuenta_id=$1) AS sesiones,
            (SELECT count(*)::int FROM codigos_recuperacion_mfa WHERE cuenta_id=$1) AS codigos,
            (SELECT count(*)::int FROM codigos_recuperacion_mfa
             WHERE cuenta_id=$1 AND usado_en IS NOT NULL) AS usados`,
    id,
  );
  return fila;
}
const vacio = { factores: 0, retos: 0, sesiones: 0, codigos: 0, usados: 0 };

test("solo la respuesta del alta lleva los códigos, nunca la cuenta para abrir sesión", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  const semilla = await preparar(cuenta);
  const reto = hash(cookies.get(nombreReto)!);
  expect(await estado(cuenta.id)).toEqual({ ...vacio, factores: 1, retos: 1 });
  const datos = await confirmar(semilla);
  const resultado = await transaccion((c) => confirmarReto(c, reto, datos));
  expect(Object.keys(resultado.cuenta!).sort()).toEqual(["correo", "id"]);
  expect(resultado.cuenta).toStrictEqual(cuenta);
  await codigos(resultado.respuesta, cuenta);
});

test("el consumo único cierra todos los retos y conserva el factor, el intervalo y el lote", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  const { lote } = await inscribir(cuenta);
  const factor = () =>
    consulta("SELECT semilla_cifrada,ultimo FROM factores_mfa WHERE cuenta_id=$1", cuenta.id);
  const anterior = await factor();
  const otroReto = await primerFactor(cuenta);
  await primerFactor(cuenta);
  const respuestas = await Promise.all([recuperar(lote[0]), recuperar(lote[0])]);
  expect(respuestas.map((r) => r.status).sort()).toEqual([200, 401]);
  expect(await respuestas.find((r) => r.status === 200)!.json()).toStrictEqual(cuenta);
  expect(await cuentaActual()).toStrictEqual(cuenta);
  expect(isDeepStrictEqual(await factor(), anterior)).toBe(true);
  expect(await estado(cuenta.id)).toEqual({
    factores: 1,
    retos: 0,
    sesiones: 1,
    codigos: 10,
    usados: 1,
  });
  cookies.set(nombreReto, otroReto);
  expect((await recuperar(lote[1])).status).toBe(401);
  await primerFactor(cuenta);
  expect((await recuperar(lote[0])).status).toBe(401);
  expect(await cuentaActual()).toBeNull();
  expect(await (await recuperar(lote[1])).json()).toStrictEqual(cuenta);
  expect((await estado(cuenta.id)).usados).toBe(2);
});

test("un código de otra cuenta o un reto caducado no permiten recuperar", async () => {
  const cuenta = await crear();
  const { lote } = await inscribir(cuenta);
  const otra = await crear();
  await inscribir(otra);
  await primerFactor(otra);
  const ajeno = await recuperar(lote[0]);
  expect(ajeno.status).toBe(401);
  expect(await ajeno.json()).toStrictEqual({ message: "No se pudo verificar el acceso." });
  await primerFactor(cuenta);
  await consulta("UPDATE retos_mfa SET vence=now() WHERE cuenta_id=$1", cuenta.id);
  expect((await recuperar(lote[0])).status).toBe(401);
  expect((await estado(cuenta.id)).usados).toBe(0);
  expect(await cuentaActual()).toBeNull();
  await primerFactor(cuenta);
  expect((await recuperar(lote[0])).status).toBe(200);
});

test("la ventana de cinco fallos se comparte con TOTP, incluso al renovar el reto", async () => {
  const cuenta = await crear();
  const { lote, semilla } = await inscribir(cuenta);
  await primerFactor(cuenta);
  const mal = ["000000", "111111", "222222", "333333"].find((n) =>
    [-1, 0, 1].every((i) => n !== codigoTotp(semilla, new Date(Date.now() + i * 30000))),
  )!;
  const totp = () => enviar({ accion: "confirmar", codigo: mal });
  const fallar = () => recuperar("0".repeat(20));
  expect((await totp()).status).toBe(401);
  expect((await fallar()).status).toBe(401);
  await primerFactor(cuenta);
  expect((await totp()).status).toBe(401);
  expect((await fallar()).status).toBe(401);
  expect((await fallar()).status).toBe(429);
  expect((await totp()).status).toBe(429);
  expect((await recuperar(lote[0])).status).toBe(429);
  expect((await estado(cuenta.id)).usados).toBe(0);
  const fallos = () => consulta("SELECT fallos FROM factores_mfa WHERE cuenta_id=$1", cuenta.id);
  expect(await fallos()).toEqual([{ fallos: 5 }]);
  await consulta(
    "UPDATE factores_mfa SET ventana_inicio=now()-interval '5 minutes' WHERE cuenta_id=$1",
    cuenta.id,
  );
  expect((await recuperar(lote[0])).status).toBe(200);
  expect(await fallos()).toEqual([{ fallos: 0 }]);
});

test("el consumo directo también exige exactamente veinte hexadecimales minúsculos", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  await inscribir(cuenta);
  const base = "0123456789abcdefabcd";
  for (const mal of [base.toUpperCase(), "g".repeat(20), base.slice(1), "x" + base, base + "x"]) {
    await consulta(
      "INSERT INTO codigos_recuperacion_mfa(cuenta_id,huella) VALUES($1,$2)",
      cuenta.id,
      hash(mal),
    );
    expect(await transaccion((c) => usarCodigoRecuperacion(c, cuenta.id, mal))).toBe(false);
  }
  expect((await estado(cuenta.id)).usados).toBe(0);
});

async function impedirEscritura(
  tabla: "sesiones" | "actividad_despacho" | "codigos_recuperacion_mfa" | "retos_mfa",
  prueba: () => Promise<void>,
) {
  await consulta(`CREATE FUNCTION interrumpir() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'fallo de prueba'; END; $$`);
  try {
    const operacion = tabla === "retos_mfa" ? "UPDATE" : "INSERT";
    await consulta(`CREATE CONSTRAINT TRIGGER interrumpir AFTER ${operacion} ON ${tabla}
      DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION interrumpir()`);
    await prueba();
  } finally {
    await consulta("DROP TRIGGER IF EXISTS interrumpir ON " + tabla);
    await consulta("DROP FUNCTION interrumpir()");
  }
}

test("un fallo al confirmar la sesión revierte la entrega o consumo y conserva el reto", { timeout: 35_000 }, async () => {
  const cuenta = await crear();
  const semilla = await preparar(cuenta);
  async function abortar(accion: () => Promise<Response>) {
    const reto = cookies.get(nombreReto);
    const previo = await estado(cuenta.id);
    await impedirEscritura("sesiones", async () => {
      const r = await accion();
      expect(r.status).toBe(503);
      expect(await r.json()).toStrictEqual({ message: "No se pudo completar el acceso." });
    });
    expect(await estado(cuenta.id)).toStrictEqual(previo);
    expect(Boolean(cookies.get(nombreSesion))).toBe(false);
    expect(cookies.get(nombreReto) === reto).toBe(true);
    expect(await cuentaActual()).toBeNull();
  }
  const datos = await confirmar(semilla);
  await abortar(() => enviar(datos));
  const lote = await codigos(await enviar(datos), cuenta);
  await primerFactor(cuenta);
  await abortar(() => recuperar(lote[0]));
  expect((await recuperar(lote[0])).status).toBe(200);
});

test("la retirada lógica elimina factor, retos y códigos tanto usados como disponibles", async () => {
  const cuenta = await crear();
  const { lote } = await inscribir(cuenta);
  await primerFactor(cuenta);
  expect((await recuperar(lote[0])).status).toBe(200);
  await primerFactor(cuenta);
  expect(await estado(cuenta.id)).toEqual({
    factores: 1,
    retos: 1,
    sesiones: 0,
    codigos: 10,
    usados: 1,
  });
  await consulta("UPDATE cuentas SET correo='retirada:' || id, clave=NULL WHERE id=$1", cuenta.id);
  expect(await estado(cuenta.id)).toEqual(vacio);
  expect((await recuperar(lote[1])).status).toBe(401);
});

async function restablecer(datos: unknown, origin = origen) {
  const r = await restablecerMfa(peticion(datos, origin, "/api/cuenta/mfa/restablecer"));
  expect(r.headers.get("cache-control")).toBe("private, no-store");
  return { estado: r.status, cuerpo: await r.json() };
}

async function equipo() {
  const titular = await crear();
  await inscribir(titular);
  const sesion = cookies.get(nombreSesion)!;
  const [fila] = await consulta("SELECT despacho_id FROM miembros WHERE cuenta_id=$1", titular.id);
  const despachoId: string = fila.despacho_id;
  const miembro = await crear(despachoId);
  cookies.clear();
  const { lote } = await inscribir(miembro);
  const sesionMiembro = cookies.get(nombreSesion)!;
  cookies.clear();
  const reto = await primerFactor(miembro);
  cookies.clear();
  cookies.set(nombreSesion, sesion);
  const actividad = () =>
    consulta(
      "SELECT despacho_id,actor_id,detalle FROM actividad_despacho WHERE despacho_id=$1",
      despachoId,
    );
  const retirar = () => restablecer({ miembroId: miembro.id });
  return { titular, miembro, despachoId, sesionMiembro, reto, lote, actividad, retirar };
}

const exito = { estado: 200, cuerpo: { message: "Segundo factor restablecido." } };
const multiple = {
  estado: 403,
  cuerpo: { message: "No se puede restablecer desde aquí. Contacte con soporte." },
};
const sinPermiso = {
  estado: 403,
  cuerpo: { message: "Solo el titular puede gestionar el despacho." },
};

test("el titular revoca todo una vez sin recibir códigos y el miembro vuelve a inscribirse", { timeout: 35_000 }, async () => {
  const { titular, miembro, despachoId, sesionMiembro, reto, lote, actividad, retirar } =
    await equipo();
  await consulta("INSERT INTO sesiones VALUES ('otra',$1,now()+interval '1 day')", miembro.id);
  await consulta(
    "INSERT INTO retos_mfa VALUES ($1,$2,now()+interval '1 minute')",
    hash("otro"),
    miembro.id,
  );
  expect(await estado(miembro.id)).toEqual({
    factores: 1,
    retos: 2,
    sesiones: 2,
    codigos: 10,
    usados: 0,
  });
  const antes = await estado(titular.id);
  expect(await Promise.all([retirar(), retirar()])).toStrictEqual([exito, exito]);
  expect(await estado(miembro.id)).toEqual(vacio);
  expect(await estado(titular.id)).toEqual(antes);
  expect(await cuentaActual()).toEqual(titular);
  expect(await actividad()).toStrictEqual([
    {
      despacho_id: despachoId,
      actor_id: titular.id,
      detalle: "Segundo factor restablecido para " + miembro.correo,
    },
  ]);
  cookies.set(nombreSesion, sesionMiembro);
  cookies.set(nombreReto, reto);
  expect(await cuentaActual()).toBeNull();
  expect((await recuperar(lote[0])).status).toBe(401);
  const nueva = await inscribir(miembro);
  expect(nueva.lote.some((s) => lote.includes(s))).toBe(false);
  await primerFactor(miembro);
  expect((await recuperar(lote[0])).status).toBe(401);
  expect((await recuperar(nueva.lote[0])).status).toBe(200);
});

test("sesión, origen, UUID estricto, titularidad única, pertenencia y propio, en ese orden", async () => {
  const { titular, miembro, sesionMiembro, reto, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  const propio = await estado(titular.id);
  const sesion = cookies.get(nombreSesion)!;
  cookies.clear();
  cookies.set(nombreReto, reto);
  const otro = "https://otra.test";
  expect(await restablecer({}, otro)).toStrictEqual({
    estado: 401,
    cuerpo: { message: "Inicie sesión para gestionar su despacho." },
  });
  cookies.set(nombreSesion, sesionMiembro);
  expect(await restablecer({}, otro)).toStrictEqual({
    estado: 403,
    cuerpo: { message: "Abra Mi despacho y vuelva a intentarlo desde allí." },
  });
  for (const mal of [
    null,
    {},
    { miembroId: "x" },
    { miembroId: miembro.id, correo: miembro.correo },
  ]) {
    expect(await restablecer(mal)).toStrictEqual({
      estado: 400,
      cuerpo: { message: "Revise los datos del despacho y vuelva a intentarlo." },
    });
  }
  expect(await restablecer({ miembroId: randomUUID() })).toStrictEqual(sinPermiso);
  cookies.set(nombreSesion, sesion);
  for (const miembroId of [randomUUID(), (await crear()).id]) {
    expect(await restablecer({ miembroId })).toStrictEqual({
      estado: 404,
      cuerpo: { message: "Revise la lista de miembros del despacho." },
    });
  }
  for (const miembroId of [titular.id, titular.id.toUpperCase()]) {
    expect(await restablecer({ miembroId })).toStrictEqual({
      estado: 403,
      cuerpo: { message: "No puede restablecer su propio segundo factor." },
    });
  }
  await consulta("INSERT INTO miembros VALUES ($1,$2,'titular')", await despacho(), titular.id);
  expect(await retirar()).toStrictEqual(sinPermiso);
  expect(await estado(miembro.id)).toEqual(previo);
  expect(await estado(titular.id)).toEqual(propio);
  expect(await actividad()).toEqual([]);
});

test.each(["titular", "miembro"])("otra membresía como %s da el mismo 403 neutro", async (rol) => {
  const { miembro, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  await consulta("INSERT INTO miembros VALUES ($1,$2,$3)", await despacho(), miembro.id, rol);
  expect(await retirar()).toStrictEqual(multiple);
  expect(await estado(miembro.id)).toEqual(previo);
  expect(await actividad()).toEqual([]);
});

test("el restablecimiento relee la membresía tras esperar el alta en otro despacho", { timeout: 35_000 }, async () => {
  const { miembro, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  const otro = await despacho();
  let pendiente: ReturnType<typeof retirar> | undefined;
  try {
    await transaccion(async (c) => {
      await c.query("SELECT id FROM cuentas WHERE id=$1 FOR SHARE", [miembro.id]);
      await c.query("INSERT INTO miembros VALUES ($1,$2,'miembro')", [otro, miembro.id]);
      pendiente = retirar();
      await esperarBloqueo(c, "destino");
    });
    expect(isDeepStrictEqual(await pendiente, multiple)).toBe(true);
  } finally {
    await Promise.allSettled([pendiente]);
  }
  expect(await estado(miembro.id)).toEqual(previo);
  expect(await actividad()).toEqual([]);
});

test("si falla la actividad no se confirma ninguna revocación", { timeout: 35_000 }, async () => {
  const { miembro, sesionMiembro, reto, lote, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  await impedirEscritura("actividad_despacho", async () => {
    expect(await retirar()).toStrictEqual({
      estado: 503,
      cuerpo: { message: "No se pudo actualizar el despacho. Inténtelo de nuevo más tarde." },
    });
  });
  expect(await estado(miembro.id)).toEqual(previo);
  expect(await actividad()).toEqual([]);
  cookies.set(nombreSesion, sesionMiembro);
  cookies.set(nombreReto, reto);
  expect(await cuentaActual()).toStrictEqual(miembro);
  expect((await recuperar(lote[0])).status).toBe(200);
});

test.each(["sesiones", "retos_mfa", "factores_mfa"])(
  "también anota una sola vez cuando solo queda estado en %s",
  async (tabla) => {
    const { miembro, retirar, actividad } = await equipo();
    for (const otra of ["sesiones", "retos_mfa", "factores_mfa"]) {
      if (otra !== tabla) await consulta("DELETE FROM " + otra + " WHERE cuenta_id=$1", miembro.id);
    }
    expect(await retirar()).toStrictEqual(exito);
    expect(await estado(miembro.id)).toEqual(vacio);
    expect(await retirar()).toStrictEqual(exito);
    expect(await actividad()).toHaveLength(1);
  },
);

async function conFactor() {
  const cuenta = await crear();
  cookies.clear();
  const { semilla, lote } = await inscribir(cuenta);
  const sesion = cookies.get(nombreSesion)!;
  // El alta pertenece a un intervalo pasado. Otro navegador conserva su sesión.
  await consulta("UPDATE factores_mfa SET ultimo=0 WHERE cuenta_id=$1", cuenta.id);
  cookies.clear();
  const reto = await primerFactor(cuenta);
  return { cuenta, semilla, lote, sesion, reto };
}

async function instantanea(id: string) {
  const [fila] = await consulta(
    `SELECT (SELECT to_jsonb(f) FROM factores_mfa f WHERE cuenta_id=$1) AS factor,
            (SELECT jsonb_agg(r ORDER BY huella) FROM retos_mfa r WHERE cuenta_id=$1) AS retos,
            (SELECT jsonb_agg(s ORDER BY huella) FROM sesiones s WHERE cuenta_id=$1) AS sesiones,
            (SELECT jsonb_agg(c ORDER BY huella) FROM codigos_recuperacion_mfa c WHERE cuenta_id=$1) AS lote`,
    id,
  );
  return fila;
}

async function comprobarHuellas(cuenta: Cuenta, antiguos: string[], nuevos: string[]) {
  const filas = await consulta(
    "SELECT huella, usado_en FROM codigos_recuperacion_mfa WHERE cuenta_id=$1",
    cuenta.id,
  );
  expect(filas.every((f) => f.usado_en === null)).toBe(true);
  expect(isDeepStrictEqual(filas.map((f) => f.huella).sort(), nuevos.map(hash).sort())).toBe(true);
  expect(nuevos.some((codigo) => antiguos.includes(codigo))).toBe(false);
}

async function comprobarLote(cuenta: Cuenta, antiguos: string[], nuevos: string[]) {
  await comprobarHuellas(cuenta, antiguos, nuevos);
  await transaccion(async (c) => {
    for (const codigo of antiguos) {
      expect(await usarCodigoRecuperacion(c, cuenta.id, codigo)).toBe(false);
    }
  });
  await primerFactor(cuenta);
  expect((await recuperar(antiguos[0])).status).toBe(401);
  expect((await recuperar(nuevos[0])).status).toBe(200);
  await primerFactor(cuenta);
  expect((await recuperar(nuevos[0])).status).toBe(401);
}

async function pruebaActual(semilla: Buffer) {
  const [{ ahora }] = await consulta("SELECT clock_timestamp() AS ahora");
  return { codigo: codigoTotp(semilla, ahora), paso: String(Math.floor(ahora.getTime() / 30_000)) };
}

async function falloGenerico(r: Response) {
  expect(r.status).toBe(503);
  expect(isDeepStrictEqual(await r.json(), { message: "No se pudo completar el acceso." })).toBe(
    true,
  );
}

const regenerar = (codigo: string) => enviar({ accion: "regenerar", codigo });
const reinscribir = (codigo: string) => enviar({ accion: "reinscribir", codigo });

test(
  "regenerar reemplaza solo el lote propio, avanza el intervalo y conserva factor y sesiones",
  { timeout: 35_000 },
  async () => {
    const otra = await conFactor();
    const ajeno = await instantanea(otra.cuenta.id);
    const { cuenta, lote, semilla, sesion } = await conFactor();
    await transaccion((c) => usarCodigoRecuperacion(c, cuenta.id, lote[1]));
    await primerFactor(cuenta);
    const previo = await instantanea(cuenta.id);
    const { codigo, paso } = await pruebaActual(semilla);
    const nuevos = await codigos(await regenerar(codigo), cuenta);
    expect(await cuentaActual()).toEqual(cuenta);
    expect(cookies.get(nombreReto) === "").toBe(true);
    const actual = await instantanea(cuenta.id);
    expect(actual.retos === null).toBe(true);
    expect(isDeepStrictEqual(actual.factor, { ...previo.factor, ultimo: Number(paso) })).toBe(true);
    expect(actual.sesiones.length).toBe(2);
    expect(actual.sesiones.some((s: { huella: string }) => s.huella === hash(sesion))).toBe(true);
    await primerFactor(cuenta);
    expect((await regenerar(codigo)).status).toBe(401);
    expect((await enviar({ accion: "confirmar", codigo })).status).toBe(401);
    await comprobarLote(cuenta, lote, nuevos);
    expect(isDeepStrictEqual(await instantanea(otra.cuenta.id), ajeno)).toBe(true);
  },
);

test(
  "regenerar entrega los códigos solo al cliente y mantiene mínima la identidad interna",
  { timeout: 35_000 },
  async () => {
    const { cuenta, reto, semilla } = await conFactor();
    const { codigo } = await pruebaActual(semilla);
    const resultado = await transaccion((c) =>
      confirmarReto(c, hash(reto), { accion: "regenerar", codigo }),
    );
    await codigos(resultado.respuesta, cuenta);
    expect(isDeepStrictEqual(resultado.cuenta, cuenta)).toBe(true);
  },
);

test.each(["sesiones", "codigos_recuperacion_mfa"] as const)(
  "regenerar revierte todo al fallar la inserción en %s",
  { timeout: 35_000 },
  async (tabla) => {
    const { cuenta, semilla, lote } = await conFactor();
    await transaccion((c) => usarCodigoRecuperacion(c, cuenta.id, lote[2]));
    await primerFactor(cuenta);
    const previo = await instantanea(cuenta.id);
    const navegador = new Map(cookies);
    const { codigo } = await pruebaActual(semilla);
    await impedirEscritura(tabla, async () => falloGenerico(await regenerar(codigo)));
    expect(isDeepStrictEqual(cookies, navegador)).toBe(true);
    expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
    await codigos(await regenerar(codigo), cuenta);
  },
);

test(
  "regenerar y reinscribir exigen reto vigente de un miembro incluso con sesión",
  { timeout: 35_000 },
  async () => {
    const { cuenta, semilla, lote, sesion, reto } = await conFactor();
    const intentar = async () => {
      const previo = await instantanea(cuenta.id);
      expect((await regenerar((await pruebaActual(semilla)).codigo)).status).toBe(401);
      expect((await reinscribir(lote[0])).status).toBe(401);
      expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
    };
    cookies.clear();
    cookies.set(nombreSesion, sesion);
    expect(await cuentaActual()).toEqual(cuenta);
    await intentar();
    cookies.clear();
    cookies.set(nombreReto, reto);
    await consulta("UPDATE retos_mfa SET vence=now() WHERE cuenta_id=$1", cuenta.id);
    await intentar();
    await primerFactor(cuenta);
    await consulta("DELETE FROM miembros WHERE cuenta_id=$1", cuenta.id);
    await intentar();
  },
);

async function pendiente(r: Response) {
  expect(r.status).toBe(200);
  const datos = await r.json();
  expect(Object.keys(datos).sort()).toEqual(["modo", "semilla"]);
  expect(datos.modo === "reinscribir").toBe(true);
  expect(/^[A-Z2-7]{32}$/.test(datos.semilla)).toBe(true);
  return decodificarBase32(datos.semilla);
}

test(
  "reinscribir con código mantiene el factor y las sesiones, solo reabre ese reto y cambia todo al confirmar",
  { timeout: 35_000 },
  async () => {
    const otra = await conFactor();
    const ajeno = await instantanea(otra.cuenta.id);
    const { cuenta, lote, reto: descartado, semilla: antigua } = await conFactor();
    const reto = await primerFactor(cuenta);
    const previo = await instantanea(cuenta.id);
    const navegador = new Map(cookies);
    const semilla = await pendiente(await reinscribir(lote[0]));
    const inicio = await instantanea(cuenta.id);
    expect(isDeepStrictEqual(inicio.factor, previo.factor)).toBe(true);
    expect(isDeepStrictEqual(inicio.sesiones, previo.sesiones)).toBe(true);
    expect(inicio.retos.length).toBe(1);
    const original = previo.retos.find((r: { huella: string }) => r.huella === hash(reto));
    expect(inicio.retos[0].huella === hash(reto) && inicio.retos[0].vence === original.vence).toBe(
      true,
    );
    expect(isDeepStrictEqual(cookies, navegador)).toBe(true);
    expect(await cuentaActual()).toBeNull();
    expect((await estado(cuenta.id)).usados).toBe(1);
    cookies.set(nombreReto, descartado);
    expect((await enviar({ accion: "preparar" })).status).toBe(401);
    cookies.set(nombreReto, reto);
    for (let i = 0; i < 2; i++) {
      expect((await pendiente(await enviar({ accion: "preparar" }))).equals(semilla)).toBe(true);
    }
    expect(isDeepStrictEqual(await instantanea(cuenta.id), inicio)).toBe(true);
    expect((await regenerar((await pruebaActual(antigua)).codigo)).status).toBe(401);
    expect((await reinscribir(lote[1])).status).toBe(401);
    expect((await recuperar(lote[2])).status).toBe(401);
    const trasRechazos = await instantanea(cuenta.id);
    expect(isDeepStrictEqual(trasRechazos.lote, inicio.lote)).toBe(true);
    expect(isDeepStrictEqual(trasRechazos.retos, inicio.retos)).toBe(true);
    expect(trasRechazos.factor.ultimo).toBe(0);
    expect(await cuentaActual()).toBeNull();

    // Un nuevo primer factor no hereda la autorización del otro navegador.
    await primerFactor(cuenta);
    const paso = await enviar({ accion: "preparar" });
    expect(isDeepStrictEqual(await paso.json(), { modo: "verificar" })).toBe(true);
    cookies.set(nombreReto, reto);
    const nuevos = await codigos(await enviar(await confirmar(semilla)), cuenta);
    expect(await cuentaActual()).toEqual(cuenta);
    expect(cookies.get(nombreReto) === "").toBe(true);
    const final = await instantanea(cuenta.id);
    expect(final.retos === null).toBe(true);
    expect(final.sesiones.length).toBe(1);
    expect(final.sesiones[0].huella === hash(cookies.get(nombreSesion)!)).toBe(true);
    expect(final.sesiones[0].huella !== previo.sesiones[0].huella).toBe(true);
    await comprobarLote(cuenta, lote, nuevos);
    expect(isDeepStrictEqual(await instantanea(otra.cuenta.id), ajeno)).toBe(true);
  },
);

test(
  "reinscribir y regenerar comparten los cinco fallos entre retos, códigos ajenos y TOTP repetido",
  { timeout: 35_000 },
  async () => {
    const otra = await conFactor();
    const ajeno = await instantanea(otra.cuenta.id);
    const { cuenta, lote, semilla } = await conFactor();
    const { codigo, paso } = await pruebaActual(semilla);
    await consulta("UPDATE factores_mfa SET ultimo=$2 WHERE cuenta_id=$1", cuenta.id, paso);
    const previo = await instantanea(cuenta.id);
    for (const r of [
      await reinscribir(otra.lote[0]),
      await regenerar(codigo),
      await reinscribir(codigo),
      await recuperar(otra.lote[0]),
    ]) {
      expect(r.status).toBe(401);
      expect(
        isDeepStrictEqual(await r.json(), { message: "No se pudo verificar el acceso." }),
      ).toBe(true);
    }
    const trasFallos = await instantanea(cuenta.id);
    expect(trasFallos.factor.fallos).toBe(4);
    expect(isDeepStrictEqual(trasFallos.retos, previo.retos)).toBe(true);
    expect(isDeepStrictEqual(trasFallos.lote, previo.lote)).toBe(true);
    await primerFactor(cuenta);
    expect((await reinscribir(codigo)).status).toBe(429);
    await primerFactor(cuenta);
    expect((await regenerar(codigo)).status).toBe(429);
    expect((await reinscribir(lote[0])).status).toBe(429);
    expect((await estado(cuenta.id)).usados).toBe(0);
    await consulta(
      "UPDATE factores_mfa SET ventana_inicio=now()-interval '5 minutes' WHERE cuenta_id=$1",
      cuenta.id,
    );
    await pendiente(await reinscribir(lote[0]));
    expect((await instantanea(cuenta.id)).factor.fallos).toBe(0);
    expect(isDeepStrictEqual(await instantanea(otra.cuenta.id), ajeno)).toBe(true);
  },
);

const claveDePrueba = () => Buffer.from(process.env.WEB_MFA_KEY!, "base64");

test(
  "reinscribir con TOTP separa los intervalos y contextos de ambas semillas",
  { timeout: 35_000 },
  async () => {
    const { cuenta, reto } = await conFactor();
    const clave = claveDePrueba();
    const factor = "mfa:factor:" + cuenta.id;
    const contexto = "mfa:reinscripcion:" + cuenta.id + ":" + hash(reto);
    const vieja = Buffer.alloc(20, 1);
    const sobre = cifrar(codificarBase32(vieja), clave, factor);
    await transaccion((c) =>
      c.query("UPDATE factores_mfa SET semilla_cifrada=$1 WHERE cuenta_id=$2", [sobre, cuenta.id]),
    );
    const [{ ahora }] = await consulta("SELECT clock_timestamp() AS ahora");
    const paso = Math.floor(ahora.getTime() / 30_000);
    const en = (s: Buffer, delta = 0) => codigoTotp(s, new Date((paso + delta) * 30_000));
    const codigo = en(vieja);
    // Elegir de forma determinista el par para este intervalo de la BD. Cubrir también
    // el salto al siguiente intervalo entre la lectura del reloj y la confirmación.
    const nueva = [2, 3, 4, 5]
      .map((n) => Buffer.alloc(20, n))
      .find((s) => ![en(s, -1), en(s), en(s, 1)].includes(codigo) && en(s) !== en(s, 1))!;
    expect(Boolean(nueva) && codigo !== en(nueva) && codigo !== en(nueva, -1)).toBe(true);
    const emitida = await pendiente(await reinscribir(codigo));
    const [fila] = await consulta(
      "SELECT semilla_cifrada FROM retos_mfa WHERE huella=$1",
      hash(reto),
    );
    expect(descifrar(fila.semilla_cifrada, clave, contexto) === codificarBase32(emitida)).toBe(
      true,
    );
    const inicio = await instantanea(cuenta.id);
    expect(inicio.factor.ultimo).toBe(paso);
    expect(inicio.sesiones.length).toBe(1);
    expect((await estado(cuenta.id)).usados).toBe(0);
    expect(await cuentaActual()).toBeNull();

    // Sustituir solo el valor aleatorio del reto por la segunda semilla sintética.
    await transaccion((c) =>
      c.query("UPDATE retos_mfa SET semilla_cifrada=$1 WHERE huella=$2", [
        cifrar(codificarBase32(nueva), clave, contexto),
        hash(reto),
      ]),
    );
    expect((await enviar({ accion: "confirmar", codigo })).status).toBe(401);
    const rechazo = await instantanea(cuenta.id);
    expect(rechazo.factor.fallos).toBe(1);
    expect(rechazo.factor.semilla_cifrada === inicio.factor.semilla_cifrada).toBe(true);
    expect(isDeepStrictEqual(rechazo.sesiones, inicio.sesiones)).toBe(true);
    const prueba = { accion: "confirmar", codigo: en(nueva) };
    await codigos(await enviar(prueba), cuenta);
    const [actual] = await consulta(
      "SELECT semilla_cifrada, ultimo FROM factores_mfa WHERE cuenta_id=$1",
      cuenta.id,
    );
    expect(descifrar(actual.semilla_cifrada, clave, factor) === codificarBase32(nueva)).toBe(true);
    expect(Number(actual.ultimo)).toBe(paso);
    await primerFactor(cuenta);
    expect((await enviar(prueba)).status).toBe(401);
  },
);

test(
  "reinscribir nunca acepta como sustitución un alta ordinaria ni un sobre de otro reto",
  { timeout: 35_000 },
  async () => {
    const { cuenta, reto } = await conFactor();
    const semilla = Buffer.alloc(20, 9);
    for (const contexto of [
      "mfa:alta:" + cuenta.id + ":" + hash(reto),
      "mfa:reinscripcion:" + cuenta.id + ":" + hash("otro"),
      "mfa:reinscripcion:" + randomUUID() + ":" + hash(reto),
    ]) {
      await transaccion((c) =>
        c.query("UPDATE retos_mfa SET semilla_cifrada=$1 WHERE huella=$2", [
          cifrar(codificarBase32(semilla), claveDePrueba(), contexto),
          hash(reto),
        ]),
      );
      const previo = await instantanea(cuenta.id);
      await falloGenerico(await enviar({ accion: "preparar" }));
      await falloGenerico(await enviar(await confirmar(semilla)));
      expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
      expect(await cuentaActual()).toBeNull();
    }
  },
);

for (const via of ["código", "TOTP"]) {
  test(
    "reinscribir por " + via + " tampoco consume la prueba si falla guardar la semilla",
    { timeout: 35_000 },
    async () => {
      const { cuenta, semilla, lote } = await conFactor();
      await primerFactor(cuenta);
      const prueba = via === "código" ? lote[0] : (await pruebaActual(semilla)).codigo;
      const previo = await instantanea(cuenta.id);
      const navegador = new Map(cookies);
      await impedirEscritura("retos_mfa", async () => falloGenerico(await reinscribir(prueba)));
      expect(isDeepStrictEqual(cookies, navegador)).toBe(true);
      expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
      await pendiente(await reinscribir(prueba));
    },
  );

  test.each(["cancelar", "caducar"])(
    "reinscribir por " + via + " mantiene el consumo y el factor previo al %s",
    { timeout: 35_000 },
    async (fin) => {
      const { cuenta, reto, semilla, lote } = await conFactor();
      const previo = await instantanea(cuenta.id);
      const { codigo, paso } = await pruebaActual(semilla);
      const prueba = via === "código" ? lote[0] : codigo;
      const nueva = await pendiente(await reinscribir(prueba));
      if (fin === "cancelar") {
        await cerrarSesion();
        expect((await estado(cuenta.id)).retos).toBe(0);
        cookies.set(nombreReto, reto);
      } else {
        await consulta("UPDATE retos_mfa SET vence=clock_timestamp() WHERE huella=$1", hash(reto));
      }
      expect((await enviar({ accion: "preparar" })).status).toBe(401);
      expect((await enviar(await confirmar(nueva))).status).toBe(401);
      expect(await cuentaActual()).toBeNull();
      const actual = await instantanea(cuenta.id);
      expect(isDeepStrictEqual(actual.sesiones, previo.sesiones)).toBe(true);
      expect(actual.factor.semilla_cifrada === previo.factor.semilla_cifrada).toBe(true);
      expect(actual.factor.ultimo).toBe(via === "código" ? 0 : Number(paso));
      expect((await estado(cuenta.id)).usados).toBe(via === "código" ? 1 : 0);
      await primerFactor(cuenta);
      expect((await reinscribir(prueba)).status).toBe(401);
      expect((await enviar({ accion: "preparar" })).status).toBe(200);
      expect((await recuperar(lote[1])).status).toBe(200);
    },
  );
}

test.each(["sesiones", "codigos_recuperacion_mfa"] as const)(
  "reinscribir no recupera la prueba inicial al abortar la confirmación por %s",
  { timeout: 35_000 },
  async (tabla) => {
    const { cuenta, lote, reto } = await conFactor();
    const nueva = await pendiente(await reinscribir(lote[0]));
    await primerFactor(cuenta);
    cookies.set(nombreReto, reto);
    const previo = await instantanea(cuenta.id);
    expect((await estado(cuenta.id)).usados).toBe(1);
    const navegador = new Map(cookies);
    await impedirEscritura(tabla, async () => falloGenerico(await enviar(await confirmar(nueva))));
    expect(isDeepStrictEqual(cookies, navegador)).toBe(true);
    expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
    expect(await transaccion((c) => usarCodigoRecuperacion(c, cuenta.id, lote[0]))).toBe(false);
    const prueba = await confirmar(nueva);
    const resultado = await transaccion((c) => confirmarReto(c, hash(reto), prueba));
    expect(isDeepStrictEqual(resultado.cuenta, cuenta)).toBe(true);
    await codigos(resultado.respuesta, cuenta);
  },
);

async function esperarBloqueo(c: PoolClient, consulta: "destino" | "reto", cantidad = 1) {
  const sentencia =
    consulta === "destino"
      ? "SELECT c.correo, c.id=$3 AS propio FROM cuentas c JOIN miembros m%WHERE c.id=$1 AND m.despacho_id=$2 FOR UPDATE OF c"
      : "SELECT c.id, c.correo FROM cuentas c JOIN retos_mfa r%WHERE r.huella=$1 FOR UPDATE OF c";
  await expect
    .poll(
      async () => {
        // Los clientes que acaban de conectarse pueden faltar en la instantánea anterior.
        await c.query("SELECT pg_stat_clear_snapshot()");
        // El segundo SELECT puede estar detrás del primero en la cola de la misma fila.
        const { rows } = await c.query(
          `WITH esperas AS (
             SELECT pid, pg_blocking_pids(pid) AS bloqueadores FROM pg_stat_activity
             WHERE state='active' AND wait_event_type='Lock' AND query LIKE $1
           )
           SELECT count(*)::int AS esperando FROM esperas e
           WHERE pg_backend_pid() = ANY(e.bloqueadores)
              OR EXISTS (SELECT 1 FROM esperas p WHERE p.pid = ANY(e.bloqueadores)
                         AND pg_backend_pid() = ANY(p.bloqueadores))`,
          [sentencia],
        );
        return rows[0].esperando;
      },
      { timeout: 5000 },
    )
    .toBe(cantidad);
}

test(
  "reinscribir en paralelo con el mismo código solo autoriza una vez",
  { timeout: 35_000 },
  async () => {
    const { cuenta, lote } = await conFactor();
    const intentos: Promise<Response>[] = [];
    try {
      await transaccion(async (c) => {
        await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [cuenta.id]);
        intentos.push(reinscribir(lote[0]), reinscribir(lote[0]));
        await esperarBloqueo(c, "reto", 2);
      });
      const respuestas = await Promise.all(intentos);
      expect(respuestas.map((r) => r.status).sort()).toEqual([200, 401]);
      const autorizada = await pendiente(respuestas.find((r) => r.status === 200)!);
      expect((await pendiente(await enviar({ accion: "preparar" }))).equals(autorizada)).toBe(true);
      expect((await estado(cuenta.id)).usados).toBe(1);
      expect(await cuentaActual()).toBeNull();
    } finally {
      await Promise.allSettled(intentos);
    }
  },
);

test(
  "reinscribir no se confirma si el titular revoca mientras se espera la cuenta",
  { timeout: 35_000 },
  async () => {
    const { titular, miembro, reto, lote, actividad } = await equipo();
    cookies.clear();
    cookies.set(nombreReto, reto);
    const nueva = await pendiente(await reinscribir(lote[0]));
    const datos = await confirmar(nueva);
    let intento: Promise<Response> | undefined;
    try {
      await transaccion(async (c) => {
        await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [miembro.id]);
        intento = enviar(datos);
        await esperarBloqueo(c, "reto");
        expect(await restablecerSegundoFactor(c, titular.id, miembro.id)).toStrictEqual({
          estado: exito.estado,
          message: exito.cuerpo.message,
        });
      });
      expect((await intento)?.status).toBe(401);
      expect(await estado(miembro.id)).toStrictEqual(vacio);
      expect(await actividad()).toHaveLength(1);
      expect(await cuentaActual()).toBeNull();
    } finally {
      await intento;
    }
  },
);

const rolesB = ["miembro", "titular"] as const;
type RolB = (typeof rolesB)[number];

async function conTitular() {
  const cuenta = await crear();
  const desde = navegador();
  await desde(() => inscribir(cuenta));
  // También ha de sobrevivir un reto ajeno en otro navegador.
  const alternativo = navegador();
  await alternativo(() => primerFactor(cuenta));
  const [fila] = await consulta("SELECT despacho_id FROM miembros WHERE cuenta_id=$1", cuenta.id);
  return { cuenta, desde, despachoId: fila.despacho_id as string };
}

async function variosDespachos(rolB: RolB) {
  const a = await conTitular();
  const b = rolB === "miembro" ? await conTitular() : undefined;
  const titulares = b ? [a, b] : [a];
  const idB = b?.despachoId ?? (await despacho());
  const cuenta = await crear(a.despachoId);
  await consulta("INSERT INTO miembros VALUES ($1,$2,$3)", idB, cuenta.id, rolB);
  const persona = navegador();
  const otro = navegador();
  const { semilla, lote } = await otro(() => inscribir(cuenta));
  // Como en conFactor, el intervalo de alta ya pasó.
  await consulta("UPDATE factores_mfa SET ultimo=0 WHERE cuenta_id=$1", cuenta.id);
  const reto = await persona(() => primerFactor(cuenta));

  // Filas testigo para detectar también borrados y cambios en el historial.
  await consulta(
    `INSERT INTO actividad_despacho (despacho_id, actor_id, detalle)
     SELECT despacho_id, cuenta_id, 'Actividad previa' FROM miembros
     WHERE despacho_id IN ($1,$2) AND rol='titular'`,
    a.despachoId,
    idB,
  );
  async function entorno() {
    const miembros = await consulta(
      `SELECT * FROM miembros WHERE despacho_id IN ($1,$2) ORDER BY despacho_id, cuenta_id`,
      a.despachoId,
      idB,
    );
    const actividad = await consulta(
      "SELECT * FROM actividad_despacho WHERE despacho_id IN ($1,$2) ORDER BY id",
      a.despachoId,
      idB,
    );
    const ajenas = [];
    for (const titular of titulares) ajenas.push(await instantanea(titular.cuenta.id));
    return { miembros, actividad, ajenas };
  }
  const previo = await entorno();
  expect(previo.actividad.length).toBe(2);
  expect(previo.miembros.filter((m) => m.cuenta_id === cuenta.id).length).toBe(2);
  const comprobarEntorno = async () => {
    expect(isDeepStrictEqual(await entorno(), previo)).toBe(true);
  };
  async function denegarTitulares() {
    const inicial = await instantanea(cuenta.id);
    const guardadas = await persona(async () => new Map(cookies));
    for (const titular of titulares) {
      expect(isDeepStrictEqual(await titular.desde(cuentaActual), titular.cuenta)).toBe(true);
      const resultado = await titular.desde(() => restablecer({ miembroId: cuenta.id }));
      expect(isDeepStrictEqual(resultado, multiple)).toBe(true);
      expect(isDeepStrictEqual(await instantanea(cuenta.id), inicial)).toBe(true);
      expect(await persona(async () => isDeepStrictEqual(cookies, guardadas))).toBe(true);
      await comprobarEntorno();
    }
  }
  return {
    a,
    b,
    cuenta,
    persona,
    otro,
    semilla,
    lote,
    reto,
    denegarTitulares,
    entorno,
    previo,
    comprobarEntorno,
  };
}

type Caso = Awaited<ReturnType<typeof variosDespachos>>;

async function rechazo(respuesta: Response) {
  expect(respuesta.status).toBe(401);
  expect(
    isDeepStrictEqual(await respuesta.json(), { message: "No se pudo verificar el acceso." }),
  ).toBe(true);
}

async function dejarUltimo({ cuenta, lote }: Caso) {
  await transaccion(async (c) => {
    for (const codigo of lote.slice(0, 9)) {
      expect(await usarCodigoRecuperacion(c, cuenta.id, codigo)).toBe(true);
    }
  });
  const filas = await consulta(
    "SELECT huella FROM codigos_recuperacion_mfa WHERE cuenta_id=$1 AND usado_en IS NULL",
    cuenta.id,
  );
  expect((await estado(cuenta.id)).codigos).toBe(10);
  expect(isDeepStrictEqual(filas, [{ huella: hash(lote[9]) }])).toBe(true);
  return lote[9];
}

type FilaCodigo = { huella: string; usado_en: string | null };
function comprobarConsumo(antes: FilaCodigo[], despues: FilaCodigo[], codigo: string) {
  const objetivo = hash(codigo);
  const usada = despues.find((f) => f.huella === objetivo);
  expect(antes.some((f) => f.huella === objetivo && f.usado_en === null)).toBe(true);
  expect(typeof usada?.usado_en === "string").toBe(true);
  const esperado = antes.map((f) =>
    f.huella === objetivo ? { ...f, usado_en: usada?.usado_en } : f,
  );
  expect(isDeepStrictEqual(despues, esperado)).toBe(true);
}

async function comprobarDosSesiones({ cuenta, otro }: Caso, anterior: { huella: string }) {
  const filas = await consulta(
    "SELECT to_jsonb(s) AS sesion, vence>now() AS vigente FROM sesiones s WHERE cuenta_id=$1",
    cuenta.id,
  );
  expect(filas.length).toBe(2);
  expect(filas.every((f) => f.vigente)).toBe(true);
  expect(filas.some((f) => isDeepStrictEqual(f.sesion, anterior))).toBe(true);
  expect(isDeepStrictEqual(await otro(cuentaActual), cuenta)).toBe(true);
}

test.each(rolesB)(
  "varios despachos, %s en B, ni sesión sola ni primer factor autorizan el cambio",
  { timeout: 35_000 },
  async (rol) => {
    const { cuenta, persona, otro, lote, denegarTitulares, comprobarEntorno } =
      await variosDespachos(rol);
    const previo = await instantanea(cuenta.id);
    await rechazo(await otro(() => reinscribir(lote[0])));
    const preparar = await persona(() => enviar({ accion: "preparar" }));
    expect(preparar.status).toBe(200);
    expect(isDeepStrictEqual(await preparar.json(), { modo: "verificar" })).toBe(true);
    const extra = await persona(() =>
      enviar({ accion: "reinscribir", codigo: lote[0], id: cuenta.id }),
    );
    expect(extra.status).toBe(400);
    expect(isDeepStrictEqual(await instantanea(cuenta.id), previo)).toBe(true);
    await denegarTitulares();
    expect(isDeepStrictEqual(await otro(cuentaActual), cuenta)).toBe(true);
    await comprobarEntorno();
  },
);

test.each(rolesB)(
  "varios despachos, %s en B, recuperar consume solo un código y regenerar conserva el factor",
  { timeout: 35_000 },
  async (rol) => {
    const caso = await variosDespachos(rol);
    const { cuenta, persona, lote, semilla, denegarTitulares, comprobarEntorno } = caso;
    await denegarTitulares();
    const antes = await instantanea(cuenta.id);
    const acceso = await persona(() => recuperar(lote[0]));
    expect(acceso.status).toBe(200);
    expect(isDeepStrictEqual(await acceso.json(), cuenta)).toBe(true);
    expect(isDeepStrictEqual(await persona(cuentaActual), cuenta)).toBe(true);
    const entrada = await instantanea(cuenta.id);
    comprobarConsumo(antes.lote, entrada.lote, lote[0]);
    expect(isDeepStrictEqual(entrada.factor, antes.factor)).toBe(true);
    expect(entrada.retos === null).toBe(true);
    await comprobarDosSesiones(caso, antes.sesiones[0]);

    await persona(() => primerFactor(cuenta));
    await rechazo(await persona(() => recuperar(lote[0])));
    await denegarTitulares();
    const previo = await instantanea(cuenta.id);
    const { codigo, paso } = await pruebaActual(semilla);
    const nuevos = await codigos(await persona(() => regenerar(codigo)), cuenta);
    const fin = await instantanea(cuenta.id);
    expect(isDeepStrictEqual(fin.factor, { ...previo.factor, ultimo: Number(paso) })).toBe(true);
    expect(fin.retos === null).toBe(true);
    expect(isDeepStrictEqual(await persona(cuentaActual), cuenta)).toBe(true);
    await comprobarDosSesiones(caso, antes.sesiones[0]);
    await comprobarHuellas(cuenta, lote, nuevos);
    await comprobarEntorno();
  },
);

test.each(rolesB)(
  "varios despachos, %s en B, recuperar con el último código deja una sesión sin prueba para reinscribir",
  { timeout: 35_000 },
  async (rol) => {
    const caso = await variosDespachos(rol);
    const { cuenta, persona, denegarTitulares, comprobarEntorno } = caso;
    const codigo = await dejarUltimo(caso);
    await denegarTitulares();
    const antes = await instantanea(cuenta.id);
    const acceso = await persona(() => recuperar(codigo));
    expect(acceso.status).toBe(200);
    expect(isDeepStrictEqual(await acceso.json(), cuenta)).toBe(true);
    expect(isDeepStrictEqual(await persona(cuentaActual), cuenta)).toBe(true);
    const entrada = await instantanea(cuenta.id);
    comprobarConsumo(antes.lote, entrada.lote, codigo);
    expect((await estado(cuenta.id)).usados).toBe(10);
    expect(isDeepStrictEqual(entrada.factor, antes.factor)).toBe(true);
    expect(entrada.retos === null).toBe(true);
    await rechazo(await persona(() => reinscribir(codigo)));
    expect(isDeepStrictEqual(await instantanea(cuenta.id), entrada)).toBe(true);
    await persona(() => primerFactor(cuenta));
    const previo = await instantanea(cuenta.id);
    expect(previo.retos.length).toBe(1);
    expect(previo.retos[0].semilla_cifrada === null).toBe(true);
    await rechazo(await persona(() => reinscribir(codigo)));
    const fin = await instantanea(cuenta.id);
    expect(typeof fin.factor.ventana_inicio === "string").toBe(true);
    const factor = { ...entrada.factor, fallos: 1, ventana_inicio: fin.factor.ventana_inicio };
    expect(
      isDeepStrictEqual(fin, { ...previo, factor, lote: entrada.lote, sesiones: antes.sesiones }),
    ).toBe(true);
    await denegarTitulares();
    await comprobarEntorno();
  },
);

async function iniciarCambio(caso: Caso, via: "TOTP" | "código" | "último código") {
  const { cuenta, persona, otro, lote, semilla, reto, denegarTitulares } = caso;
  const descartado = navegador();
  await descartado(() => primerFactor(cuenta));
  const codigo = via === "último código" ? await dejarUltimo(caso) : lote[0];
  await denegarTitulares();
  const antes = await instantanea(cuenta.id);
  expect(antes.retos.length).toBe(2);
  const original = antes.retos.find((r: { huella: string }) => r.huella === hash(reto));
  expect(original?.semilla_cifrada === null).toBe(true);
  const prueba = via === "TOTP" ? await pruebaActual(semilla) : { codigo, paso: null };
  const nueva = await pendiente(await persona(() => reinscribir(prueba.codigo)));
  expect(nueva.equals(semilla)).toBe(false);
  const inicio = await instantanea(cuenta.id);
  const factor =
    prueba.paso === null ? antes.factor : { ...antes.factor, ultimo: Number(prueba.paso) };
  expect(isDeepStrictEqual(inicio.factor, factor)).toBe(true);
  if (via === "TOTP") {
    expect(isDeepStrictEqual(inicio.lote, antes.lote)).toBe(true);
  } else {
    comprobarConsumo(antes.lote, inicio.lote, codigo);
    expect((await estado(cuenta.id)).usados).toBe(via === "último código" ? 10 : 1);
  }
  expect(isDeepStrictEqual(inicio.sesiones, antes.sesiones)).toBe(true);
  expect(isDeepStrictEqual(await otro(cuentaActual), cuenta)).toBe(true);
  expect(inicio.retos.length).toBe(1);
  const [vigente] = inicio.retos;
  expect(vigente.semilla_cifrada !== null).toBe(true);
  expect(isDeepStrictEqual({ ...vigente, semilla_cifrada: null }, original)).toBe(true);
  expect(
    await persona(async () => cookies.get(nombreReto) === reto && !cookies.get(nombreSesion)),
  ).toBe(true);
  await rechazo(await descartado(() => enviar({ accion: "preparar" })));
  await denegarTitulares();
  const reabierta = await pendiente(await persona(() => enviar({ accion: "preparar" })));
  expect(reabierta.equals(nueva)).toBe(true);
  expect(isDeepStrictEqual(await instantanea(cuenta.id), inicio)).toBe(true);
  return { nueva, prueba: prueba.codigo, inicio };
}

for (const rol of rolesB) {
  test.each(["TOTP", "código", "último código"] as const)(
    "varios despachos, " + rol + " en B, reinscribir con %s y confirmar en el reto original",
    { timeout: 35_000 },
    async (via) => {
      const caso = await variosDespachos(rol);
      const { cuenta, persona, otro, lote, comprobarEntorno } = caso;
      const { nueva, inicio } = await iniciarCambio(caso, via);
      // Este reto es posterior a la autorización. Debe desaparecer al confirmar.
      const posterior = navegador();
      await posterior(() => primerFactor(cuenta));
      expect((await estado(cuenta.id)).retos).toBe(2);
      const datos = await confirmar(nueva);
      const nuevos = await codigos(await persona(() => enviar(datos)), cuenta);
      const fin = await instantanea(cuenta.id);
      expect(fin.retos === null).toBe(true);
      expect(fin.sesiones.length).toBe(1);
      expect(fin.sesiones[0].huella !== inicio.sesiones[0].huella).toBe(true);
      expect(isDeepStrictEqual(await persona(cuentaActual), cuenta)).toBe(true);
      expect((await otro(cuentaActual)) === null).toBe(true);
      await rechazo(await posterior(() => enviar({ accion: "preparar" })));
      const [fila] = await consulta(
        "SELECT semilla_cifrada FROM factores_mfa WHERE cuenta_id=$1",
        cuenta.id,
      );
      const guardada = descifrar(fila.semilla_cifrada, claveDePrueba(), "mfa:factor:" + cuenta.id);
      expect(isDeepStrictEqual(guardada, codificarBase32(nueva))).toBe(true);
      await posterior(() => comprobarLote(cuenta, lote, nuevos));
      await comprobarEntorno();
    },
  );

  test.each(["TOTP", "código"] as const)(
    "varios despachos, " + rol + " en B, abandonar reinscripción por %s mantiene el consumo",
    { timeout: 35_000 },
    async (via) => {
      const caso = await variosDespachos(rol);
      const { persona, otro, cuenta, comprobarEntorno } = caso;
      const { prueba, inicio } = await iniciarCambio(caso, via);
      await persona(cerrarSesion);
      expect(isDeepStrictEqual(await instantanea(cuenta.id), { ...inicio, retos: null })).toBe(
        true,
      );
      await persona(() => primerFactor(cuenta));
      await rechazo(await persona(() => reinscribir(prueba)));
      const fin = await instantanea(cuenta.id);
      expect(fin.retos[0].semilla_cifrada === null).toBe(true);
      expect(fin.factor.semilla_cifrada === inicio.factor.semilla_cifrada).toBe(true);
      expect(isDeepStrictEqual(fin.lote, inicio.lote)).toBe(true);
      expect(isDeepStrictEqual(fin.sesiones, inicio.sesiones)).toBe(true);
      expect(isDeepStrictEqual(await otro(cuentaActual), cuenta)).toBe(true);
      await comprobarEntorno();
    },
  );
}

test.each(rolesB)(
  "varios despachos, %s en B, dos regeneraciones bloqueadas solo emiten un lote y una sesión",
  { timeout: 35_000 },
  async (rol) => {
    const caso = await variosDespachos(rol);
    const { cuenta, persona, otro, semilla, lote, reto, denegarTitulares, comprobarEntorno } = caso;
    await denegarTitulares();
    const { codigo, paso } = await pruebaActual(semilla);
    await consulta(
      "UPDATE factores_mfa SET ultimo=$2 WHERE cuenta_id=$1",
      cuenta.id,
      String(Number(paso) - 1),
    );
    const antes = await instantanea(cuenta.id);
    expect(antes.factor.ultimo).toBe(Number(paso) - 1);
    expect(antes.retos.length).toBe(1);
    expect(antes.retos[0].huella === hash(reto)).toBe(true);
    expect(antes.sesiones.length).toBe(1);
    expect(isDeepStrictEqual(await otro(cuentaActual), cuenta)).toBe(true);
    expect((await persona(cuentaActual)) === null).toBe(true);
    const respuestas = await persona(async () => {
      const intentos: Promise<Response>[] = [];
      try {
        await transaccion(async (c) => {
          await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [cuenta.id]);
          intentos.push(regenerar(codigo), regenerar(codigo));
          await esperarBloqueo(c, "reto", 2);
        });
        return await Promise.all(intentos);
      } finally {
        await Promise.allSettled(intentos);
      }
    });
    expect(respuestas.map((r) => r.status).sort()).toEqual([200, 401]);
    await rechazo(respuestas.find((r) => r.status === 401)!);
    const nuevos = await codigos(
      respuestas.find((r) => r.status === 200)!,
      cuenta,
    );
    await comprobarHuellas(cuenta, lote, nuevos);
    const fin = await instantanea(cuenta.id);
    expect(fin.retos === null).toBe(true);
    expect(isDeepStrictEqual(fin.factor, { ...antes.factor, ultimo: Number(paso) })).toBe(true);
    await comprobarDosSesiones(caso, antes.sesiones[0]);
    await comprobarEntorno();
  },
);

const sinMiembro = {
  estado: 404,
  cuerpo: { message: "Revise la lista de miembros del despacho." },
};

test(
  "un destino ya ajeno evita la relectura que sí se hace para un miembro de A y B",
  { timeout: 35_000 },
  async () => {
    const { a, b, cuenta, comprobarEntorno } = await variosDespachos("miembro");
    const antes = await instantanea(cuenta.id);
    async function observar(id: string) {
      return transaccion(async (c) => {
        const espia = vi.spyOn(c, "query");
        try {
          const resultado = await restablecerSegundoFactor(c, a.cuenta.id, id);
          const lecturas = [];
          for (const [sql] of espia.mock.calls) {
            if (typeof sql !== "string") continue;
            if (/FROM cuentas c JOIN miembros m/i.test(sql)) lecturas.push("destino");
            if (/FROM miembros\b/i.test(sql)) lecturas.push("pertenencias");
          }
          return { resultado, lecturas };
        } finally {
          espia.mockClear();
          espia.mockRestore();
        }
      });
    }
    for (const id of [b!.cuenta.id, randomUUID()]) {
      const { lecturas, resultado } = await observar(id);
      expect(lecturas).toEqual(["destino"]);
      expect(isDeepStrictEqual(resultado, { estado: 404, ...sinMiembro.cuerpo })).toBe(true);
      const respuesta = await a.desde(() => restablecer({ miembroId: id }));
      expect(isDeepStrictEqual(respuesta, sinMiembro)).toBe(true);
    }
    const { lecturas, resultado } = await observar(cuenta.id);
    expect(lecturas).toEqual(["destino", "pertenencias"]);
    expect(isDeepStrictEqual(resultado, { estado: 403, ...multiple.cuerpo })).toBe(true);
    expect(isDeepStrictEqual(await instantanea(cuenta.id), antes)).toBe(true);
    await comprobarEntorno();
  },
);

test.each(rolesB)(
  "si pierde A durante la espera del destino, queda solo B como %s y se responde 404",
  { timeout: 35_000 },
  async (rol) => {
    const { a, cuenta, entorno, previo } = await variosDespachos(rol);
    const antes = await instantanea(cuenta.id);
    const intentos: ReturnType<typeof restablecer>[] = [];
    try {
      await transaccion(async (c) => {
        await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [cuenta.id]);
        intentos.push(a.desde(() => restablecer({ miembroId: cuenta.id })));
        await esperarBloqueo(c, "destino");
        // Intercalación de prueba. El PATCH real también bloquearía el despacho.
        const baja = await c.query("DELETE FROM miembros WHERE despacho_id=$1 AND cuenta_id=$2", [
          a.despachoId,
          cuenta.id,
        ]);
        expect(baja.rowCount).toBe(1);
      });
      expect(isDeepStrictEqual(await intentos[0], sinMiembro)).toBe(true);
    } finally {
      await Promise.allSettled(intentos);
    }
    const miembros = previo.miembros.filter(
      (m) => m.despacho_id !== a.despachoId || m.cuenta_id !== cuenta.id,
    );
    expect(isDeepStrictEqual(await entorno(), { ...previo, miembros })).toBe(true);
    expect(isDeepStrictEqual(await instantanea(cuenta.id), antes)).toBe(true);
  },
);
