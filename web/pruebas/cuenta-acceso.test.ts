import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { POST as mfa } from "../app/api/cuenta/mfa/route";
import { codigoTotp, decodificarBase32 } from "../lib/cuenta/totp";
import { POST } from "../app/api/cuenta/route";
import { transaccion } from "../lib/bd/conexion";
import { acceder } from "../lib/cuenta/acceso";
import { resolverIdentidad } from "../lib/cuenta/identidad";
import { identidadDePerfil } from "../lib/cuenta/perfil";
import { cuentaActual } from "../lib/cuenta/sesion";
import { aleatorio, prepararEsquema } from "./aislamiento";

const cookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nombre: string) => ({ value: cookies.get(nombre) }),
    set: (nombre: string, valor: string) => {
      cookies.set(nombre, valor);
    },
  }),
}));

let limpiar: () => Promise<void>;
beforeAll(async () => {
  vi.stubEnv("WEB_MFA_KEY", randomBytes(32).toString("base64"));
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(async () => {
  vi.unstubAllEnvs();
  await limpiar?.();
});

const clave = "contraseña de prueba";
function peticion(correo: string, secreto = clave, origin = "https://mesa.test") {
  return new Request("https://mesa.test/api/cuenta", {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({ correo, clave: secreto }),
  });
}

async function segundoFactor(datos: object) {
  const respuesta = await mfa(
    new Request("https://mesa.test/api/cuenta/mfa", {
      method: "POST",
      headers: { "content-type": "application/json", origin: "https://mesa.test" },
      body: JSON.stringify(datos),
    }),
  );
  expect(respuesta.status).toBe(200);
  return respuesta.json();
}

async function preparar() {
  const alta = await segundoFactor({ accion: "preparar" });
  expect(alta.modo).toBe("alta");
  return decodificarBase32(alta.semilla);
}

async function completarAlta(semilla?: Buffer, ahora = new Date()) {
  const codigo = codigoTotp(semilla ?? (await preparar()), ahora);
  return segundoFactor({ accion: "confirmar", codigo });
}

test("#0017 el alta provisional tiene sesión pero la identidad verificada empieza limpia", async () => {
  const correo = "victima@ejemplo.test";
  const alta = await POST(peticion("  VICTIMA@ejemplo.test "));
  expect(alta.status).toBe(202);
  expect(await cuentaActual()).toBeNull();
  expect(await alta.json()).toEqual({ mfa: true });
  const { codigosRecuperacion, ...previa } = await completarAlta();
  expect(codigosRecuperacion.length).toBe(10);
  expect(previa).toEqual({ correo, id: expect.any(String) });
  expect(await cuentaActual()).toEqual(previa);
  const origen = await transaccion((c) =>
    c.query("SELECT verificada FROM cuentas WHERE id=$1", [previa.id]),
  );
  expect(origen.rows).toEqual([{ verificada: false }]);
  await transaccion(async (c) => {
    const {
      rows: [d],
    } = await c.query("SELECT despacho_id FROM miembros WHERE cuenta_id=$1", [previa.id]);
    const {
      rows: [e],
    } = await c.query(
      "INSERT INTO expedientes(despacho_id,creador_id,nombre,compartido) VALUES($1,$2,'Previo',true) RETURNING id",
      [d.despacho_id, previa.id],
    );
    await c.query("INSERT INTO borradores(expediente_id,cuenta_id,escrito) VALUES($1,$2,'{}')", [
      e.id,
      previa.id,
    ]);
    const {
      rows: [otro],
    } = await c.query("INSERT INTO despachos DEFAULT VALUES RETURNING id");
    await c.query("INSERT INTO miembros VALUES($1,$2,'miembro')", [otro.id, previa.id]);
    await c.query(
      `INSERT INTO solicitudes_conexion(huella,cuenta_id,sesion,proveedor,servicio,origen)
       SELECT 'pendiente',cuenta_id,huella,'google','drive','mesa' FROM sesiones WHERE cuenta_id=$1`,
      [previa.id],
    );
    await c.query(
      "INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES('google','anterior',$1)",
      [previa.id],
    );
    await c.query(
      `INSERT INTO conexiones(cuenta_id,proveedor,sujeto,servicio,alcances,acceso_cifrado,vence)
       VALUES($1,'google','anterior','drive','{}','prueba',now())`,
      [previa.id],
    );
  });
  const perfil = identidadDePerfil("google", { sub: "real", email: correo, email_verified: true })!;
  const limpia = await transaccion((c) => resolverIdentidad(c, perfil));
  expect(limpia?.correo).toBe(correo);
  const nueva = await transaccion((c) =>
    c.query("SELECT verificada,clave FROM cuentas WHERE correo=$1", [correo]),
  );
  expect(nueva.rows).toEqual([{ verificada: true, clave: null }]);
  expect(limpia?.id).not.toBe(previa.id);
  expect(await cuentaActual()).toBeNull();
  expect((await acceder(peticion(correo), "inicio")).status).toBe(401);
  await transaccion(async (c) => {
    const anterior = (await c.query("SELECT correo, clave FROM cuentas WHERE id=$1", [previa.id]))
      .rows[0];
    expect(anterior.clave).toBeNull();
    expect(anterior.correo).not.toContain("@");
    for (const tabla of [
      "sesiones",
      "factores_mfa",
      "retos_mfa",
      "codigos_recuperacion_mfa",
      "identidades",
      "conexiones",
      "miembros",
      "solicitudes_conexion",
    ]) {
      expect(
        (await c.query("SELECT 1 FROM " + tabla + " WHERE cuenta_id=$1", [previa.id])).rows,
      ).toEqual([]);
    }
    expect(
      (await c.query("SELECT servicio FROM revocaciones_google WHERE cuenta_id=$1", [previa.id]))
        .rows,
    ).toEqual([{ servicio: "drive" }]);
    const miembros = await c.query(
      "SELECT rol,e.id FROM miembros m LEFT JOIN expedientes e USING(despacho_id) WHERE cuenta_id=$1",
      [limpia?.id],
    );
    expect(miembros.rows).toEqual([{ rol: "titular", id: null }]);
    for (const tabla of ["borradores", "asignaciones", "conexiones", "solicitudes_conexion"]) {
      expect(
        (await c.query("SELECT 1 FROM " + tabla + " WHERE cuenta_id=$1", [limpia?.id])).rows,
      ).toEqual([]);
    }
  });
});

test("una contraseña inicia sesión solo con la clave correcta y el alta repetida no la cambia", async () => {
  const correo = "propia@ejemplo.test";
  expect((await POST(peticion(correo))).status).toBe(202);
  const semilla = await preparar();
  const restante = 30000 - (Date.now() % 30000);
  if (restante < 500) await new Promise((resolver) => setTimeout(resolver, restante));
  const { codigosRecuperacion, ...primera } = await completarAlta(
    semilla,
    new Date(Date.now() - 30000),
  );
  expect(codigosRecuperacion.length).toBe(10);
  expect(primera).toStrictEqual({ correo, id: expect.any(String) });
  const repetida = await POST(peticion(correo, "una clave diferente"));
  expect(repetida.status).toBe(409);
  expect(await repetida.json()).toEqual({
    message: "No se pudo crear la cuenta. Pruebe a iniciar sesión o use otro correo.",
  });
  cookies.clear();
  for (const direccion of [correo, "nadie@ejemplo.test"]) {
    const fallo = await acceder(peticion(direccion, "una clave diferente"), "inicio");
    expect(fallo.status).toBe(401);
    expect(await fallo.json()).toEqual({
      message: "Revise el correo y la contraseña e inténtelo de nuevo.",
    });
    expect(await cuentaActual()).toBeNull();
  }
  const inicio = await acceder(peticion(correo), "inicio");
  expect(inicio.status).toBe(202);
  expect(await inicio.json()).toEqual({ mfa: true });
  expect(await cuentaActual()).toBeNull();
  expect(await segundoFactor({ accion: "preparar" })).toEqual({ modo: "verificar" });
  expect(await completarAlta(semilla)).toEqual(primera);
  expect(await cuentaActual()).toEqual(primera);
});

test("origen y credenciales se comprueban antes del alta", async () => {
  const correo = "alta@ejemplo.test";
  const ajeno = await POST(peticion(correo, clave, "https://otro.test"));
  expect(ajeno.status).toBe(403);
  expect(await ajeno.json()).toEqual({ message: "Abra la mesa y vuelva a intentarlo desde allí." });
  for (const datos of [
    peticion("sin-arroba"),
    peticion(correo, "a".repeat(11)),
    peticion(correo, "b".repeat(129)),
    peticion("c".repeat(245) + "@ejemplo.test"),
  ]) {
    const respuesta = await POST(datos);
    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({
      message: "Indique un correo válido y una contraseña de entre 12 y 128 caracteres.",
    });
  }
});

test("un fallo de infraestructura devuelve 503 sin detalles internos", async () => {
  vi.spyOn(await import("next/headers"), "cookies").mockRejectedValueOnce(Error("interno"));
  const fallo = await POST(peticion("fallo@ejemplo.test"));
  expect(fallo.status).toBe(503);
  expect(await fallo.json()).toEqual({
    message: "El acceso a la cuenta no está disponible. Inténtelo más tarde.",
  });
});

test("una validación de contraseña en curso no puede reabrir sesión después de la retirada", async () => {
  const correo = "simultanea@ejemplo.test";
  expect((await POST(peticion(correo))).status).toBe(202);
  const previa = await completarAlta();
  const claves = await import("../lib/cuenta/clave");
  const comprobar = claves.comprobarClave;
  vi.spyOn(claves, "comprobarClave").mockImplementationOnce(async (clave, guardada) => {
    const coincide = await comprobar(clave, guardada);
    const perfil = identidadDePerfil("google", {
      sub: "simultanea",
      email: correo,
      email_verified: true,
    })!;
    await transaccion((c) => resolverIdentidad(c, perfil));
    return coincide;
  });
  const inicio = await acceder(peticion(correo), "inicio");
  expect(inicio.status).toBe(401);
  expect(await cuentaActual()).toBeNull();
  expect(
    (await transaccion((c) => c.query("SELECT 1 FROM sesiones WHERE cuenta_id=$1", [previa.id])))
      .rows,
  ).toEqual([]);
});
