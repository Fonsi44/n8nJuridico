import { isDeepStrictEqual } from "node:util";
import {
  crearExpediente,
  modificarExpediente,
} from "../lib/expedientes/escritura";
import { conExpediente } from "../lib/expedientes/permisos";
import { migrar } from "../lib/bd/migraciones";
import { cuentaActual } from "../lib/cuenta/sesion";
import { cambiarDespacho } from "../lib/cuenta/despacho";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { generateKeyPair, SignJWT } from "jose";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { transaccion } from "../lib/bd/conexion";
import { nombreSesion } from "../lib/cuenta/mfa";
import {
  indiceSso,
  verificarOidc,
  type ConfianzaOidc,
} from "../lib/cuenta/oidc";
import {
  comprobarIntentoSso,
  crearIntentoSso,
  revocarVinculoSso,
} from "../lib/cuenta/sso";

const navegador = new AsyncLocalStorage<string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) =>
      nombre === nombreSesion ? { value: navegador.getStore() } : undefined,
  }),
}));
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const aleatoria = () => randomBytes(32).toString("base64url");
const esquema = aleatorio();
let limpiar: () => Promise<void>;
let par: Awaited<ReturnType<typeof generateKeyPair>>;
beforeAll(async () => {
  par = await generateKeyPair("RS256");
  limpiar = await prepararEsquema(esquema);
});
afterAll(async () => {
  await limpiar?.();
});

async function sql(texto: string, valores: unknown[] = []) {
  return (await transaccion((c) => c.query(texto, valores))).rows;
}
function configurar(): ConfianzaOidc {
  return {
    despachoId: randomUUID(),
    emisor: "https://id.example.test/",
    clienteId: randomUUID(),
    kid: "uno",
    clavePublica: par.publicKey,
    claveIndice: randomBytes(32),
  };
}
async function cuenta() {
  const id = randomUUID(),
    cookie = aleatoria(),
    correo = id + "@example.test";
  await sql("INSERT INTO cuentas(id,correo,verificada) VALUES ($1,$2,true)", [
    id,
    correo,
  ]);
  await sql(
    "INSERT INTO sesiones VALUES ($1,$2,clock_timestamp()+interval '1 day')",
    [digest(cookie), id],
  );
  return { id, cookie, correo };
}
async function vincular(
  c: ConfianzaOidc,
  persona: Awaited<ReturnType<typeof cuenta>>,
  rol = "miembro",
) {
  const id = randomUUID(),
    sujeto = randomUUID();
  await sql(
    "INSERT INTO miembros(despacho_id,cuenta_id,rol) VALUES ($1,$2,$3)",
    [c.despachoId, persona.id, rol],
  );
  const indice = await indiceSso(c, sujeto);
  await sql("INSERT INTO vinculos_sso VALUES ($1,$2,$3,$4)", [
    id,
    c.despachoId,
    persona.id,
    indice,
  ]);
  return { id, sujeto, c, persona, indice };
}
type Vinculo = Awaited<ReturnType<typeof vincular>>;
async function datos(independientes = false) {
  const a = configurar(),
    b = configurar();
  await sql("INSERT INTO despachos(id) VALUES ($1),($2)", [
    a.despachoId,
    b.despachoId,
  ]);
  // En las bajas y asignaciones se debe alcanzar primero al miembro por UUID.
  const personas = [await cuenta(), await cuenta()];
  if (independientes) personas.sort((x, y) => (x.id < y.id ? -1 : 1));
  const [comun, responsable] = personas;
  const titular = await vincular(a, responsable, "titular");
  const otro = await vincular(b, await cuenta(), "titular");
  const miembro = await vincular(a, comun);
  const segundo = await vincular(b, independientes ? await cuenta() : comun);
  return { titular, otro, miembro, segundo, ajeno: await cuenta() };
}
async function emitir(v: Vinculo) {
  const nonce = await crearIntentoSso(v.c, v.id);
  if (!nonce) throw Error("Falta el intento.");
  return nonce;
}
function firmar(
  v: Vinculo,
  nonce: string,
  cambios = {},
  clave = par.privateKey,
  vence: number | string = "5m",
) {
  return new SignJWT({
    iss: v.c.emisor,
    aud: v.c.clienteId,
    sub: v.sujeto,
    nonce,
    ...cambios,
  })
    .setProtectedHeader({ alg: "RS256", kid: v.c.kid })
    .setIssuedAt()
    .setExpirationTime(vence)
    .sign(clave);
}
const retirar = (actor: Vinculo, id: string) =>
  navegador.run(actor.persona.cookie, () => revocarVinculoSso(id));
const intentos = async (v: Vinculo) =>
  (await sql("SELECT * FROM intentos_sso WHERE vinculo_id=$1", [v.id])).length;

test("el titular revoca el vínculo y una prueba firmada pendiente ya no sirve", async () => {
  const { titular, miembro: v } = await datos();
  const nonce = await emitir(v),
    token = await firmar(v, nonce);
  expect(await retirar(titular, v.id)).toBe(204);
  expect(await intentos(v)).toBe(0);
  expect(await comprobarIntentoSso(v.c, nonce, token)).toBe(false);
});

async function existe(v: Vinculo) {
  const filas = await sql("SELECT * FROM vinculos_sso WHERE id=$1", [v.id]);
  return (
    filas.length === 1 &&
    filas[0].indice === v.indice &&
    filas[0].despacho_id === v.c.despachoId &&
    filas[0].cuenta_id === v.persona.id
  );
}

test("migración reaplicable, formatos exactos, unicidad y referencias obligatorias", async () => {
  const { miembro: v, ajeno } = await datos();
  expect((await migrar()).length).toBe(0);
  expect(
    (await sql("SELECT current_schema() AS nombre"))[0].nombre === esquema,
  ).toBe(true);
  const vinculo =
    "INSERT INTO vinculos_sso(despacho_id,cuenta_id,indice) VALUES ($1,$2,$3)";
  const intento = "INSERT INTO intentos_sso VALUES ($1,$2,clock_timestamp())";
  const valido = digest(aleatoria());
  async function rechaza(texto: string, valores: unknown[], codigo: string) {
    const resultado = await sql(texto, valores).then(
      () => false,
      (e: unknown) => e instanceof Error && "code" in e && e.code === codigo,
    );
    expect(resultado).toBe(true);
  }
  await rechaza(vinculo, [v.c.despachoId, ajeno.id, valido], "23503");
  await rechaza(vinculo, [v.c.despachoId, v.persona.id, v.indice], "23505");
  await rechaza(intento, [valido, randomUUID()], "23503");
  for (const mal of [
    "a".repeat(63),
    "a".repeat(65),
    "A".repeat(64),
    "z".repeat(64),
    valido + "\n",
  ]) {
    await rechaza(vinculo, [v.c.despachoId, v.persona.id, mal], "23514");
    await rechaza(intento, [mal, v.id], "23514");
  }
  await sql(intento, [valido, v.id]);
  await rechaza(intento, [valido, v.id], "23505");
  const columnas =
    await sql(`SELECT column_name FROM information_schema.columns WHERE table_schema=current_schema()
    AND table_name IN ('vinculos_sso','intentos_sso') ORDER BY table_name,ordinal_position`);
  expect(columnas.map((x) => x.column_name).join(",")).toBe(
    "huella,vinculo_id,vence,id,despacho_id,cuenta_id,indice",
  );
});

async function estado() {
  const tablas = [
    "cuentas",
    "sesiones",
    "miembros",
    "identidades",
    "despachos",
    "actividad",
    "actividad_despacho",
    "retos_mfa",
    "factores_mfa",
  ];
  return Promise.all(
    tablas.map(
      async (tabla) =>
        (
          await sql(
            "SELECT md5(coalesce(string_agg(t::text,',' ORDER BY t::text),'')) AS h FROM " +
              tabla +
              " t",
          )
        )[0].h,
    ),
  );
}

test("una sola comprobación, solo huellas y ninguna concesión o modificación personal", async () => {
  const { miembro: v, titular } = await datos();
  await sql("INSERT INTO factores_mfa(cuenta_id) VALUES ($1)", [v.persona.id]);
  await sql(
    "INSERT INTO retos_mfa VALUES ($1,$2,clock_timestamp()+interval '1 day')",
    [digest(aleatoria()), v.persona.id],
  );
  const previo = await estado();
  const nonce = await emitir(v);
  expect(
    /^[\w-]{43}$/.test(nonce) && Buffer.from(nonce, "base64url").length === 32,
  ).toBe(true);
  const filas = await sql(
    "SELECT *,extract(epoch FROM vence-clock_timestamp()) AS vida FROM intentos_sso WHERE vinculo_id=$1",
    [v.id],
  );
  expect(
    filas.length === 1 &&
      filas[0].huella === digest(nonce) &&
      filas[0].vida > 295 &&
      filas[0].vida <= 300,
  ).toBe(true);
  const token = await firmar(v, nonce);
  expect(await comprobarIntentoSso(v.c, nonce, token)).toBe(true);
  expect(await intentos(v)).toBe(0);
  expect(await comprobarIntentoSso(v.c, nonce, token)).toBe(false);
  await emitir(v);
  expect(await retirar(titular, v.id)).toBe(204);
  expect(await existe(v)).toBe(false);
  expect(isDeepStrictEqual(previo, await estado())).toBe(true);
});

test("nonce canónico o ningún consumo, ni siquiera con los mismos bytes", async () => {
  const { miembro: v, segundo } = await datos();
  const n = await emitir(v),
    token = await firmar(v, n);
  const alfabeto =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const alias = n.slice(0, -1) + alfabeto[alfabeto.indexOf(n.slice(-1)) + 1];
  expect(
    alias !== n &&
      Buffer.from(alias, "base64url").equals(Buffer.from(n, "base64url")),
  ).toBe(true);
  for (const mal of [
    alias,
    n + "=",
    n + " ",
    " " + n,
    n.slice(1),
    n + "a",
    "+" + n.slice(1),
    "/" + n.slice(1),
    null,
    {},
    42,
  ]) {
    expect(await comprobarIntentoSso(v.c, mal as string, token)).toBe(false);
    expect(await intentos(v)).toBe(1);
  }
  // Una huella distinta ya bastaría para que el alias no encontrase la fila.
  // Incluso con una fila sintética para el alias debe rechazarse sin tocarla.
  await sql(
    "INSERT INTO intentos_sso VALUES ($1,$2,clock_timestamp()+interval '5 minutes')",
    [digest(alias), v.id],
  );
  expect(await comprobarIntentoSso(v.c, alias, await firmar(v, alias))).toBe(
    false,
  );
  expect(await intentos(v)).toBe(2);
  await sql("DELETE FROM intentos_sso WHERE huella=$1", [digest(alias)]);
  expect(await comprobarIntentoSso(segundo.c, n, token)).toBe(false);
  expect(await intentos(v)).toBe(1);
  expect(await comprobarIntentoSso(v.c, n, token)).toBe(true);
  const b = await emitir(segundo),
    prueba = await firmar(segundo, b);
  expect(await comprobarIntentoSso(v.c, b, prueba)).toBe(false);
  expect(await intentos(segundo)).toBe(1);
  expect(await comprobarIntentoSso(segundo.c, b, prueba)).toBe(true);
});

test("solo una cuenta verificada con la pertenencia exacta y confianza válida", async () => {
  const { miembro: v, segundo } = await datos();
  for (const id of ["no", randomUUID(), segundo.id])
    expect((await crearIntentoSso(v.c, id)) === null).toBe(true);
  const n = await emitir(v),
    token = await firmar(v, n);
  for (const c of [
    { ...v.c, kid: "" },
    { ...v.c, claveIndice: randomBytes(31) },
    { ...v.c, extra: "x" },
  ]) {
    expect((await crearIntentoSso(c, v.id)) === null).toBe(true);
    expect(await comprobarIntentoSso(c, n, token)).toBe(false);
  }
  expect(await intentos(v)).toBe(1);
  await sql("UPDATE cuentas SET verificada=false WHERE id=$1", [v.persona.id]);
  expect((await crearIntentoSso(v.c, v.id)) === null).toBe(true);
  expect(await comprobarIntentoSso(v.c, n, token)).toBe(false);
  expect(await intentos(v)).toBe(1);
});

test("caducidad y limpieza limitadas al vínculo", async () => {
  const { miembro: v, segundo } = await datos();
  const n = await emitir(v);
  await emitir(segundo);
  await sql(
    "UPDATE intentos_sso SET vence=clock_timestamp() WHERE vinculo_id IN ($1,$2)",
    [v.id, segundo.id],
  );
  expect(await comprobarIntentoSso(v.c, n, await firmar(v, n))).toBe(false);
  expect(await intentos(v)).toBe(0);
  await emitir(v);
  await sql(
    "UPDATE intentos_sso SET vence=clock_timestamp() WHERE vinculo_id=$1",
    [v.id],
  );
  const vigente = await emitir(v);
  await emitir(v);
  expect(await intentos(v)).toBe(2);
  expect(await intentos(segundo)).toBe(1);
  expect(
    await comprobarIntentoSso(v.c, vigente, await firmar(v, vigente)),
  ).toBe(true);
});

test(
  "la prueba local inválida se consume, sin enlazar por correo ni rotar por su cuenta",
  { timeout: 35_000 },
  async () => {
    const { miembro: v } = await datos();
    const nueva = await generateKeyPair("RS256");
    for (const cambio of [
      { clavePublica: nueva.publicKey },
      { kid: "dos" },
      { claveIndice: randomBytes(32) },
    ]) {
      const c = { ...v.c, ...cambio };
      const n = await emitir(v);
      const token = await firmar(
        { ...v, c },
        n,
        { email: v.persona.correo },
        cambio.clavePublica ? nueva.privateKey : par.privateKey,
      );
      const indice = await verificarOidc(c, token, n, new Date());
      expect(indice !== null && indice !== v.indice).toBe(true);
      if (!cambio.claveIndice)
        expect((await verificarOidc(v.c, token, n, new Date())) === null).toBe(
          true,
        );
      expect(await comprobarIntentoSso(c, n, token)).toBe(false);
      expect(await intentos(v)).toBe(0);
      expect(await existe(v)).toBe(true);
    }
    for (const caso of ["firma", "sujeto", "nonce", "formato"]) {
      const n = await emitir(v);
      const token =
        caso === "firma"
          ? await firmar(v, n, {}, nueva.privateKey)
          : caso === "sujeto"
            ? await firmar(v, n, {
                sub: randomUUID(),
                email: v.persona.correo,
                email_verified: true,
              })
            : caso === "nonce"
              ? await firmar(v, aleatoria())
              : null;
      expect(await comprobarIntentoSso(v.c, n, token)).toBe(false);
      expect(await intentos(v)).toBe(0);
      expect(await comprobarIntentoSso(v.c, n, await firmar(v, n))).toBe(false);
      expect(await existe(v)).toBe(true);
    }
  },
);

test("401 sin sesión, 404 indistinguible sin titularidad y 204 solo en el ámbito propio", async () => {
  const { titular, miembro: v, otro, segundo, ajeno } = await datos();
  const n = await emitir(v),
    b = await emitir(segundo),
    a = await emitir(titular);
  expect(await revocarVinculoSso(v.id)).toBe(401);
  expect(await navegador.run(aleatoria(), () => revocarVinculoSso(v.id))).toBe(
    401,
  );
  expect(await navegador.run(ajeno.cookie, () => revocarVinculoSso(v.id))).toBe(
    404,
  );
  expect(await retirar(otro, v.id)).toBe(404);
  expect(await retirar(v, v.id)).toBe(404);
  expect(await retirar(v, titular.id)).toBe(404);
  expect(await retirar(titular, randomUUID())).toBe(404);
  expect(await retirar(titular, "mal")).toBe(404);
  await sql("UPDATE sesiones SET vence=clock_timestamp() WHERE huella=$1", [
    digest(otro.persona.cookie),
  ]);
  expect(await retirar(otro, segundo.id)).toBe(401);
  expect(await intentos(v)).toBe(1);
  expect(await retirar(titular, v.id)).toBe(204);
  expect(await retirar(titular, v.id)).toBe(404);
  expect((await crearIntentoSso(v.c, v.id)) === null).toBe(true);
  expect(
    await comprobarIntentoSso(
      v.c,
      n,
      await firmar(v, n, { email: v.persona.correo }),
    ),
  ).toBe(false);
  expect(
    await comprobarIntentoSso(segundo.c, b, await firmar(segundo, b)),
  ).toBe(true);
  expect(
    await comprobarIntentoSso(titular.c, a, await firmar(titular, a)),
  ).toBe(true);
  for (const actor of [titular, v]) {
    expect(
      (await navegador.run(actor.persona.cookie, cuentaActual))?.id ===
        actor.persona.id,
    ).toBe(true);
  }
});

test("retirar y readmitir al miembro no recupera la identidad institucional", async () => {
  const { titular, miembro: v, segundo } = await datos();
  const n = await emitir(v),
    b = await emitir(segundo),
    a = await emitir(titular);
  expect(
    (
      await cambiarDespacho(titular.persona.id, {
        accion: "retirar",
        miembro: v.persona.id,
      })
    ).estado,
  ).toBe(200);
  expect(await existe(v)).toBe(false);
  expect(await intentos(v)).toBe(0);
  await sql("INSERT INTO miembros VALUES ($1,$2,'miembro')", [
    v.c.despachoId,
    v.persona.id,
  ]);
  expect((await crearIntentoSso(v.c, v.id)) === null).toBe(true);
  expect(
    await comprobarIntentoSso(
      v.c,
      n,
      await firmar(v, n, { email: v.persona.correo }),
    ),
  ).toBe(false);
  expect(
    await comprobarIntentoSso(segundo.c, b, await firmar(segundo, b)),
  ).toBe(true);
  expect(
    await comprobarIntentoSso(titular.c, a, await firmar(titular, a)),
  ).toBe(true);
  expect(
    (await navegador.run(v.persona.cookie, cuentaActual))?.id === v.persona.id,
  ).toBe(true);
  expect(
    (
      await sql("SELECT id FROM actividad_despacho WHERE despacho_id=$1", [
        v.c.despachoId,
      ])
    ).length,
  ).toBe(1);
});

async function fallo(
  tabla: string,
  evento: string,
  accion: () => Promise<unknown>,
) {
  await sql(`CREATE FUNCTION interrumpir() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN RAISE EXCEPTION 'fallo sintético'; END; $$`);
  try {
    await sql(`CREATE CONSTRAINT TRIGGER interrumpir AFTER ${evento} ON ${tabla}
      DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION interrumpir()`);
    await errorTecnico(accion());
  } finally {
    await sql("DROP TRIGGER IF EXISTS interrumpir ON " + tabla);
    await sql("DROP FUNCTION interrumpir()");
  }
}
test(
  "fallar COMMIT revierte creación, consumo tras borrar y retirada en cascada",
  { timeout: 35_000 },
  async () => {
    const { titular, miembro: v } = await datos();
    await fallo("intentos_sso", "INSERT", () => crearIntentoSso(v.c, v.id));
    expect(await intentos(v)).toBe(0);
    const n = await emitir(v),
      t = await firmar(v, n);
    await fallo("vinculos_sso", "DELETE", () => retirar(titular, v.id));
    expect(await existe(v)).toBe(true);
    expect(await intentos(v)).toBe(1);
    await fallo("intentos_sso", "DELETE", () => comprobarIntentoSso(v.c, n, t));
    expect(await intentos(v)).toBe(1);
    expect(await comprobarIntentoSso(v.c, n, t)).toBe(true);
  },
);

type Conexion = import("pg").PoolClient;
// De pg_stat_activity solo sale la clase de consulta, nunca el texto.
async function espera(c: Conexion, patrones: string[], bloqueador?: number) {
  type Espera = { pid: number; clase: number; cuentas: boolean };
  let observada!: Espera;
  await expect
    .poll(
      async () => {
        await c.query("SELECT pg_stat_clear_snapshot()");
        const { rows } = await c.query<Espera>(
          `SELECT a.pid, p.clase::int, EXISTS (
             SELECT 1 FROM pg_locks l WHERE l.pid=a.pid AND l.granted
             AND l.relation='cuentas'::regclass AND l.mode='RowShareLock'
           ) AS cuentas
           FROM pg_stat_activity a
           JOIN unnest($2::text[]) WITH ORDINALITY p(patron,clase)
             ON a.query ILIKE p.patron
           WHERE coalesce($1::int,pg_backend_pid())=ANY(pg_blocking_pids(a.pid))`,
          [bloqueador, patrones],
        );
        observada = rows[0];
        return rows.length === 1;
      },
      { timeout: 5000, interval: 15 },
    )
    .toBe(true);
  return observada;
}

async function bloqueo(
  c: Conexion,
  tabla: string,
  bloqueador?: number,
  operacion = "FOR UPDATE",
) {
  const modo = ["cuentas", "miembros", "sesiones"].includes(tabla)
    ? "FOR NO KEY UPDATE"
    : operacion;
  const patron =
    modo === "DELETE" ? `DELETE FROM ${tabla}%` : `%FROM ${tabla}%${modo}%`;
  return (await espera(c, [patron], bloqueador)).pid;
}

// La transacción inspectora libera la fila tanto en COMMIT como en ROLLBACK.
// Se observan también los rechazos tempranos para no dejar promesas sueltas.
async function intercalar<R>(
  prueba: (c: Conexion, lanzar: <T>(p: Promise<T>) => Promise<T>) => Promise<R>,
) {
  const pendientes: Promise<unknown>[] = [];
  function lanzar<T>(p: Promise<T>) {
    pendientes.push(p);
    void p.catch(() => undefined);
    return p;
  }
  try {
    return await transaccion((c) => prueba(c, lanzar));
  } finally {
    await Promise.allSettled(pendientes);
  }
}
const pesado = { timeout: 35_000 };
const bloquearVinculo = (c: Conexion, v: Vinculo) =>
  c.query("SELECT id FROM vinculos_sso WHERE id=$1 FOR UPDATE", [v.id]);
test("dos consumos concurrentes solo acreditan una vez", pesado, async () => {
  const { miembro: v } = await datos();
  const n = await emitir(v),
    t = await firmar(v, n);
  const comprobar = () => comprobarIntentoSso(v.c, n, t);
  const resultados = await Promise.allSettled([comprobar(), comprobar()]);
  expect(
    resultados.filter((r) => r.status === "fulfilled" && r.value).length,
  ).toBe(1);
  expect(
    resultados.filter((r) => r.status === "fulfilled" && !r.value).length,
  ).toBe(1);
  expect(await intentos(v)).toBe(0);
});

for (const revocaAntes of [true, false]) {
  test(
    revocaAntes
      ? "revocación bloqueada primero impide el consumo"
      : "consumo bloqueado primero termina antes de revocar",
    pesado,
    async () => {
      const { titular, miembro: v } = await datos();
      const n = await emitir(v),
        t = await firmar(v, n);
      let consumo!: Promise<boolean>, baja!: Promise<number>;
      await intercalar(async (c, lanzar) => {
        if (revocaAntes) {
          await bloquearVinculo(c, v);
          baja = lanzar(retirar(titular, v.id));
          const pid = await bloqueo(c, "vinculos_sso");
          consumo = lanzar(comprobarIntentoSso(v.c, n, t));
          await bloqueo(c, "cuentas", pid);
        } else {
          await c.query(
            "SELECT huella FROM intentos_sso WHERE huella=$1 FOR UPDATE",
            [digest(n)],
          );
          consumo = lanzar(comprobarIntentoSso(v.c, n, t));
          const pid = await bloqueo(c, "intentos_sso");
          baja = lanzar(retirar(titular, v.id));
          await bloqueo(c, "cuentas", pid);
        }
      });
      try {
        expect(await consumo).toBe(!revocaAntes);
        expect(await baja).toBe(204);
        expect(await existe(v)).toBe(false);
        expect(await intentos(v)).toBe(0);
        expect(await comprobarIntentoSso(v.c, n, t)).toBe(false);
      } finally {
        await Promise.allSettled([baja, consumo]);
      }
    },
  );
}

test(
  "crear y consumir fijan el despacho, la clave, los bytes y el sujeto antes de esperar",
  pesado,
  async () => {
    const { miembro: v, segundo } = await datos();
    const copia = () => ({ ...v.c, claveIndice: Buffer.from(v.c.claveIndice) });
    const otra = await generateKeyPair("RS256");
    function alterar(c: ReturnType<typeof copia>) {
      c.claveIndice.fill(0);
      Object.assign(c, segundo.c, { clavePublica: otra.publicKey });
    }
    let creacion!: Promise<string | null>;
    await intercalar(async (c, lanzar) => {
      await bloquearVinculo(c, v);
      const local = copia();
      creacion = lanzar(crearIntentoSso(local, v.id));
      alterar(local);
      await bloqueo(c, "vinculos_sso");
    });
    const n = await creacion;
    if (!n) throw Error("Falta intento previo.");
    expect(await intentos(v)).toBe(1);
    expect(await intentos(segundo)).toBe(0);
    let consumo!: Promise<boolean>;
    let t = await firmar(v, n);
    await intercalar(async (c, lanzar) => {
      await bloquearVinculo(c, v);
      const local = copia();
      consumo = lanzar(comprobarIntentoSso(local, n, t));
      alterar(local);
      t = await firmar(segundo, n);
      await bloqueo(c, "vinculos_sso");
    });
    expect(await consumo).toBe(true);
    expect(await intentos(v)).toBe(0);
    expect(await existe(v)).toBe(true);
  },
);

test(
  "el intento vence durante el bloqueo aunque la transacción comenzara a tiempo",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    const n = await emitir(v),
      t = await firmar(v, n);
    let consumo!: Promise<boolean>;
    await intercalar(async (c, lanzar) => {
      await c.query(
        "UPDATE intentos_sso SET vence=clock_timestamp()+interval '500 milliseconds' WHERE huella=$1",
        [digest(n)],
      );
      consumo = lanzar(comprobarIntentoSso(v.c, n, t));
      await bloqueo(c, "intentos_sso");
      const caducado = async () =>
        (
          await c.query(
            "SELECT vence<=clock_timestamp() AS fin FROM intentos_sso WHERE huella=$1",
            [digest(n)],
          )
        ).rows[0].fin;
      expect(await caducado()).toBe(false);
      await expect.poll(caducado, { interval: 20, timeout: 3000 }).toBe(true);
    });
    expect(await consumo).toBe(false);
    expect(await intentos(v)).toBe(0);
  },
);

test(
  "perder la titularidad mientras se espera impide revocar",
  pesado,
  async () => {
    const { titular, miembro: v } = await datos();
    await emitir(v);
    let baja!: Promise<number>;
    await intercalar(async (c, lanzar) => {
      await c.query("UPDATE miembros SET rol='miembro' WHERE cuenta_id=$1", [
        titular.persona.id,
      ]);
      baja = lanzar(retirar(titular, v.id));
      await bloqueo(c, "miembros");
    });
    expect(await baja).toBe(404);
    expect(await existe(v)).toBe(true);
    expect(await intentos(v)).toBe(1);
  },
);

test(
  "la sesión del titular caduca esperando el último bloqueo",
  pesado,
  async () => {
    const { titular, miembro: v, segundo } = await datos();
    await emitir(v);
    await emitir(segundo);
    const h = digest(titular.persona.cookie);
    await sql(
      "UPDATE sesiones SET vence=clock_timestamp()+interval '800 milliseconds' WHERE huella=$1",
      [h],
    );
    const previo = await estado();
    let baja!: Promise<number>;
    await intercalar(async (c, lanzar) => {
      await c.query(
        "SELECT huella FROM intentos_sso WHERE vinculo_id=$1 FOR UPDATE",
        [v.id],
      );
      baja = lanzar(retirar(titular, v.id));
      await bloqueo(c, "intentos_sso");
      const caducada = async () =>
        (
          await c.query(
            "SELECT vence<=clock_timestamp() AS fin FROM sesiones WHERE huella=$1",
            [h],
          )
        ).rows[0].fin;
      expect(await caducada()).toBe(false);
      await expect.poll(caducada, { interval: 20, timeout: 3000 }).toBe(true);
    });
    expect(await baja).toBe(401);
    expect((await existe(v)) && (await existe(segundo))).toBe(true);
    expect(await intentos(v)).toBe(1);
    expect(await intentos(segundo)).toBe(1);
    expect(isDeepStrictEqual(previo, await estado())).toBe(true);
  },
);

test(
  "la prueba que vence después de verificar la firma y durante el borrado se consume sin éxito",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    const n = await emitir(v);
    await sql("CREATE TABLE pausa_sso (id int PRIMARY KEY)");
    try {
      await sql("INSERT INTO pausa_sso VALUES (1)");
      await sql(`CREATE FUNCTION esperar_pausa() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        PERFORM id FROM pausa_sso WHERE id=1 FOR UPDATE;
        RETURN OLD;
      END; $$`);
      await sql(
        "CREATE TRIGGER pausa_borrado BEFORE DELETE ON intentos_sso FOR EACH ROW EXECUTE FUNCTION esperar_pausa()",
      );
      let consumo!: Promise<boolean>;
      await intercalar(async (c, lanzar) => {
        await c.query("SELECT id FROM pausa_sso WHERE id=1 FOR UPDATE");
        const reloj = async () =>
          Number(
            (
              await c.query(
                "SELECT extract(epoch FROM clock_timestamp()) AS ahora",
              )
            ).rows[0].ahora,
          );
        const exp = Math.floor(await reloj()) + 2;
        const t = await firmar(v, n, {}, par.privateKey, exp);
        consumo = lanzar(comprobarIntentoSso(v.c, n, t));
        await bloqueo(c, "intentos_sso", undefined, "DELETE");
        expect((await reloj()) < exp).toBe(true);
        await expect
          .poll(reloj, { interval: 20, timeout: 4000 })
          .toBeGreaterThanOrEqual(exp);
      });
      expect(await consumo).toBe(false);
      expect(await intentos(v)).toBe(0);
    } finally {
      await sql("DROP TRIGGER IF EXISTS pausa_borrado ON intentos_sso");
      await sql("DROP FUNCTION IF EXISTS esperar_pausa()");
      await sql("DROP TABLE pausa_sso");
    }
  },
);

test(
  "una sesión retirada tras localizar al actor ya no permite revocar",
  pesado,
  async () => {
    const { titular, miembro: v } = await datos();
    await emitir(v);
    let baja!: Promise<number>;
    await intercalar(async (c, lanzar) => {
      await c.query("DELETE FROM sesiones WHERE huella=$1", [
        digest(titular.persona.cookie),
      ]);
      baja = lanzar(retirar(titular, v.id));
      await bloqueo(c, "sesiones");
    });
    expect(await baja).toBe(401);
    expect(await existe(v)).toBe(true);
    expect(await intentos(v)).toBe(1);
  },
);

test(
  "si se pierde la pertenencia durante la espera no se crea un intento",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    let creacion!: Promise<string | null>;
    await intercalar(async (c, lanzar) => {
      await c.query(
        "DELETE FROM miembros WHERE despacho_id=$1 AND cuenta_id=$2",
        [v.c.despachoId, v.persona.id],
      );
      creacion = lanzar(crearIntentoSso(v.c, v.id));
      await bloqueo(c, "miembros");
    });
    expect((await creacion) === null).toBe(true);
    expect(await existe(v)).toBe(false);
    expect(await intentos(v)).toBe(0);
  },
);

async function omitir(
  tabla: "vinculos_sso" | "intentos_sso",
  operacion: "INSERT" | "DELETE",
  accion: () => Promise<void>,
) {
  const consumo = tabla === "intentos_sso" && operacion === "DELETE";
  if (consumo)
    await sql("CREATE TABLE marcas_consumo (marca boolean NOT NULL)");
  try {
    const marcar = consumo ? "INSERT INTO marcas_consumo VALUES (true);" : "";
    await sql(
      `CREATE FUNCTION omitir() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN ${marcar} RETURN NULL; END; $$`,
    );
    await sql(
      `CREATE TRIGGER omitir BEFORE ${operacion} ON ${tabla} FOR EACH ROW EXECUTE FUNCTION omitir()`,
    );
    await accion();
  } finally {
    await sql("DROP TRIGGER IF EXISTS omitir ON " + tabla);
    await sql("DROP FUNCTION IF EXISTS omitir()");
    if (consumo) await sql("DROP TABLE marcas_consumo");
  }
}

async function errorTecnico(accion: Promise<unknown>) {
  const rechazado = await accion.then(
    () => false,
    (error: unknown) =>
      error instanceof Error &&
      error.message === "No se pudo completar la operación de identidad." &&
      !("cause" in error),
  );
  expect.soft(rechazado).toBe(true);
}

test.each([true, false])(
  "si se omite el borrado del intento bloqueado se revierte la escritura (prueba válida: %s)",
  pesado,
  async (valida) => {
    const { miembro: v } = await datos();
    const n = await emitir(v),
      t = await firmar(v, n);
    await omitir("intentos_sso", "DELETE", async () => {
      const marcas = async () =>
        (await sql("SELECT 1 FROM marcas_consumo")).length;
      // Cada sql confirma por separado. El disparador conserva el intento incluso al confirmar.
      await sql("DELETE FROM intentos_sso WHERE huella=$1 AND vinculo_id=$2", [
        digest(n),
        v.id,
      ]);
      expect(await marcas()).toBe(1);
      expect(await intentos(v)).toBe(1);
      await sql("DELETE FROM marcas_consumo");
      expect(await marcas()).toBe(0);

      await errorTecnico(comprobarIntentoSso(v.c, n, valida ? t : null));
      expect(await marcas()).toBe(0);
      expect(await intentos(v)).toBe(1);
    });
    expect(await comprobarIntentoSso(v.c, n, t)).toBe(true);
    expect(await intentos(v)).toBe(0);
    expect(await comprobarIntentoSso(v.c, n, t)).toBe(false);
    expect(await intentos(v)).toBe(0);
  },
);

test(
  "una entrada nula consume el intento aunque la firma posterior sea válida",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    const n = await emitir(v),
      t = await firmar(v, n);
    expect(await comprobarIntentoSso(v.c, n, null)).toBe(false);
    expect(await intentos(v)).toBe(0);
    expect(await comprobarIntentoSso(v.c, n, t)).toBe(false);
    expect(await intentos(v)).toBe(0);
  },
);

test(
  "una inserción omitida por la base no entrega un nonce sin persistir",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    await omitir("intentos_sso", "INSERT", () =>
      errorTecnico(crearIntentoSso(v.c, v.id)),
    );
    expect(await intentos(v)).toBe(0);
  },
);

test(
  "un borrado omitido por la base no equivale a sesión ausente ni a revocación",
  pesado,
  async () => {
    const { miembro: v, titular } = await datos();
    await emitir(v);
    await omitir("vinculos_sso", "DELETE", () =>
      errorTecnico(retirar(titular, v.id)),
    );
    expect(await existe(v)).toBe(true);
    expect(await intentos(v)).toBe(1);
  },
);

test(
  "si otra retirada gana al bloquear el vínculo el titular recibe 404",
  pesado,
  async () => {
    const { titular, miembro: v } = await datos();
    await emitir(v);
    let baja!: Promise<number>;
    await intercalar(async (c, lanzar) => {
      await c.query("DELETE FROM vinculos_sso WHERE id=$1", [v.id]);
      baja = lanzar(retirar(titular, v.id));
      await bloqueo(c, "vinculos_sso");
    });
    expect(await baja).toBe(404);
    expect(await intentos(v)).toBe(0);
  },
);

test(
  "si desaparece el intento localizado se rechaza sin consumir otro",
  pesado,
  async () => {
    const { miembro: v } = await datos();
    const n = await emitir(v),
      t = await firmar(v, n);
    await emitir(v);
    let consumo!: Promise<boolean>;
    await intercalar(async (c, lanzar) => {
      await c.query("DELETE FROM intentos_sso WHERE huella=$1", [digest(n)]);
      consumo = lanzar(comprobarIntentoSso(v.c, n, t));
      await bloqueo(c, "intentos_sso");
    });
    expect(await consumo).toBe(false);
    expect(await intentos(v)).toBe(1);
  },
);

const renombrar = { accion: "renombrar", nombre: "Nombre sintético" } as const;
const carpeta = { nombre: "Carpeta sintética" };

async function escenario() {
  const { titular, miembro, otro, segundo } = await datos(true);
  await emitir(segundo);
  const ajeno = otro.c.despachoId;
  // Comparación privada de las filas completas, incluidas las dos pertenencias.
  const instantanea = () =>
    sql(
      `SELECT d.nombre,
        (SELECT jsonb_agg(m ORDER BY cuenta_id) FROM miembros m WHERE despacho_id=d.id) miembros,
        (SELECT jsonb_agg(v ORDER BY id) FROM vinculos_sso v WHERE despacho_id=d.id) vinculos,
        (SELECT jsonb_agg(i ORDER BY huella) FROM intentos_sso i
          JOIN vinculos_sso v ON i.vinculo_id=v.id WHERE v.despacho_id=d.id) intentos,
        (SELECT jsonb_agg(a ORDER BY id) FROM actividad_despacho a WHERE despacho_id=d.id) actividad,
        (SELECT count(*) FROM expedientes WHERE despacho_id=d.id) carpetas
       FROM despachos d WHERE d.id=$1`,
      [ajeno],
    );
  const antes = await instantanea();
  const intacto = async () => isDeepStrictEqual(antes, await instantanea());
  return { titular, miembro, ajeno, intacto };
}

async function editable(id: string) {
  return transaccion(async (c) => {
    const fila = await c.query(
      "SELECT id FROM despachos WHERE id=$1 FOR UPDATE NOWAIT",
      [id],
    );
    return fila.rowCount === 1;
  }).catch((e: unknown) => {
    if (e instanceof Error && "code" in e && e.code === "55P03") return false;
    throw e;
  });
}

async function situacion(titular: Vinculo, miembro: Vinculo) {
  const [fila] = await sql(
    `SELECT d.nombre,
       (SELECT count(*)::int FROM actividad_despacho WHERE despacho_id=d.id) actividades,
       EXISTS (SELECT 1 FROM actividad_despacho WHERE despacho_id=d.id AND actor_id=$2) actor,
       EXISTS (SELECT 1 FROM miembros WHERE despacho_id=d.id AND cuenta_id=$2 AND rol='titular') titular,
       EXISTS (SELECT 1 FROM miembros WHERE despacho_id=d.id AND cuenta_id=$3 AND rol='miembro') miembro,
       EXISTS (SELECT 1 FROM sesiones WHERE cuenta_id=$2 AND huella=$4 AND vence>clock_timestamp()) vigente
     FROM despachos d WHERE d.id=$1`,
    [
      titular.c.despachoId,
      titular.persona.id,
      miembro.persona.id,
      digest(titular.persona.cookie),
    ],
  );
  return {
    ...fila,
    vinculoTitular: await existe(titular),
    vinculoMiembro: await existe(miembro),
    intentosTitular: await intentos(titular),
    intentosMiembro: await intentos(miembro),
  };
}

type Operacion = "crear" | "consumir" | "revocar";
async function preparar(
  operacion: Operacion,
  titular: Vinculo,
  miembro: Vinculo,
) {
  if (operacion === "revocar") {
    await emitir(miembro);
    return { ejecutar: () => retirar(titular, miembro.id) };
  }
  if (operacion === "crear") {
    return { ejecutar: () => crearIntentoSso(titular.c, titular.id) };
  }
  const n = await emitir(titular);
  const firma = await firmar(titular, n);
  const ejecutar = () => comprobarIntentoSso(titular.c, n, firma);
  return { ejecutar, repetir: ejecutar };
}

async function resultadoSso(
  resultado: PromiseSettledResult<unknown>,
  titular: Vinculo,
) {
  if (resultado.status === "rejected") return "rechazo";
  const valor = resultado.value;
  if (typeof valor !== "string") return valor;
  const bytes = Buffer.from(valor, "base64url");
  const filas = await sql(
    "SELECT 1 FROM intentos_sso WHERE vinculo_id=$1 AND huella=$2",
    [titular.id, digest(valor)],
  );
  return bytes.length === 32 &&
    bytes.toString("base64url") === valor &&
    filas.length === 1
    ? "canónico"
    : "incorrecto";
}

const esperado = { crear: "canónico", consumir: true, revocar: 204 };
const base = {
  titular: true,
  miembro: true,
  vigente: true,
  vinculoTitular: true,
  vinculoMiembro: false,
  intentosTitular: 0,
  intentosMiembro: 0,
};
const editado = {
  ...base,
  nombre: renombrar.nombre,
  actividades: 1,
  actor: true,
};

for (const [accion, operacion] of [
  ["renombrar", "revocar"],
  ["retirar", "revocar"],
  ["renombrar", "consumir"],
  ["renombrar", "crear"],
] as const) {
  test(`#0075: ${accion} antes de ${operacion}`, pesado, async () => {
    const { titular, miembro, ajeno, intacto } = await escenario();
    const baja = accion === "retirar";
    const cambio = baja ? { accion, miembro: miembro.persona.id } : renombrar;
    const sso = await preparar(operacion, titular, miembro);
    const cruce = await intercalar(async (c, lanzar) => {
      await c.query(
        baja
          ? "LOCK TABLE miembros IN SHARE MODE"
          : "LOCK TABLE actividad_despacho IN SHARE MODE",
      );
      const primera = lanzar(cambiarDespacho(titular.persona.id, cambio));
      const edicion = await espera(c, [
        baja ? "%DELETE FROM miembros%" : "%INSERT INTO actividad_despacho%",
      ]);
      const segunda = lanzar<unknown>(sso.ejecutar());
      const orden = await espera(
        c,
        ["%FROM miembros%FOR UPDATE%", "%FROM despachos%FOR SHARE%"],
        edicion.pid,
      );
      return { primera, segunda, orden, libre: await editable(ajeno) };
    });
    const [edicion, identidad] = await Promise.allSettled([
      cruce.primera,
      cruce.segunda,
    ]);
    expect({
      edicion:
        edicion.status === "fulfilled" ? edicion.value.estado : "rechazo",
      sso: await resultadoSso(identidad, titular),
      estado: await situacion(titular, miembro),
      ajeno: await intacto(),
      libre: cruce.libre,
      despachoPrimero: cruce.orden.clase === 2 && !cruce.orden.cuentas,
    }).toEqual({
      edicion: 200,
      sso: baja ? 404 : esperado[operacion],
      estado: {
        ...editado,
        nombre: baja ? "Mi despacho" : renombrar.nombre,
        miembro: !baja,
        vinculoMiembro: operacion !== "revocar",
        intentosTitular: Number(operacion === "crear"),
      },
      ajeno: true,
      libre: true,
      despachoPrimero: true,
    });
    if (sso.repetir) expect(await sso.repetir()).toBe(false);
  });
}

test(
  "#0075: revocar antes de renombrar retiene solo el despacho propio",
  pesado,
  async () => {
    const { titular, miembro, ajeno, intacto } = await escenario();
    const n = await emitir(miembro);
    const cruce = await intercalar(async (c, lanzar) => {
      await c.query(
        "SELECT huella FROM intentos_sso WHERE huella=$1 FOR UPDATE",
        [digest(n)],
      );
      const primera = lanzar(retirar(titular, miembro.id));
      const pid = await bloqueo(c, "intentos_sso");
      expect(await editable(titular.c.despachoId)).toBe(false);
      expect(await editable(ajeno)).toBe(true);
      const segunda = lanzar(cambiarDespacho(titular.persona.id, renombrar));
      await bloqueo(c, "despachos", pid, "FOR UPDATE OF d, m");
      return { primera, segunda, libre: await editable(ajeno) };
    });
    const [baja, edicion] = await Promise.allSettled([
      cruce.primera,
      cruce.segunda,
    ]);
    expect(baja.status === "fulfilled" && baja.value).toBe(204);
    expect(edicion.status === "fulfilled" && edicion.value.estado).toBe(200);
    expect(cruce.libre && (await intacto())).toBe(true);
    expect(await situacion(titular, miembro)).toEqual(editado);
  },
);

const barreras = {
  alta: ["LOCK TABLE expedientes IN SHARE MODE", "%INSERT INTO expedientes%"],
  asignacion: [
    "LOCK TABLE asignaciones IN SHARE MODE",
    "%DELETE FROM asignaciones%",
  ],
  seleccion: [
    "LOCK TABLE selecciones_cliente IN SHARE MODE",
    "%INSERT INTO selecciones_cliente%",
  ],
};

async function cruzarCarpeta<T>(
  via: keyof typeof barreras,
  escribir: () => Promise<T>,
  identidad: () => Promise<unknown>,
) {
  const [barrera, sentencia] = barreras[via];
  const cruce = await intercalar(async (c, lanzar) => {
    await c.query(barrera);
    const primera = lanzar(escribir());
    const escritura = await espera(c, [sentencia]);
    const segunda = lanzar(identidad());
    const orden = await espera(
      c,
      ["%FROM miembros%FOR UPDATE%", "%FROM miembros%FOR NO KEY UPDATE%"],
      escritura.pid,
    );
    return { primera, segunda, orden };
  });
  const [escritura, sso] = await Promise.allSettled([
    cruce.primera,
    cruce.segunda,
  ]);
  return { escritura, sso, compatible: cruce.orden.clase === 2 };
}

const sinEdicion = {
  ...base,
  nombre: "Mi despacho",
  actividades: 0,
  actor: false,
};
for (const operacion of ["crear", "consumir", "revocar"] as const) {
  test(`#0076: crear expediente antes de ${operacion}`, pesado, async () => {
    const { titular, miembro, intacto } = await escenario();
    const sso = await preparar(operacion, titular, miembro);
    const cruce = await cruzarCarpeta(
      "alta",
      () => crearExpediente(titular.persona, carpeta),
      sso.ejecutar,
    );
    const alta = cruce.escritura;
    const filas = await sql(
      "SELECT id,creador_id,nombre,compartido FROM expedientes WHERE despacho_id=$1",
      [titular.c.despachoId],
    );
    expect({
      alta: alta.status,
      carpetas: filas.length,
      corresponde:
        alta.status === "fulfilled" &&
        filas[0]?.id === alta.value.id &&
        filas[0].creador_id === titular.persona.id &&
        filas[0].nombre === carpeta.nombre &&
        !filas[0].compartido,
      sso: await resultadoSso(cruce.sso, titular),
      estado: await situacion(titular, miembro),
      ajeno: await intacto(),
      compatible: cruce.compatible,
    }).toEqual({
      alta: "fulfilled",
      carpetas: 1,
      corresponde: true,
      sso: esperado[operacion],
      estado: {
        ...sinEdicion,
        vinculoMiembro: operacion !== "revocar",
        intentosTitular: Number(operacion === "crear"),
      },
      ajeno: true,
      compatible: true,
    });
    if (sso.repetir) expect(await sso.repetir()).toBe(false);
  });
}

test("#0077: asignar al miembro antes de revocar", pesado, async () => {
  const { titular, miembro, intacto } = await escenario();
  const { id } = await crearExpediente(titular.persona, carpeta);
  await emitir(miembro);
  const cruce = await cruzarCarpeta(
    "asignacion",
    () =>
      modificarExpediente(titular.persona, id, {
        accion: "compartir",
        compartido: true,
        miembros: [miembro.persona.id],
      }),
    () => retirar(titular, miembro.id),
  );
  const filas = await sql(
    `SELECT e.compartido,a.cuenta_id=$2 AS asignado FROM expedientes e
     LEFT JOIN asignaciones a ON a.expediente_id=e.id WHERE e.id=$1 AND e.despacho_id=$3`,
    [id, miembro.persona.id, titular.c.despachoId],
  );
  expect({
    compartido:
      cruce.escritura.status === "fulfilled" &&
      cruce.escritura.value.compartido,
    filas,
    sso: await resultadoSso(cruce.sso, titular),
    estado: await situacion(titular, miembro),
    ajeno: await intacto(),
    compatible: cruce.compatible,
  }).toEqual({
    compartido: true,
    filas: [{ compartido: true, asignado: true }],
    sso: 204,
    estado: sinEdicion,
    ajeno: true,
    compatible: true,
  });
});

test(
  "#0077: seleccionar en la sesión del titular antes de revocar",
  pesado,
  async () => {
    const { titular, miembro, intacto } = await escenario();
    const { id } = await crearExpediente(titular.persona, carpeta);
    await emitir(miembro);
    const valores = [
      id,
      titular.persona.id,
      digest(titular.persona.cookie),
      digest(aleatoria()),
    ];
    const cruce = await cruzarCarpeta(
      "seleccion",
      () =>
        conExpediente(titular.persona, id, async (c) => {
          const alta = await c.query(
            `INSERT INTO selecciones_cliente(despacho_id,expediente_id,cuenta_id,sesion,huella)
         SELECT e.despacho_id,e.id,$2,s.huella,$4 FROM expedientes e JOIN sesiones s ON s.cuenta_id=$2
         WHERE e.id=$1 AND s.huella=$3 AND s.vence>now()
         ON CONFLICT(despacho_id,expediente_id,cuenta_id,sesion)
         DO UPDATE SET huella=EXCLUDED.huella,vence=EXCLUDED.vence`,
            valores,
          );
          return alta.rowCount;
        }),
      () => retirar(titular, miembro.id),
    );
    const filas = await sql(
      `SELECT expediente_id=$1 AND cuenta_id=$2 AND sesion=$3 AND huella=$4 AS correcta
     FROM selecciones_cliente WHERE despacho_id=$5`,
      [...valores, titular.c.despachoId],
    );
    expect({
      altas: cruce.escritura.status === "fulfilled" && cruce.escritura.value,
      filas,
      sso: await resultadoSso(cruce.sso, titular),
      estado: await situacion(titular, miembro),
      ajeno: await intacto(),
      compatible: cruce.compatible,
    }).toEqual({
      altas: 1,
      filas: [{ correcta: true }],
      sso: 204,
      estado: sinEdicion,
      ajeno: true,
      compatible: true,
    });
  },
);

for (const [operacion, sinSesion, esperado] of [
  ["crear", false, null],
  ["consumir", false, false],
  ["revocar", false, 404],
  ["revocar", true, 401],
] as const) {
  test(
    `${operacion} al desaparecer el despacho ${sinSesion ? "y la sesión" : "con sesión vigente"}`,
    pesado,
    async () => {
      const { titular, miembro, intacto } = await escenario();
      const id = titular.c.despachoId;
      const sso = await preparar(operacion, titular, miembro);
      const { pendiente } = await intercalar(async (c, lanzar) => {
        await c.query("SELECT id FROM despachos WHERE id=$1 FOR UPDATE", [id]);
        const pendiente = lanzar<unknown>(sso.ejecutar());
        await bloqueo(c, "despachos", undefined, "FOR SHARE");
        if (sinSesion) {
          await c.query("DELETE FROM sesiones WHERE huella=$1", [
            digest(titular.persona.cookie),
          ]);
        }
        await c.query("DELETE FROM miembros WHERE despacho_id=$1", [id]);
        const baja = await c.query("DELETE FROM despachos WHERE id=$1", [id]);
        expect(baja.rowCount).toBe(1);
        return { pendiente };
      });
      expect((await pendiente) === esperado).toBe(true);
      expect(await existe(titular)).toBe(false);
      expect(await existe(miembro)).toBe(false);
      expect((await intentos(titular)) + (await intentos(miembro))).toBe(0);
      expect(await intacto()).toBe(true);
    },
  );
}

test(
  "sin destino se revalida la sesión al terminar la espera",
  pesado,
  async () => {
    const { titular, miembro, intacto } = await escenario();
    await emitir(miembro);
    const { pendiente } = await intercalar(async (c, lanzar) => {
      await c.query("SELECT id FROM cuentas WHERE id=$1 FOR UPDATE", [
        titular.persona.id,
      ]);
      const pendiente = lanzar(retirar(titular, randomUUID()));
      await bloqueo(c, "cuentas");
      await c.query("DELETE FROM sesiones WHERE huella=$1", [
        digest(titular.persona.cookie),
      ]);
      return { pendiente };
    });
    expect(await pendiente).toBe(401);
    expect(await existe(miembro)).toBe(true);
    expect(await intentos(miembro)).toBe(1);
    expect(await intacto()).toBe(true);
  },
);
