import type { VinculoReunion } from "./vinculo";
import { estadoSalida } from "../../contratos/salidas";
import { iniciarIntento, leerIntento, cerrarIntento, type Intento } from "./intentos";
import { EntregaRevisada } from "./errores";
import type { PoolClient } from "pg";
import {
  reciboSalida,
  revisionSalida,
  type PropuestaSalida,
  type ServicioSalida,
  type Preparacion,
} from "../../contratos/salidas";
import type { ProveedorMotor } from "../../config/motor";
import type { Cuenta } from "../cuenta/sesion";
import { autorizarMotor } from "../motor/acceso";
import { aprobacionAplicable, validarVista } from "../motor/revision";
import type { Carpeta } from "../expedientes/contrato";
import { conExpediente } from "../expedientes/permisos";
import { cargarEscrito } from "./escrito";
import { cargarAgenda } from "./agenda";
import { confirmarEnlace } from "./enlace";
import { huellaFinal } from "./huella";
import { RequiereRevision, SinConfirmacion } from "./errores";
import type { PasoSalida, PeticionAgenda, PeticionEscrito, ResultadoSalida } from "./contrato";

export async function verificarRevision(cuenta: Cuenta, id: string, motor: ProveedorMotor) {
  const contexto = await autorizarMotor(cuenta, id, motor.servicio);
  const vista = validarVista(contexto, await motor.servicio.consultar(contexto));
  const revision = vista.revision;
  if (!revision?.aprobacion || !aprobacionAplicable(vista)) throw new RequiereRevision();
  return {
    contexto,
    entrada: vista.progreso.huella_entrada,
    aprobacion_id: revision.aprobacion.aprobacion_id,
    huellas: revision.huellas,
  };
}

type Resultado = Pick<
  Awaited<ReturnType<ServicioSalida["revisar"]>>,
  "contexto" | "referencia" | "huella_final"
>;
export function coincide(propuesta: PropuestaSalida, r: Resultado) {
  return (
    r.referencia === propuesta.solicitud.referencia &&
    r.huella_final === huellaFinal(propuesta) &&
    r.contexto.despacho_id === propuesta.contexto.despacho_id &&
    r.contexto.expediente_id === propuesta.contexto.expediente_id &&
    r.contexto.usuario_id === propuesta.contexto.usuario_id
  );
}
async function reservar(p: PropuestaSalida, puerta: ServicioSalida): Promise<ResultadoSalida> {
  const r = revisionSalida.parse(await puerta.revisar(p));
  if (!coincide(p, r) || Date.parse(r.vence) <= Date.now()) throw new RequiereRevision();
  return {
    estado: "revisar",
    revision_id: r.revision_id,
    modo: p.solicitud.modo,
    huella_final: r.huella_final,
  };
}
type Orden = PasoSalida & { id: string };
type Cargar = (c: PoolClient, ficha: Carpeta) => Promise<Preparacion>;

type Caso = {
  cuenta: Cuenta;
  id: string;
  origen: string;
  puerta: ServicioSalida;
  motor: ProveedorMotor;
  cargar: Cargar;
};
function guardarRecibo(c: PoolClient, caso: Caso, i: Intento, recibo: string, reunion?: VinculoReunion) {
  const r = { cuenta: caso.cuenta.id, expediente: caso.id, origen: caso.origen, version: i.version };
  return confirmarEnlace(c, r, i, recibo, i.huella_final, reunion);
}

// No se reutiliza el intento incierto para nuevas entregas, incluso cuando
// su versión local ya cambió. Se concilia el recibo exacto o se sigue bloqueando.
async function conciliar(caso: Caso, contexto: PropuestaSalida["contexto"], i: Intento): Promise<never> {
  const { referencia, revision_id, huella_final } = i;
  try {
    const bruto = await caso.puerta.consultar(
      { contexto, referencia, revision_id, huella_final },
      AbortSignal.timeout(8000),
    );
    const r = estadoSalida.parse(bruto);
    if (
      r.estado === "pendiente" ||
      r.referencia !== referencia ||
      r.revision_id !== revision_id ||
      r.huella_final !== huella_final ||
      r.contexto.despacho_id !== contexto.despacho_id ||
      r.contexto.usuario_id !== contexto.usuario_id ||
      r.contexto.expediente_id !== contexto.expediente_id
    )
      throw new SinConfirmacion();
    await conExpediente(caso.cuenta, caso.id, async (c) => {
      await cerrarIntento(c, i);
      if (r.estado === "confirmada") await guardarRecibo(c, caso, i, r.recibo, r.reunion);
    });
  } catch {
    throw new SinConfirmacion();
  }
  throw new EntregaRevisada();
}

async function entregar(caso: Caso, i: Intento): Promise<ResultadoSalida> {
  try {
    const vigente = await verificarRevision(caso.cuenta, caso.id, caso.motor);
    return await conExpediente(caso.cuenta, caso.id, async (c, ficha) => {
      const solicitud = await caso.cargar(c, ficha);
      const p = { ...vigente, acceso: ficha.acceso, solicitud };
      if (solicitud.referencia !== i.referencia || huellaFinal(p) !== i.huella_final)
        throw new SinConfirmacion();
      // Retirar la marca y aplicar el recibo es una sola transacción. Si se
      // interrumpe, la marca de la transacción previa sigue impidiendo el reenvío.
      await cerrarIntento(c, i);
      const r = reciboSalida.parse(
        await caso.puerta.confirmar(p, i.revision_id, i.huella_final, AbortSignal.timeout(8000)),
      );
      if (!coincide(p, r) || r.revision_id !== i.revision_id) throw new SinConfirmacion();
      await guardarRecibo(c, caso, i, r.recibo, r.reunion);
      return { estado: "confirmada" as const };
    });
  } catch {
    throw new SinConfirmacion();
  }
}

async function ejecutar(
  cuenta: Cuenta,
  id: string,
  motor: ProveedorMotor,
  orden: Orden,
  cargar: Cargar,
): Promise<ResultadoSalida> {
  const puerta = motor.salidas;
  if (!puerta) throw new SinConfirmacion();
  const caso = { cuenta, id, origen: orden.id, puerta, motor, cargar };
  const vigente = await verificarRevision(cuenta, id, motor);
  const paso = await conExpediente(cuenta, id, async (c, ficha) => {
    const solicitud = await cargar(c, ficha);
    const { referencia, version, anterior } = solicitud;
    const pendiente = await leerIntento(c, referencia);
    if (pendiente) return { tipo: "previo" as const, pendiente };
    const propuesta = { ...vigente, acceso: ficha.acceso, solicitud };
    if (orden.accion === "revisar") return { tipo: "revision" as const, propuesta };
    if (huellaFinal(propuesta) !== orden.huella_final) throw new RequiereRevision();
    const intento = {
      referencia,
      version,
      anterior,
      permiso: solicitud.permiso,
      revision_id: orden.revision_id,
      huella_final: orden.huella_final,
    };
    await iniciarIntento(c, intento);
    return { tipo: "envio" as const, intento };
  });
  if (paso.tipo === "previo") return conciliar(caso, vigente.contexto, paso.pendiente);
  if (paso.tipo === "revision") return reservar(paso.propuesta, puerta);
  return entregar(caso, paso.intento);
}
export function operarAgenda(cuenta: Cuenta, id: string, motor: ProveedorMotor, orden: PeticionAgenda) {
  return ejecutar(cuenta, id, motor, orden, (c, ficha) => cargarAgenda(c, ficha, cuenta, orden));
}

export function operarEscrito(
  cuenta: Cuenta,
  id: string,
  motor: ProveedorMotor,
  orden: PeticionEscrito,
) {
  return ejecutar(cuenta, id, motor, { ...orden, id }, (c, ficha) =>
    cargarEscrito(c, ficha, cuenta, orden),
  );
}
