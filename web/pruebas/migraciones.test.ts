import { randomUUID } from "node:crypto";
import { protegerClave } from "../lib/cuenta/clave";
import { afterAll, beforeAll, expect, test } from "vitest";
import { aleatorio, prepararEsquema } from "./aislamiento";
import { transaccion } from "../lib/bd/conexion";
import { migrar } from "../lib/bd/migraciones";

const destino = aleatorio();
let limpiar: (() => Promise<void>) | undefined;
beforeAll(async () => {
  limpiar = await prepararEsquema(destino);
});
afterAll(async () => {
  await limpiar?.();
});

test("se puede volver a desplegar sobre el mismo esquema conservando las cuentas", async () => {
  const clave = await protegerClave(randomUUID());
  const sql = "INSERT INTO cuentas(correo,clave) VALUES($1,$2) RETURNING id";
  const { rows } = await transaccion((c) =>
    c.query<{ id: string }>(sql, ["migracion@ejemplo.test", clave]),
  );
  expect(await migrar()).toEqual([]);
  const leidas = await transaccion((c) =>
    c.query<{ id: string; esquema: string }>("SELECT id, current_schema() AS esquema FROM cuentas"),
  );
  expect(leidas.rows).toEqual([{ id: rows[0].id, esquema: destino }]);
});
