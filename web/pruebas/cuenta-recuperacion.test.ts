import { createHash, randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { POST as restablecerMfa } from "../app/api/cuenta/mfa/restablecer/route";
import { POST as mfa } from "../app/api/cuenta/mfa/route";
import { transaccion } from "../lib/bd/conexion";
import { confirmarReto, iniciarReto, nombreReto, nombreSesion } from "../lib/cuenta/mfa";
import { usarCodigoRecuperacion } from "../lib/cuenta/recuperacion";
import { cuentaActual, type Cuenta } from "../lib/cuenta/sesion";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { aleatorio, prepararEsquema } from "./aislamiento";

const cookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) => ({ value: cookies.get(nombre) }),
    set: (nombre: string, valor: string) => cookies.set(nombre, valor),
  }),
}));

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
function peticion(datos: unknown, origin = origen) {
  return new Request(origen + "/api/cuenta/mfa", {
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
  expect(datos.modo).toBe("alta");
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
  expect(identidad).toStrictEqual(cuenta);
  expect(Array.isArray(codigosRecuperacion)).toBe(true);
  expect(codigosRecuperacion.length).toBe(10);
  expect(new Set(codigosRecuperacion).size).toBe(10);
  expect(codigosRecuperacion.every((s: string) => /^[0-9a-f]{20}$/.test(s))).toBe(true);
  return codigosRecuperacion;
}

async function inscribir(cuenta: Cuenta) {
  const semilla = await preparar(cuenta);
  const lote = await codigos(await enviar(await confirmar(semilla)), cuenta);
  expect(await cuentaActual()).toStrictEqual(cuenta);
  return { semilla, lote };
}

test("el alta entrega diez códigos una vez y solo persiste sus huellas", async () => {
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
  expect(filas.map((f) => f.huella).sort()).toEqual(lote.map(hash).sort());
  expect(filas.every((f) => f.usado_en === null)).toBe(true);
  expect(await cuentaActual()).toStrictEqual(cuenta);
  cookies.set(nombreReto, reto);
  expect((await enviar(datos)).status).toBe(401);
  await primerFactor(cuenta);
  expect(await (await enviar({ accion: "preparar" })).json()).toStrictEqual({ modo: "verificar" });
});

test("recuperar exige un reto y valida tanto el cuerpo externo como el interno", async () => {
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

test("la migración enlaza los códigos al factor y exige una huella única", async () => {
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

test("solo la respuesta del alta lleva los códigos, nunca la cuenta para abrir sesión", async () => {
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

test("el consumo único cierra todos los retos y conserva el factor, el intervalo y el lote", async () => {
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
  expect(await factor()).toEqual(anterior);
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

test("el consumo directo también exige exactamente veinte hexadecimales minúsculos", async () => {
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

async function impedirInsercion(
  tabla: "sesiones" | "actividad_despacho",
  prueba: () => Promise<void>,
) {
  await consulta(`CREATE FUNCTION interrumpir() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'fallo de prueba'; END; $$`);
  await consulta(`CREATE CONSTRAINT TRIGGER interrumpir AFTER INSERT ON ${tabla}
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION interrumpir()`);
  try {
    await prueba();
  } finally {
    await consulta("DROP TRIGGER interrumpir ON " + tabla);
    await consulta("DROP FUNCTION interrumpir()");
  }
}

test("un fallo al confirmar la sesión revierte la entrega o consumo y conserva el reto", async () => {
  const cuenta = await crear();
  const semilla = await preparar(cuenta);
  async function abortar(accion: () => Promise<Response>) {
    const reto = cookies.get(nombreReto);
    const previo = await estado(cuenta.id);
    await impedirInsercion("sesiones", async () => {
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
  const r = await restablecerMfa(peticion(datos, origin));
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

test("el titular revoca todo una vez sin recibir códigos y el miembro vuelve a inscribirse", async () => {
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

test("el restablecimiento relee la membresía tras esperar el alta en otro despacho", async () => {
  const { miembro, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  const otro = await despacho();
  let pendiente: ReturnType<typeof retirar> | undefined;
  await transaccion(async (c) => {
    await c.query("SELECT id FROM cuentas WHERE id=$1 FOR SHARE", [miembro.id]);
    await c.query("INSERT INTO miembros VALUES ($1,$2,'miembro')", [otro, miembro.id]);
    pendiente = retirar();
    // Esperar al bloqueo real antes del COMMIT, sin depender de una pausa fija.
    await expect
      .poll(
        async () => {
          const { rows } = await c.query(
            `SELECT EXISTS (SELECT 1 FROM pg_stat_activity
           WHERE pg_backend_pid() = ANY(pg_blocking_pids(pid))) AS esperando`,
          );
          return rows[0].esperando;
        },
        { timeout: 2500 },
      )
      .toBe(true);
  });
  expect(await pendiente).toStrictEqual(multiple);
  expect(await estado(miembro.id)).toEqual(previo);
  expect(await actividad()).toEqual([]);
});

test("si falla la actividad no se confirma ninguna revocación", async () => {
  const { miembro, sesionMiembro, reto, lote, retirar, actividad } = await equipo();
  const previo = await estado(miembro.id);
  await impedirInsercion("actividad_despacho", async () => {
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
