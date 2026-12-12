import type { ServicioSalida } from "../contratos/salidas";
import type { ServicioMotor } from "../contratos/motor";
import type { RepositorioDocumentos } from "../lib/documentos/repositorio";

export type ProveedorMotor = {
  servicio: ServicioMotor;
  documentos: RepositorioDocumentos;
  salidas?: ServicioSalida;
};

// Hasta la migración no hay adaptador privado ni firma de peticiones en producción.
// Activar solo una variable nunca conecta el núcleo ni cambia el dueño de los datos.
export function motorDisponible(proveedor?: ProveedorMotor) {
  return process.env.WEB_MOTOR === "1" ? proveedor : undefined;
}

export function preguntaDocumentoDisponible() {
  if (process.env.WEB_PREGUNTAR_DOCUMENTO !== "1" || !motorDisponible()) return false;
  // §6.4. No existe aún el contrato de autorización de salida del texto final.
  return false;
}
