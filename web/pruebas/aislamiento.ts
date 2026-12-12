import { randomBytes } from "node:crypto";
import { cerrarWeb, enWeb, esquemaPrueba } from "../lib/bd/conexion";
import { migrar } from "../lib/bd/migraciones";

export const aleatorio = () => "web_prueba_" + randomBytes(12).toString("hex");
export async function prepararEsquema(nombre: string) {
  const identificador = esquemaPrueba.parse(nombre);
  const anterior = process.env.WEB_ESQUEMA_PRUEBA;
  process.env.WEB_ESQUEMA_PRUEBA = identificador;
  await enWeb((c) => c.query('CREATE SCHEMA "' + identificador + '"'));
  async function limpiar() {
    try {
      await enWeb((c) => c.query('DROP SCHEMA "' + identificador + '" CASCADE'));
    } finally {
      if (anterior === undefined) delete process.env.WEB_ESQUEMA_PRUEBA;
      else process.env.WEB_ESQUEMA_PRUEBA = anterior;
      await cerrarWeb();
    }
  }
  try {
    await migrar();
    if ((await migrar()).length) throw Error("La migración se ha repetido.");
    return limpiar;
  } catch (e) {
    await limpiar();
    throw e;
  }
}
