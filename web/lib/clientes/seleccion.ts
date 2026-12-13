import type { PoolClient } from "pg";
import { z } from "zod";
import { createHash, createHmac } from "node:crypto";
import { cifrar, descifrar } from "../integraciones/cifrado";
import { comprobarPermisoEntrada } from "../integraciones/entrada";
import type { Asunto } from "../documentos/repositorio";
import { datosCliente, servicioContacto, type PermisoCliente } from "./contrato";
import { caducada } from "./errores";

export const fuenteContacto = datosCliente.extend({
  servicio: servicioContacto,
  idExterno: z
    .string()
    .min(1)
    .max(1024)
    .regex(/^[A-Za-z0-9_=+\/-]+$/),
  versionPermiso: z.uuid(),
});
export type Contacto = z.infer<typeof fuenteContacto>;
export const claveCliente = (clave: Buffer, uso: "ficha" | "origen" | "indice" | "eleccion") =>
  createHmac("sha256", clave)
    .update("clientes/v1/" + uso)
    .digest();
export const indice = (clave: Buffer, ...partes: string[]) =>
  createHmac("sha256", claveCliente(clave, "indice")).update(JSON.stringify(partes)).digest("hex");

const huella = (s: string) => createHash("sha256").update(s).digest("hex");
type Referencia = {
  asunto: Asunto;
  permiso: PermisoCliente;
  sesion: string;
  clave: Buffer;
};
function vinculo({ asunto, permiso, sesion }: Referencia) {
  return [
    asunto.cuenta.id,
    asunto.expediente,
    permiso.accesoEsperado,
    permiso.compartidoEsperado,
    sesion,
  ].join(":");
}
export async function elegir(c: PoolClient, r: Referencia, contacto: Contacto) {
  const { cuenta, expediente } = r.asunto;
  const dato = fuenteContacto.parse(contacto);
  await comprobarPermisoEntrada(c, cuenta.id, dato.servicio, dato.versionPermiso);
  const seleccion = cifrar(JSON.stringify(dato), claveCliente(r.clave, "eleccion"), vinculo(r)).toString(
    "base64url",
  );
  await c.query("DELETE FROM selecciones_cliente WHERE vence<=now()");
  const alta = await c.query(
    `INSERT INTO selecciones_cliente(despacho_id,expediente_id,cuenta_id,sesion,huella)
  SELECT e.despacho_id,e.id,$2,s.huella,$4 FROM expedientes e JOIN sesiones s ON s.cuenta_id=$2
  WHERE e.id=$1 AND s.huella=$3 AND s.vence>now()
  ON CONFLICT(despacho_id,expediente_id,cuenta_id,sesion)
  DO UPDATE SET huella=EXCLUDED.huella,vence=EXCLUDED.vence`,
    [expediente, cuenta.id, r.sesion, huella(seleccion)],
  );
  if (!alta.rowCount) throw caducada();
  return { nombre: dato.nombre, correo: dato.correo, seleccion };
}
export async function consumir(c: PoolClient, r: Referencia, seleccion: string) {
  const { cuenta, expediente } = r.asunto;
  const retirar = await c.query(
    `DELETE FROM selecciones_cliente p USING sesiones s
 WHERE p.expediente_id=$1 AND p.cuenta_id=$2 AND p.sesion=$3 AND p.huella=$4 AND p.vence>clock_timestamp()
 AND p.sesion=s.huella AND p.cuenta_id=s.cuenta_id AND s.vence>clock_timestamp()`,
    [expediente, cuenta.id, r.sesion, huella(seleccion)],
  );
  if (!retirar.rowCount) throw caducada();
  const dato = abrirSeleccion(r, seleccion);
  await comprobarPermisoEntrada(c, cuenta.id, dato.servicio, dato.versionPermiso);
  return dato;
}
function abrirSeleccion(r: Referencia, valor: string) {
  try {
    const texto = descifrar(
      Buffer.from(valor, "base64url"),
      claveCliente(r.clave, "eleccion"),
      vinculo(r),
    );
    return fuenteContacto.parse(JSON.parse(texto));
  } catch {
    throw caducada();
  }
}
