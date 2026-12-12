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

// Concesión generada en la base desechable. No procede de una respuesta del proveedor ni sirve fuera de la prueba.
export async function permisoDePrueba(cuenta: string, servicio: string) {
  const { servicios } = await import("../lib/integraciones/servicios");
  const { claveDeTokens } = await import("../lib/integraciones/cifrado");
  const { guardarConexion, leerConexion } = await import("../lib/integraciones/boveda");
  const s = servicios.find((p) => p.servicio === servicio);
  if (!s) throw Error("Falta servicio.");
  const clave = claveDeTokens();
  return transaccion(async (c) => {
    const sujeto = randomUUID();
    await c.query("INSERT INTO identidades(proveedor,sujeto,cuenta_id) VALUES($1,$2,$3)", [
      s.proveedor,
      sujeto,
      cuenta,
    ]);
    await guardarConexion(c, clave, cuenta, {
      proveedor: s.proveedor,
      servicio,
      sujeto,
      acceso: randomUUID(),
      renovacion: null,
      vence: new Date(Date.now() + 3600_000),
      alcances: [s.alcance],
    });
    return (await leerConexion(c, clave, cuenta, s.proveedor, servicio))!.version;
  });
}
