import type { Cuenta } from "../cuenta/sesion";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { contextoMotor, type ServicioMotor, type SolicitudMotor } from "../../contratos/motor";
import { proyectarResultados } from "./resultados";
import { validarVista, revalidarSolicitud } from "./revision";

export class RevisionDistinta extends Error {}

// La asignación local se comprueba antes del acceso. El adaptador debe autorizar
// y firmar el mismo ámbito en el motor en cada operación, incluso tras consultar.
export async function autorizarMotor(cuenta: Cuenta, id: string, servicio: ServicioMotor) {
  const despacho = await conExpediente(cuenta, id, async (c) => {
    const permiso = await c.query<{ despacho_id: string }>(
      "SELECT despacho_id FROM expedientes WHERE id=$1",
      [id],
    );
    return permiso.rows[0].despacho_id;
  });
  const ambito = contextoMotor.parse(await servicio.autorizar(cuenta.id, id));
  if (ambito.usuario_id !== cuenta.id || ambito.expediente_id !== id || ambito.despacho_id !== despacho)
    throw new RecursoAusente();
  return ambito;
}

export async function operar(
  cuenta: Cuenta,
  id: string,
  servicio: ServicioMotor,
  orden?: SolicitudMotor,
) {
  const ambito = await autorizarMotor(cuenta, id, servicio);
  const actual = proyectarResultados(validarVista(ambito, await servicio.consultar(ambito)));
  if (!orden) return actual;
  let aprobada: SolicitudMotor;
  try {
    aprobada = revalidarSolicitud(actual, orden);
  } catch {
    throw new RevisionDistinta();
  }
  const posterior = validarVista(ambito, await servicio.revisar(ambito, aprobada));
  if (posterior.progreso.secuencia < actual.progreso.secuencia) throw new RevisionDistinta();
  return proyectarResultados(posterior);
}
