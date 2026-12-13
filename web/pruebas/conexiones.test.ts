import "next/dist/server/node-environment-baseline";
import { NextRequest } from "next/server";
import { createRequestStoreForAPI } from "next/dist/server/async-storage/request-store";
import { createWorkStore } from "next/dist/server/async-storage/work-store";
import { workAsyncStorage } from "next/dist/server/app-render/work-async-storage.external";
import { workUnitAsyncStorage } from "next/dist/server/app-render/work-unit-async-storage.external";
import { gestionar, volver } from "../lib/integraciones/oauth";
import { firmarConexion } from "../lib/integraciones/google";
import { accesoVigente } from "../lib/integraciones/credenciales";
import { claveDeTokens } from "../lib/integraciones/cifrado";
import { integracionActiva } from "../lib/integraciones/activas";
import { avisarConexion, leerAviso } from "../lib/integraciones/avisos";
import { intentarRetirada, procesarRetiradas, escucharBajas } from "../lib/integraciones/retirada";
import { permitirProveedor } from "../lib/integraciones/red";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import {
  leerConexion,
  guardarConexion,
  desconectar,
  renovarConexion,
  estadoConexiones,
} from "../lib/integraciones/boveda";
import {
  crearSolicitud,
  consumirSolicitud,
  guardarAutorizada,
  retirarPermiso,
} from "../lib/integraciones/solicitud";
import { origenPermitido } from "../lib/cuenta/retorno";
import {
  disponible,
  esSalida,
  servicios,
  servicioDe,
  configurarPermiso,
} from "../lib/integraciones/servicios";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto } from "./integraciones";

let limpiar: (() => Promise<void>) | undefined;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(async () => {
  await limpiar?.();
});
const clave = randomBytes(32);
const origen = "http://localhost:3100";
const servicio = servicioDe("google", "drive")!;
const tokenLocal = () => ({
  acceso: randomUUID(),
  renovacion: randomUUID(),
  vence: new Date(Date.now() + 60_000),
  alcances: [servicio.alcance],
});
async function preparar() {
  const { cuenta } = await conAsunto();
  const sesion = randomBytes(32).toString("base64url");
  const huella = createHash("sha256").update(sesion).digest("hex");
  const sujeto = randomUUID();
  await transaccion(async (c) => {
    await c.query("INSERT INTO sesiones(huella,cuenta_id,vence) VALUES($1,$2,now()+interval '1 hour')", [
      huella,
      cuenta.id,
    ]);
    await c.query("INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES('google',$1,$2)", [
      sujeto,
      cuenta.id,
    ]);
  });
  const estado = await crearSolicitud(cuenta.id, huella, servicio, origen);
  const tomar = () => consumirSolicitud(cuenta.id, estado, servicio.proveedor, origen);
  return { cuenta, sesion, huella, sujeto, estado, tomar };
}
test("la solicitud solo se puede usar una vez en la sesión, el proveedor y el origen correctos", async () => {
  const { cuenta, estado, tomar } = await preparar();
  expect(await consumirSolicitud(cuenta.id, estado, "microsoft", origen)).toBeNull();
  expect(await consumirSolicitud(cuenta.id, estado, "google", "http://127.0.0.1:3100")).toBeNull();
  expect(await consumirSolicitud(randomUUID(), estado, "google", origen)).toBeNull();
  const pendientes = await Promise.all([tomar(), tomar()]);
  expect(pendientes.filter(Boolean)).toHaveLength(1);
  expect(await tomar()).toBeNull();
});
test("caducidad de la solicitud, cierre de sesión y retirada durante el retorno impiden guardar", async () => {
  const p = await preparar();
  await transaccion((c) =>
    c.query("UPDATE solicitudes_conexion SET vence=now() WHERE cuenta_id=$1", [p.cuenta.id]),
  );
  expect(await p.tomar()).toBeNull();
  for (const accion of ["salir", "desconectar"]) {
    const { cuenta, huella, sujeto, tomar } = await preparar();
    const solicitud = await tomar();
    expect(solicitud).toBeTruthy();
    if (accion === "salir")
      await transaccion((c) => c.query("DELETE FROM sesiones WHERE huella=$1", [huella]));
    else await retirarPermiso(cuenta.id, servicio);
    expect(await guardarAutorizada(solicitud!, sujeto, tokenLocal(), clave)).toBe(false);
  }
});
test("la vuelta requiere identidad enlazada a la misma cuenta y sujeto del proveedor", async () => {
  const p = await preparar();
  const otro = await preparar();
  expect(await guardarAutorizada((await p.tomar())!, otro.sujeto, tokenLocal(), clave)).toBe(false);
  const t = tokenLocal();
  expect(await guardarAutorizada((await otro.tomar())!, otro.sujeto, t, clave)).toBe(true);
  const vistas = await transaccion((c) => estadoConexiones(c, otro.cuenta.id));
  expect(vistas).toHaveLength(1);
  expect(JSON.stringify(vistas)).not.toContain(t.acceso);
  expect(JSON.stringify(vistas)).not.toContain(t.renovacion);
  expect(JSON.stringify(vistas)).not.toContain(otro.sujeto);
  expect(await transaccion((c) => estadoConexiones(c, p.cuenta.id))).toHaveLength(0);
});
test("una renovación tardía no repone un permiso retirado ni sustituye una conexión más reciente", async () => {
  const { cuenta, sujeto, tomar } = await preparar();
  const t = tokenLocal();
  await guardarAutorizada((await tomar())!, sujeto, t, clave);
  const leer = () => transaccion((c) => leerConexion(c, clave, cuenta.id, "google", "drive"));
  const previa = (await leer())!;
  const renovar = () => transaccion((c) => renovarConexion(c, clave, cuenta.id, previa, tokenLocal()));
  const nuevaVersion = await renovar();
  expect(nuevaVersion).not.toBeNull();
  expect(nuevaVersion).not.toBe(previa.version);
  expect((await leer())?.version).toBe(nuevaVersion);
  expect(await renovar()).toBeNull();
  await transaccion((c) => desconectar(c, clave, cuenta.id, "google", "drive"));
  expect(await renovar()).toBeNull();
  expect(await leer()).toBeNull();
  await transaccion((c) =>
    guardarConexion(c, clave, cuenta.id, {
      ...tokenLocal(),
      ...{ proveedor: "google", servicio: "drive" },
    }),
  );
  expect(await renovar()).toBeNull();
  const nuevo = { ...tokenLocal(), renovacion: null, proveedor: "google", servicio: "drive" } as const;
  await transaccion((c) => guardarConexion(c, clave, cuenta.id, nuevo));
  expect((await leer())?.renovacion).toBeNull();
});
test("cada autorización pide un solo servicio y el retorno de su registro real, sin correo en la URL", () => {
  const ms = servicioDe("microsoft", "onedrive")!;
  expect(servicioDe("google", "onedrive")).toBeUndefined();
  expect(servicioDe("google", "cualquier")).toBeUndefined();
  expect(origenPermitido(new Request(origen, { headers: { Host: "otro.test" } }), "google")).toBeNull();
  expect(origenPermitido(new Request("http://127.0.0.1:3100"), "microsoft")).toBeNull();
  for (const s of [servicio, ms]) {
    const u = new URL(configurarPermiso(s, origen, "cliente", randomUUID(), randomUUID()));
    expect(u.searchParams.get("redirect_uri")).toBe(
      origen +
        (s === ms ? "/api/auth/callback/microsoft-entra-id" : "/api/integraciones/google/drive/retorno"),
    );
    expect(u.searchParams.get("nonce")).toBeTruthy();
    expect(u.searchParams.has("login_hint")).toBe(false);
    expect(u.searchParams.get("scope")?.split(" ")).toContain("openid");
    expect(u.searchParams.get("scope")?.split(" ")).toContain(s.alcance);
    expect(u.searchParams.get("include_granted_scopes")).not.toBe("true");
  }
});

test("una concesión cuyo acceso venció queda pendiente de renovación hasta recibir una respuesta válida", async () => {
  const p = await preparar();
  await guardarAutorizada((await p.tomar())!, p.sujeto, { ...tokenLocal(), vence: new Date(0) }, clave);
  const [fila] = await transaccion((c) => estadoConexiones(c, p.cuenta.id));
  expect(fila.vigente).toBe(false);
  expect(fila).toMatchObject({ renovable: true });
});
test("al borrar la cuenta solo queda una retirada cifrada de Google con plazo, sin conservar acceso al usuario", async () => {
  const id = await transaccion((c) =>
    c.query<{ id: string }>("INSERT INTO cuentas (correo) VALUES($1) RETURNING id", [
      randomUUID() + "@ejemplo.test",
    ]),
  ).then((r) => r.rows[0].id);
  const t = tokenLocal();
  await transaccion(async (c) => {
    await guardarConexion(c, clave, id, { ...t, proveedor: "google", servicio: "drive" });
    await guardarConexion(c, clave, id, {
      ...tokenLocal(),
      proveedor: "microsoft",
      servicio: "onedrive",
    });
    await c.query("DELETE FROM cuentas WHERE id=$1", [id]);
  });
  const { rows } = await transaccion((c) =>
    c.query("SELECT sobre,vence>now() AS en_plazo FROM revocaciones_google WHERE cuenta_id=$1", [id]),
  );
  expect(rows).toHaveLength(1);
  expect(rows[0].en_plazo).toBe(true);
  expect(rows[0].sobre.includes(Buffer.from(t.renovacion))).toBe(false);
  expect(await transaccion((c) => leerConexion(c, clave, id, "google", "drive"))).toBeNull();
});
test("desconectar no inventa la revocación y bloquea un alta mientras siga la retirada remota", async () => {
  const p = await preparar();
  await guardarAutorizada((await p.tomar())!, p.sujeto, tokenLocal(), clave);
  await retirarPermiso(p.cuenta.id, servicio);
  expect(await transaccion((c) => leerConexion(c, clave, p.cuenta.id, "google", "drive"))).toBeNull();
  const fila = await transaccion((c) => estadoConexiones(c, p.cuenta.id));
  expect(fila[0]).toMatchObject({ retirada: true });
  await expect(crearSolicitud(p.cuenta.id, p.huella, servicio, origen)).rejects.toThrow(
    /retirada de Google/,
  );
});
test("el aviso del proveedor pertenece a la sesión que autorizó y solo se muestra una vez", async () => {
  const p = await preparar(),
    otro = await preparar();
  const id = await avisarConexion(p.cuenta.id, p.huella, servicio, "cancelada");
  expect(id).toBeTruthy();
  expect(await leerAviso(otro.cuenta.id, otro.huella, id)).toBeUndefined();
  expect(await leerAviso(p.cuenta.id, otro.huella, id)).toBeUndefined();
  expect(await leerAviso(p.cuenta.id, p.huella, id)).toEqual({
    nombre: "Google Drive",
    resultado: "cancelada",
  });
  expect(await leerAviso(p.cuenta.id, p.huella, id)).toBeUndefined();
});
test("la limpieza purga solo los sobres vencidos y una respuesta ausente nunca confirma la retirada", async () => {
  const p = await preparar();
  await guardarAutorizada((await p.tomar())!, p.sujeto, tokenLocal(), clave);
  const { id } = await retirarPermiso(p.cuenta.id, servicio);
  expect(id).toBeTruthy();
  expect(await intentarRetirada(id!)).toBe(false);
  await transaccion((c) => c.query("UPDATE revocaciones_google SET vence=now() WHERE id=$1", [id]));
  expect(await intentarRetirada(id!)).toBe(false);
  const r = await procesarRetiradas();
  expect(r.caducadas).toBeGreaterThanOrEqual(1);
  expect(r.confirmadas).toBe(0);
  expect(
    (await transaccion((c) => c.query("SELECT id FROM revocaciones_google WHERE id=$1", [id]))).rowCount,
  ).toBe(0);
});
test("la regla de aislamiento impide las llamadas a proveedores en pruebas", () => {
  expect(() => permitirProveedor()).toThrow(/no admite llamadas/);
});

test("la cola cuenta también lo que sigue al décimo intento y da turno a los siguientes", async () => {
  const antes = await transaccion((c) =>
    c.query("SELECT count(*)::int AS n FROM revocaciones_google WHERE vence>now()"),
  );
  const ids = await transaccion(async (c) => {
    const lista: string[] = [];
    for (let i = 0; i < 11; i++) {
      const id = randomUUID();
      await c.query(
        "INSERT INTO revocaciones_google(cuenta_id,servicio,tipo,sobre) VALUES ($1,'drive','acceso',$2)",
        [id, randomBytes(42)],
      );
      lista.push(id);
    }
    return lista;
  });
  const a = await procesarRetiradas();
  expect(a.sinConfirmar).toBe(11 + antes.rows[0].n);
  expect(a.confirmadas).toBe(0);
  await procesarRetiradas();
  const r = await transaccion((c) =>
    c.query("SELECT 1 FROM revocaciones_google WHERE cuenta_id=ANY($1) AND ultimo_intento IS NULL", [
      ids,
    ]),
  );
  expect(r.rowCount).toBe(0);
});
test("el aviso de retirada vencida sigue visible y se contabiliza aunque el usuario vuelva a pedir permiso", async () => {
  const p = await preparar();
  await guardarAutorizada((await p.tomar())!, p.sujeto, tokenLocal(), clave);
  const { id } = await retirarPermiso(p.cuenta.id, servicio);
  await transaccion((c) => c.query("UPDATE revocaciones_google SET vence=now() WHERE id=$1", [id]));
  const estado = () => transaccion((c) => estadoConexiones(c, p.cuenta.id));
  expect((await estado())[0]).toMatchObject({ retirada: true, vencida: true });
  const nueva = await crearSolicitud(p.cuenta.id, p.huella, servicio, origen);
  expect((await procesarRetiradas()).caducadas).toBeGreaterThanOrEqual(1);
  expect((await procesarRetiradas()).caducadas).toBe(0);
  expect((await estado())[0]).toMatchObject({ retirada: true, vencida: true });
  await guardarAutorizada(
    (await consumirSolicitud(p.cuenta.id, nueva, "google", origen))!,
    p.sujeto,
    tokenLocal(),
    clave,
  );
  expect(await estado()).toHaveLength(1);
  expect((await estado())[0]).toMatchObject({ retirada: false });
});
test("la baja notifica tras confirmar el borrado en el esquema correcto y activa un intento sin publicar datos", async () => {
  const id = await transaccion((c) =>
    c.query("INSERT INTO cuentas(correo) VALUES($1) RETURNING id", [randomUUID() + "@ejemplo.test"]),
  ).then((r) => r.rows[0].id);
  await transaccion((c) =>
    guardarConexion(c, clave, id, { ...tokenLocal(), proveedor: "google", servicio: "drive" }),
  );
  const fin = new AbortController();
  const cancelar = setTimeout(() => fin.abort(), 2500);
  let resultado = 0;
  try {
    await escucharBajas(fin.signal, async () => {
      const r = await transaccion((c) =>
        c.query("SELECT 1 FROM revocaciones_google WHERE cuenta_id=$1", [id]),
      );
      if (!r.rowCount) await transaccion((c) => c.query("DELETE FROM cuentas WHERE id=$1", [id]));
      else {
        const lote = await procesarRetiradas();
        resultado = lote.sinConfirmar;
        fin.abort();
      }
    });
  } finally {
    clearTimeout(cancelar);
  }
  expect(resultado).toBeGreaterThanOrEqual(1);
});

test("Gmail no se reactiva con ninguna grafía ni siquiera con la bandera antigua", () => {
  for (const nombre of ["gmail", "GMAIL", "gMaIl"]) {
    expect(integracionActiva(nombre, {})).toBe(false);
    expect(integracionActiva(nombre, { WEB_GMAIL: "1" })).toBe(false);
  }
  expect(integracionActiva("gmail_extra", { WEB_GMAIL_EXTRA: "1" })).toBe(true);
});

test("los demás servicios conservan sus banderas, sus ámbitos y el bloqueo de salidas", () => {
  const entradas = ["drive", "onedrive", "outlook", "people", "contactos"];
  expect(servicios).toHaveLength(14);
  for (const s of servicios) {
    expect(servicioDe(s.proveedor, s.servicio)).toBe(s);
    expect(s.nombre).toBeTruthy();
    expect(s.detalle).toBeTruthy();
    expect(s.bandera).toBeTruthy();
    expect(s.uso).toBeTruthy();
    expect(disponible(s)).toBe(false);
    if (s.servicio === "gmail") continue;
    const bandera = "WEB_" + s.bandera.toUpperCase();
    for (const valor of [undefined, "0", "true", "1 ", "1"]) {
      for (const nombre of [s.bandera, s.bandera.toUpperCase()])
        expect(integracionActiva(nombre, { [bandera]: valor })).toBe(valor === "1");
    }
    process.env[bandera] = "1";
    try {
      expect(disponible(s)).toBe(entradas.includes(s.servicio));
      expect(esSalida(s)).toBe(!entradas.includes(s.servicio));
      expect(s.alcance).toBeTruthy();
      const url = new URL(configurarPermiso(s, origen, "cliente", randomUUID(), randomUUID()));
      const permisos =
        s.servicio === "onedrive"
          ? ["OneDrive.ReadOnly", "https://graph.microsoft.com/Files.Read"]
          : [s.alcance];
      expect(url.searchParams.get("scope")?.split(" ")).toEqual([
        "openid",
        ...permisos,
        ...(s.proveedor === "google" ? [] : ["offline_access"]),
      ]);
      if (s.proveedor === "microsoft")
        expect(url.pathname.split("/")[1]).toBe(s.servicio === "onedrive" ? "consumers" : "common");
    } finally {
      process.env[bandera] = "0";
    }
  }
});

const gmail = servicioDe("google", "gmail")!;
test("la ficha histórica de Gmail solo permite desconectar", () => {
  expect(gmail).toMatchObject({
    servicio: "gmail",
    nombre: "Gmail",
    proveedor: "google",
    bandera: "gmail",
    uso: "correo",
    alcance: "",
    detalle:
      "La importación directa está retirada. Puede desconectar el permiso anterior e importar archivos .eml.",
  });
  expect(disponible({ ...gmail, bandera: "outlook" })).toBe(false);
  expect(() => configurarPermiso(gmail, origen, "cliente", randomUUID(), randomUUID())).toThrow(
    "No disponible.",
  );
});

// Contexto de petición de Next para ejercer cookies y sesiones sin abrir un servidor.
function enPeticion(req: NextRequest, ejecutar: () => Promise<Response>) {
  const trabajo = createWorkStore({
    page: req.nextUrl.pathname + "/route",
    renderOpts: {
      cacheLifeProfiles: { default: { stale: 0, revalidate: 0, expire: 60 } },
      staticPageGenerationTimeout: 60,
      cacheComponents: false,
      validationLevel: "warning",
      experimental: { authInterrupts: false, useCacheTimeout: 60, durableUseCacheEntries: false },
      waitUntil: undefined,
      onClose: () => {},
      onAfterTaskError: undefined,
    },
    deploymentId: "",
    buildId: "pruebas",
    previouslyRevalidatedTags: [],
  });
  const peticion = createRequestStoreForAPI(
    req,
    req.nextUrl,
    { tags: [], expirationsByCacheKind: new Map() },
    undefined,
    undefined,
    undefined,
  );
  return workAsyncStorage.run(trabajo, () => workUnitAsyncStorage.run(peticion, ejecutar));
}

test("no hay POST ni canje de Gmail aunque quede una solicitud firmada y se active la bandera", async () => {
  const { cuenta, huella } = await preparar();
  const estado = await crearSolicitud(cuenta.id, huella, gmail, origen);
  const firma = firmarConexion(
    { cuenta: cuenta.id, estado, verificador: randomUUID() },
    process.env.AUTH_SECRET!,
  );
  const retorno = new NextRequest(
    origen + "/api/integraciones/google/drive/retorno?state=" + estado + "&code=local",
    {
      headers: { cookie: "__Host-cotejo-conexion-google=" + firma },
    },
  );
  process.env.WEB_GMAIL = "1";
  process.env.WEB_OUTLOOK = "1";
  try {
    expect.soft(disponible(gmail)).toBe(false);
    expect.soft(disponible({ ...gmail, bandera: "outlook" })).toBe(false);
    const post = new Request(origen + "/api/integraciones/google/gmail", { method: "POST" });
    const respuesta = await gestionar(post, "google", "gmail");
    expect.soft(respuesta.status).toBe(404);
    expect.soft(await respuesta.json()).toEqual({ message: "No disponible." });
    const vuelta = await enPeticion(retorno, () => volver(retorno, "google"));
    expect(await vuelta.text()).toContain('href="/integraciones"');
    expect(await consumirSolicitud(cuenta.id, estado, "google", origen)).toBeNull();
    expect(await transaccion((c) => estadoConexiones(c, cuenta.id))).toEqual([]);
  } finally {
    process.env.WEB_GMAIL = "0";
    process.env.WEB_OUTLOOK = "0";
  }
});

test("DELETE de Gmail retira solo Google del mismo sujeto y cuenta, sin conceder lectura histórica", async () => {
  const { cuenta, sujeto, sesion } = await preparar();
  const otra = await preparar();
  const llave = claveDeTokens();
  const guardar = (
    id: string,
    servicio: string,
    identidad: string,
    proveedor: "google" | "microsoft" = "google",
  ) =>
    transaccion((c) =>
      guardarConexion(c, llave, id, {
        ...tokenLocal(),
        proveedor,
        servicio,
        sujeto: identidad,
        vence: new Date(Date.now() + 300_000),
        alcances: ["historico", gmail.alcance],
      }),
    );
  const otroSujeto = randomUUID();
  await transaccion((c) =>
    c.query(
      "INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES('google',$1,$3),('microsoft',$2,$3)",
      [otroSujeto, sujeto, cuenta.id],
    ),
  );
  await guardar(cuenta.id, "gmail", sujeto);
  await guardar(cuenta.id, "drive", sujeto);
  await guardar(cuenta.id, "calendar", otroSujeto);
  await guardar(cuenta.id, "outlook", sujeto, "microsoft");
  await guardar(otra.cuenta.id, "gmail", otra.sujeto);
  const ruta = origen + "/api/integraciones/google/gmail";
  const borrar = (cookie: string) => {
    const req = new NextRequest(ruta, { method: "DELETE", headers: { cookie } });
    return enPeticion(req, () => gestionar(req, "google", "gmail"));
  };
  process.env.WEB_GMAIL = "1";
  try {
    expect.soft((await accesoVigente(cuenta.id, "google", "gmail")) === null).toBe(true);
    expect((await borrar("")).status).toBe(401);
    const respuesta = await borrar("__Host-cotejo=" + sesion);
    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual({ conectada: false, revocada: false, manual: false });
    const quedan = (id: string) =>
      transaccion((c) =>
        c.query("SELECT servicio FROM conexiones WHERE cuenta_id=$1 ORDER BY servicio", [id]),
      ).then((r) => r.rows.map((fila) => fila.servicio));
    expect(await quedan(cuenta.id)).toEqual(["calendar", "outlook"]);
    expect(await quedan(otra.cuenta.id)).toEqual(["gmail"]);
    expect(await transaccion((c) => estadoConexiones(c, cuenta.id))).toContainEqual(
      expect.objectContaining({ servicio: "gmail", retirada: true }),
    );
  } finally {
    process.env.WEB_GMAIL = "0";
  }
});
