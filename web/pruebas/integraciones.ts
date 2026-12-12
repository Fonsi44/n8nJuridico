import { randomUUID } from "node:crypto";
import { transaccion } from "../lib/bd/conexion";
import { crearExpediente } from "../lib/expedientes/escritura";
import type { Cuenta } from "../lib/cuenta/sesion";

export async function conAsunto() {
  const cuenta = await transaccion(async (c) => {
    const alta = await c.query<Cuenta>("INSERT INTO cuentas(correo) VALUES($1) RETURNING id,correo", [
      randomUUID() + "@ejemplo.test",
    ]);
    const despacho = await c.query<{ id: string }>("INSERT INTO despachos DEFAULT VALUES RETURNING id");
    await c.query("INSERT INTO miembros(despacho_id,cuenta_id,rol) VALUES($1,$2,'titular')", [
      despacho.rows[0].id,
      alta.rows[0].id,
    ]);
    return alta.rows[0];
  });
  const carpeta = await crearExpediente(cuenta, { nombre: "Pruebas de importación" });
  const alcance = {
    compartidoEsperado: carpeta.compartido,
    accesoEsperado: carpeta.acceso,
    usoAutorizado: true as const,
  };
  return { cuenta, carpeta, asunto: { cuenta, expediente: carpeta.id }, alcance };
}
