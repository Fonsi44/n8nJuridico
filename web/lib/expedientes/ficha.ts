import { Temporal } from "temporal-polyfill";
import { zonaCita } from "../agenda/horas";
import { createHmac, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import type { Cuenta } from "../cuenta/sesion";
import { datosCliente } from "../clientes/contrato";
import { claveCliente } from "../clientes/seleccion";
import { claveDe } from "../documentos/registro";
import { cifrar, descifrar } from "../integraciones/cifrado";
import {
  datosFicha,
  escrituraFicha,
  type Carpeta,
  type EscrituraFicha,
  type Ficha,
} from "./contrato";
import { comprobarAlcance } from "./escritura";
import { actividadDe } from "./lectura";
import { conExpediente, registrar, RecursoAusente } from "./permisos";

export class FichaDesfasada extends Error {}
const claveFicha = (clave: Buffer) =>
  createHmac("sha256", clave).update("asuntos/v1/ficha").digest();

// Mismo bloqueo que la ficha. Solo salen el identificador y el nombre del cliente.
async function opciones(c: PoolClient, id: string) {
  const { rows } = await c.query<{
    id: string;
    ficha_cifrada: Buffer;
    clave: Buffer;
  }>(
    `SELECT f.id,f.ficha_cifrada,k.clave FROM clientes f JOIN claves_documentos k USING(expediente_id)
   WHERE f.expediente_id=$1 ORDER BY f.creado DESC,f.id`,
    [id],
  );
  return rows.map((f) => {
    const texto = descifrar(f.ficha_cifrada, claveCliente(f.clave, "ficha"), id + ":" + f.id);
    return { id: f.id, nombre: datosCliente.parse(JSON.parse(texto)).nombre };
  });
}

async function cargar(c: PoolClient, carpeta: Carpeta) {
  const { id, acceso, compartido } = carpeta;
  const {
    rows: [fila],
  } = await c.query<{ version: string; ficha_cifrada: Buffer; clave: Buffer }>(
    `SELECT f.version,f.ficha_cifrada,k.clave FROM fichas_asunto f LEFT JOIN claves_documentos k USING(expediente_id)
   WHERE f.expediente_id=$1`,
    [id],
  );
  const datos: EscrituraFicha["datos"] = fila
    ? datosFicha.parse(
        JSON.parse(descifrar(fila.ficha_cifrada, claveFicha(fila.clave), id + ":" + fila.version)),
      )
    : {
        organo: "",
        procedimiento: "",
        cuantiaCentimos: null,
        partes: [],
        cuestiones: [],
      };
  const clientes = await opciones(c, id);
  // Retirar un cliente rompe el enlace, pero conserva la parte histórica.
  for (const p of datos.partes) {
    if (!clientes.some((cliente) => cliente.id === p.clienteId)) p.clienteId = null;
  }
  return {
    datos,
    clientes,
    version: fila?.version ?? null,
    accesoEsperado: acceso,
    compartidoEsperado: compartido,
  };
}

// La fecha jurídica es un día civil. Solo para ordenar se usa el inicio del día en Madrid.
async function conCronologia(
  c: PoolClient,
  id: string,
  ficha: Omit<Ficha, "cronologia">,
): Promise<Ficha> {
  const actividad = await actividadDe(c, id);
  const cronologia = [
    ...actividad.map((evento) => ({ evento, instante: Date.parse(evento.fecha) })),
    ...ficha.datos.cuestiones.map((evento) => ({
      evento,
      instante: Temporal.PlainDate.from(evento.fecha).toZonedDateTime(zonaCita).epochMilliseconds,
    })),
  ]
    .sort((a, b) => b.instante - a.instante)
    .map((fila) => fila.evento);
  return { ...ficha, cronologia };
}

export function leerFicha(cuenta: Cuenta, id: string) {
  return conExpediente(cuenta, id, async (c, carpeta) =>
    conCronologia(c, carpeta.id, await cargar(c, carpeta)),
  );
}
export function guardarFicha(cuenta: Cuenta, id: string, entrada: EscrituraFicha) {
  return conExpediente(cuenta, id, async (c, carpeta) => {
    const solicitud = escrituraFicha.parse(entrada);
    comprobarAlcance(carpeta, solicitud);
    const actual = await cargar(c, carpeta);
    if (actual.version !== solicitud.version) throw new FichaDesfasada();
    for (const p of solicitud.datos.partes) {
      if (
        p.clienteId &&
        !actual.clientes.some((f) => f.id === p.clienteId && f.nombre === p.nombre)
      )
        throw new RecursoAusente();
    }
    const version = randomUUID();
    const clave = claveFicha(await claveDe(c, carpeta.id));
    const sobre = cifrar(JSON.stringify(solicitud.datos), clave, carpeta.id + ":" + version);
    await c.query(
      `INSERT INTO fichas_asunto(expediente_id,version,ficha_cifrada) VALUES($1,$2,$3)
    ON CONFLICT(expediente_id) DO UPDATE SET version=excluded.version,ficha_cifrada=excluded.ficha_cifrada`,
      [carpeta.id, version, sobre],
    );
    await registrar(c, carpeta.id, cuenta.id, "Actualizó la ficha del asunto.");
    return conCronologia(c, carpeta.id, { ...solicitud, version, clientes: actual.clientes });
  });
}
