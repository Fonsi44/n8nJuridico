import { afterAll, beforeAll, expect, test } from "vitest";
import { randomBytes, randomUUID } from "node:crypto";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { conAsunto, permisoDePrueba } from "./integraciones";
import { transaccion } from "../lib/bd/conexion";
import {
  contarClientes,
  listarClientes,
  altaCliente,
  retirarCliente,
  prepararContacto,
} from "../lib/clientes/registro";
import { entradaCliente, consultaCliente } from "../lib/clientes/contrato";
import { urlContactos, buscarContacto } from "../lib/clientes/contactos";
import { configurarPermiso, servicioDe } from "../lib/integraciones/servicios";
import { CambioDeAcceso } from "../lib/expedientes/escritura";
import { RecursoAusente } from "../lib/expedientes/permisos";

let fin: (() => Promise<void>) | undefined;
beforeAll(async () => {
  fin = await prepararEsquema(aleatorio());
});
afterAll(() => fin?.());
const dato = { nombre: "Ficha propia", correo: "contacto@ejemplo.test" };
async function elegir(servicio: "people" | "contactos" = "people") {
  const { asunto, alcance, cuenta } = await conAsunto();
  const versionPermiso = await permisoDePrueba(cuenta.id, servicio);
  const sesion = randomBytes(32).toString("hex");
  await transaccion((c) =>
    c.query("INSERT INTO sesiones (huella,cuenta_id,vence) VALUES($1,$2,now()+interval '1 hour')", [
      sesion,
      cuenta.id,
    ]),
  );
  const permiso = { ...alcance, sinTerceros: true as const };
  const fuente = { servicio, versionPermiso, idExterno: randomUUID(), ...dato };
  const preparar = () => prepararContacto(asunto, permiso, sesion, fuente);
  return { asunto, permiso, sesion, fuente, preparar };
}
test("dar de alta una ficha propia no asigna cuentas ni expone campos en la base o en la actividad", async () => {
  const { asunto, alcance, cuenta } = await conAsunto();
  const permiso = { ...alcance, sinTerceros: true as const };
  const entrada = { ...permiso, ...dato, modo: "manual" as const };
  const primero = await altaCliente(asunto, entrada, null);
  expect(primero.nuevo).toBe(true);
  const repetido = await altaCliente(asunto, { ...entrada, correo: "contacto@EJEMPLO.TEST" }, null);
  expect(repetido).toEqual({ id: primero.id, nuevo: false });
  expect(await contarClientes(asunto)).toBe(1);
  const otra = await conAsunto();
  expect((await altaCliente(otra.asunto, { ...entrada, ...otra.alcance }, null)).id).not.toBe(
    primero.id,
  );
  await expect(altaCliente(asunto, { ...entrada, nombre: "Otro nombre" }, null)).rejects.toMatchObject({
    estado: 409,
  });
  await expect(
    altaCliente(asunto, { ...entrada, accesoEsperado: randomUUID() }, null),
  ).rejects.toBeInstanceOf(CambioDeAcceso);
  await expect(listarClientes({ ...asunto, cuenta: otra.cuenta })).rejects.toBeInstanceOf(
    RecursoAusente,
  );
  const fichas = await listarClientes(asunto);
  expect(fichas).toEqual([
    {
      id: primero.id,
      ...dato,
      origenes: [{ servicio: "manual", importado: expect.any(String) }],
      creado: expect.any(String),
      retirable: true,
    },
  ]);
  const { rows } = await transaccion((c) => c.query("SELECT * FROM clientes"));
  expect(rows).toHaveLength(2);
  expect(rows[0].huella).not.toBe(rows[1].huella);
  expect(rows[0].ficha_cifrada.includes(Buffer.from(dato.correo))).toBe(false);
  const actividad = await transaccion((c) =>
    c.query("SELECT detalle FROM actividad WHERE expediente_id=$1", [asunto.expediente]),
  );
  for (const v of Object.values(dato)) expect(JSON.stringify([rows, actividad.rows])).not.toContain(v);
  const asignaciones = await transaccion((c) =>
    c.query("SELECT 1 FROM asignaciones WHERE expediente_id=$1", [asunto.expediente]),
  );
  expect(asignaciones.rowCount).toBe(0);
  const borrar = {
    cliente: primero.id,
    accesoEsperado: alcance.accesoEsperado,
    compartidoEsperado: false,
  };
  await expect(
    retirarCliente(otra.asunto, { ...borrar, accesoEsperado: otra.alcance.accesoEsperado }),
  ).rejects.toBeInstanceOf(RecursoAusente);
  await retirarCliente({ ...asunto, cuenta }, borrar);
  expect(await listarClientes(asunto)).toEqual([]);
  const r = await transaccion((c) =>
    c.query("SELECT 1 FROM origenes_cliente WHERE cliente_id=$1", [primero.id]),
  );
  expect(r.rowCount).toBe(0);
});
test("la consulta admite una dirección completa, solo pide nombre y correo y usa permisos de lectura distintos", () => {
  const direccion = "propio+prueba@ejemplo.test";
  const base = {
    compartidoEsperado: false,
    accesoEsperado: randomUUID(),
    usoAutorizado: true,
    sinTerceros: true,
    correo: direccion,
  };
  expect(consultaCliente.safeParse({ ...base, servicio: "people" }).success).toBe(true);
  for (const extra of [
    { correo: "prueba" },
    { correo: "uno'@ejemplo.test" },
    { idExterno: "x" },
    { sinTerceros: false },
    { usoAutorizado: false },
    { servicio: "gmail" },
  ])
    expect(consultaCliente.safeParse({ ...base, servicio: "people", ...extra }).success).toBe(false);
  expect(
    entradaCliente.safeParse({ ...base, modo: "manual", nombre: "Prueba", servicio: "people" }).success,
  ).toBe(false);
  for (const [proveedor, servicio, alcance] of [
    ["google", "people", "https://www.googleapis.com/auth/contacts.readonly"],
    ["microsoft", "contactos", "https://graph.microsoft.com/Contacts.Read"],
  ] as const) {
    const s = servicioDe(proveedor, servicio)!;
    const u = new URL(
      configurarPermiso(s, "http://localhost:3100", randomUUID(), randomUUID(), randomUUID()),
    );
    expect(u.searchParams.get("scope")?.split(" ")).toEqual(
      proveedor === "google" ? ["openid", alcance] : ["openid", alcance, "offline_access"],
    );
    const q = new URL(urlContactos(servicio, direccion));
    expect(() => urlContactos(servicio, "a")).toThrow();
    if (proveedor === "google") {
      expect(q.origin + q.pathname).toBe("https://people.googleapis.com/v1/people:searchContacts");
      expect(q.searchParams.get("query")).toBe(direccion);
      expect(q.searchParams.get("pageSize")).toBe("2");
      expect(q.searchParams.get("readMask")).toBe("names,emailAddresses");
    } else {
      expect(q.origin + q.pathname).toBe("https://graph.microsoft.com/v1.0/me/contacts");
      expect(q.searchParams.get("$filter")).toBe(
        "emailAddresses/any(a:a/address eq '" + direccion + "')",
      );
      expect(q.searchParams.get("$select")).toBe("id,displayName,emailAddresses");
      expect(q.searchParams.get("$top")).toBe("2");
    }
  }
});
test("la selección revisada es opaca, de un solo uso y queda vinculada al permiso, la sesión y el expediente", async () => {
  process.env.WEB_GOOGLE_CONTACTS = "1";
  try {
    const { asunto, preparar, permiso, sesion, fuente } = await elegir();
    await expect(buscarContacto({ asunto, permiso }, fuente.servicio, dato.correo)).rejects.toThrow(
      "no admite llamadas",
    );
    const vista = await preparar();
    expect(vista).toMatchObject(dato);
    for (const valor of [fuente.idExterno, fuente.versionPermiso, fuente.correo, sesion])
      expect(vista.seleccion).not.toContain(valor);
    const p = { ...permiso, modo: "elegido" as const, seleccion: vista.seleccion };
    const otra = await conAsunto();
    await expect(altaCliente(otra.asunto, { ...p, ...otra.alcance }, sesion)).rejects.toMatchObject({
      estado: 409,
    });
    await expect(altaCliente(asunto, p, randomBytes(32).toString("hex"))).rejects.toMatchObject({
      estado: 409,
    });
    await expect(
      altaCliente(asunto, { ...p, seleccion: p.seleccion + "x" }, sesion),
    ).rejects.toMatchObject({ estado: 409 });
    const guardado = await altaCliente(asunto, p, sesion);
    expect(guardado.nuevo).toBe(true);
    await expect(altaCliente(asunto, p, sesion)).rejects.toMatchObject({ estado: 409 });
    expect((await listarClientes(asunto))[0].origenes).toEqual([
      { servicio: "people", importado: expect.any(String) },
    ]);
    const r = await transaccion((c) =>
      c.query("SELECT * FROM origenes_cliente WHERE cliente_id=$1", [guardado.id]),
    );
    expect(r.rows[0].servicio).toBe("people");
    expect(r.rows[0].importado).toBeInstanceOf(Date);
    expect(JSON.stringify(r.rows)).not.toContain(fuente.idExterno);
    expect(r.rows[0].origen_cifrado.includes(Buffer.from(fuente.idExterno))).toBe(false);
  } finally {
    process.env.WEB_GOOGLE_CONTACTS = "0";
  }
});
test("la selección vence y no sobrevive al cierre de sesión ni a la retirada del permiso", async () => {
  process.env.WEB_OUTLOOK_CONTACTS = "1";
  try {
    for (const tabla of ["selecciones_cliente", "sesiones", "conexiones"]) {
      const { asunto, permiso, preparar, sesion } = await elegir("contactos");
      const { seleccion } = await preparar();
      await transaccion((c) =>
        c.query(
          tabla === "selecciones_cliente"
            ? "UPDATE selecciones_cliente SET vence=now()-interval '5 seconds' WHERE cuenta_id=$1"
            : "DELETE FROM " + tabla + " WHERE cuenta_id=$1",
          [asunto.cuenta.id],
        ),
      );
      await expect(
        altaCliente(asunto, { ...permiso, modo: "elegido", seleccion }, sesion),
      ).rejects.toMatchObject({ estado: 409 });
      expect(await contarClientes(asunto)).toBe(0);
    }
  } finally {
    process.env.WEB_OUTLOOK_CONTACTS = "0";
  }
});

test("la grafía del identificador del asunto no altera la ficha ni la selección", async () => {
  process.env.WEB_GOOGLE_CONTACTS = "1";
  try {
    const { asunto, permiso, sesion, fuente } = await elegir();
    const misma = { ...asunto, expediente: asunto.expediente.toUpperCase() };
    const f = await altaCliente(misma, { ...permiso, ...dato, modo: "manual" }, null);
    expect((await listarClientes(asunto))[0]).toMatchObject(dato);
    await transaccion((c) =>
      c.query("UPDATE origenes_cliente SET importado='2026-01-15T12:00Z' WHERE cliente_id=$1", [f.id]),
    );
    const { seleccion } = await prepararContacto(misma, permiso, sesion, fuente);
    expect(await altaCliente(asunto, { ...permiso, modo: "elegido", seleccion }, sesion)).toEqual({
      id: f.id,
      nuevo: false,
    });
    const fichas = await listarClientes(misma);
    expect(fichas).toHaveLength(1);
    expect(fichas[0].origenes).toEqual([
      { servicio: "manual", importado: "2026-01-15T12:00:00.000Z" },
      { servicio: "people", importado: expect.any(String) },
    ]);
  } finally {
    process.env.WEB_GOOGLE_CONTACTS = "0";
  }
});
test("el intento rechazado por conflicto agota la selección revisada", async () => {
  process.env.WEB_GOOGLE_CONTACTS = "1";
  try {
    const { asunto, permiso, sesion, preparar } = await elegir();
    const anterior = await altaCliente(
      asunto,
      { ...permiso, ...dato, nombre: "Otra ficha", modo: "manual" },
      null,
    );
    const { seleccion } = await preparar();
    const enviar = () => altaCliente(asunto, { ...permiso, modo: "elegido", seleccion }, sesion);
    await expect(enviar()).rejects.toMatchObject({ estado: 409 });
    await retirarCliente(asunto, {
      cliente: anterior.id,
      accesoEsperado: permiso.accesoEsperado,
      compartidoEsperado: false,
    });
    await expect(enviar()).rejects.toMatchObject({ estado: 409 });
    expect(await contarClientes(asunto)).toBe(0);
  } finally {
    process.env.WEB_GOOGLE_CONTACTS = "0";
  }
});
