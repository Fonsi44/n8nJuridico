import { avisarConexion, leerAviso } from "../lib/integraciones/avisos";
import { intentarRetirada, procesarRetiradas, escucharBajas } from "../lib/integraciones/retirada";
import { permitirProveedor } from "../lib/integraciones/red";
import { randomBytes, randomUUID } from "node:crypto";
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
import { servicioDe, configurarPermiso } from "../lib/integraciones/servicios";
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
  const huella = randomBytes(32).toString("hex");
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
  return { cuenta, huella, sujeto, estado, tomar };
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
