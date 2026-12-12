import { afterAll, beforeAll, expect, test } from "vitest";
import { transaccion } from "../lib/bd/conexion";
import { resolverIdentidad, type Identidad } from "../lib/cuenta/identidad";
import { aleatorio, prepararEsquema } from "./aislamiento";

let limpiar: () => Promise<void>;
beforeAll(async () => {
  limpiar = await prepararEsquema(aleatorio());
});
afterAll(async () => {
  await limpiar();
});

const google = (sujeto: string, correo: string, verificado = true): Identidad => ({
  proveedor: "google",
  sujeto,
  correo,
  correoVerificado: verificado,
});
const resolver = (identidad: Identidad) =>
  transaccion((cliente) => resolverIdentidad(cliente, identidad));
const cuentasCon = (correo: string) =>
  transaccion((c) => c.query("SELECT id FROM cuentas WHERE correo = $1", [correo])).then((r) => r.rows);

test("el primer acceso con un correo verificado crea la cuenta, su despacho y la identidad", async () => {
  const cuenta = await resolver(google("g-1", "nueva@ejemplo.test"));
  expect(cuenta?.correo).toBe("nueva@ejemplo.test");
  const despachos = await transaccion((c) =>
    c.query("SELECT rol FROM miembros WHERE cuenta_id = $1", [cuenta?.id]),
  );
  expect(despachos.rows).toEqual([{ rol: "titular" }]);
});

test("el segundo acceso devuelve la misma cuenta aunque cambie el correo del proveedor", async () => {
  const primera = await resolver(google("g-2", "estable@ejemplo.test"));
  const segunda = await resolver(google("g-2", "otro-correo@ejemplo.test"));
  expect(segunda?.id).toBe(primera?.id);
  expect(await cuentasCon("otro-correo@ejemplo.test")).toEqual([]);
});

test("un correo verificado se enlaza a la cuenta existente con ese correo", async () => {
  await transaccion((c) =>
    c.query("INSERT INTO cuentas (correo, clave) VALUES ('previa@ejemplo.test', 'x')"),
  );
  const cuenta = await resolver(google("g-3", "previa@ejemplo.test"));
  expect(cuenta?.correo).toBe("previa@ejemplo.test");
  expect(await cuentasCon("previa@ejemplo.test")).toHaveLength(1);
});

test("un correo sin verificar no entra ni se enlaza a una cuenta ajena", async () => {
  await transaccion((c) =>
    c.query("INSERT INTO cuentas (correo, clave) VALUES ('victima@ejemplo.test', 'x')"),
  );
  expect(await resolver(google("g-4", "victima@ejemplo.test", false))).toBeNull();
  expect(await resolver(google("g-5", "inedito@ejemplo.test", false))).toBeNull();
  expect(await cuentasCon("inedito@ejemplo.test")).toEqual([]);
});

test("la misma persona en dos proveedores no mezcla cuentas distintas", async () => {
  const a = await resolver(google("g-6", "a@ejemplo.test"));
  const b = await resolver({ proveedor: "microsoft", sujeto: "m-6", correo: "b@ejemplo.test", correoVerificado: true });
  expect(a?.id).not.toBe(b?.id);
});

test("un sujeto de otro proveedor con el mismo identificador es otra identidad", async () => {
  const a = await resolver(google("igual", "uno@ejemplo.test"));
  const b = await resolver({ proveedor: "microsoft", sujeto: "igual", correo: "dos@ejemplo.test", correoVerificado: true });
  expect(a?.id).not.toBe(b?.id);
});

test("las cuentas creadas por un proveedor no admiten el acceso con contraseña", async () => {
  await resolver(google("g-8", "sinclave@ejemplo.test"));
  const fila = await transaccion((c) =>
    c.query("SELECT clave FROM cuentas WHERE correo = 'sinclave@ejemplo.test'"),
  );
  expect(fila.rows[0].clave).toBeNull();
});
