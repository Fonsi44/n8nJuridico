// NUEVO-PORQUE: persistir sobres bajo el bloqueo del registro independiente de borrados.
import { randomBytes } from 'node:crypto';
import type { Pool } from 'pg';
import { conContexto, type Consulta, type Contexto } from '../bd/conexion';
import { desenvolver, envolver, type Maestra, type TipoClave } from '../claves/sobre';

type Destino = { base: string, servidor: string | null, puerto: number | null };
type Fila = { id_maestra: string, contenido: Buffer, equivalencias: Buffer };
const filtro = 'WHERE despacho_id=$1 AND expediente_id=$2';
const asunto = 'FROM expediente.asuntos ' + filtro;

// Solo estos errores pueden salir del adaptador. pg puede incluir identificadores y valores.
class ErrorClaves extends Error {}
const ausente = () => new ErrorClaves('Asunto no disponible');
const fallo = () => new ErrorClaves('Operación de claves fallida');
const destinosInvalidos = () => new ErrorClaves('Destinos de claves inválidos');

export function clavesPostgres(almacen: Pool, registro: Pool, contexto: Contexto, maestra: Maestra) {
  const c = { ...contexto };
  const par = [c.despachoId, c.asuntoId];
  const ref = { despacho: c.despachoId, expediente: c.asuntoId };

  async function destino(q: Consulta) {
    const { rows: [d] } = await q<Destino>(`SELECT current_database() AS base,
      inet_server_addr() AS servidor, inet_server_port() AS puerto ${asunto}`, par);
    if (!d) throw ausente();
    if (!d.base || !d.servidor || !d.puerto) throw destinosInvalidos();
    return JSON.stringify([d.base, d.servidor, d.puerto]);
  }

  async function operar<T>(accion: (r: Consulta, a: Consulta) => Promise<T>): Promise<T> {
    if (almacen === registro) throw destinosInvalidos();
    try {
      return await conContexto(registro, c, async r => {
        // conContexto ya tomó una instantánea al fijar el contexto. La lectura tras
        // esperar el bloqueo necesita otra para ver las marcas recién confirmadas.
        const { rows } = await r<{ aislamiento: string }>(`
          SELECT pg_advisory_xact_lock(hashtext($1),hashtext($2)),
            current_setting('transaction_isolation') AS aislamiento`, par);
        // PostgreSQL implementa READ UNCOMMITTED como READ COMMITTED.
        if (!['read committed', 'read uncommitted'].includes(rows[0]!.aislamiento)) throw fallo();
        const origen = await destino(r);
        return conContexto(almacen, c, async a => {
          if (origen === await destino(a)) throw destinosInvalidos();
          return accion(r, a);
        });
      });
    } catch (error) {
      if (error instanceof ErrorClaves) throw error;
      if ((error as { code?: string })?.code === '42501') throw ausente();
      throw fallo();
    }
  }

  // La visibilidad y la ausencia se comprueban en la misma instantánea de RLS.
  async function existe(q: Consulta, tabla: 'registro_borrados' | 'claves_envueltas') {
    const { rows: [fila] } = await q<{ presente: boolean | null }>(
      `SELECT EXISTS (SELECT 1 FROM expediente.${tabla} ${filtro}) AS presente ${asunto}`, par);
    if (!fila) throw ausente();
    if (typeof fila.presente !== 'boolean') throw fallo();
    return fila.presente;
  }

  async function marcar(): Promise<void> {
    await operar(async r => {
      await r(`INSERT INTO expediente.registro_borrados (despacho_id, expediente_id)
        VALUES ($1,$2) ON CONFLICT DO NOTHING`, par);
      if (!await existe(r, 'registro_borrados')) throw fallo();
    });
  }

  async function purgarSiMarcado(r: Consulta, a: Consulta): Promise<boolean> {
    if (!await existe(r, 'registro_borrados')) return false;
    await a('DELETE FROM expediente.claves_envueltas ' + filtro, par);
    if (await existe(a, 'claves_envueltas')) throw fallo();
    return true;
  }

  // También es la puerta de restauración, antes de servir cada asunto de la copia.
  function aplicarBorrado(): Promise<boolean> {
    return operar(purgarSiMarcado);
  }

  async function borrar(): Promise<void> {
    if (!await aplicarBorrado()) throw ausente();
  }

  async function activo<T>(accion: (a: Consulta) => Promise<T>) {
    const resultado = await operar(async (r, a) => await purgarSiMarcado(r, a) ? null : accion(a));
    // Denegar después de confirmar. Lanzar dentro del almacén revertiría la purga.
    if (resultado === null) throw ausente();
    return resultado;
  }

  function nueva(tipo: TipoClave) {
    const clave = randomBytes(32);
    try {
      return envolver(maestra, { ...ref, tipo }, clave).sobre;
    } finally {
      clave.fill(0);
    }
  }

  async function crear(): Promise<void> {
    await activo(async a => {
      const { rowCount } = await a(`INSERT INTO expediente.claves_envueltas
        (despacho_id, expediente_id, id_maestra, contenido, equivalencias)
        VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`,
      [...par, maestra.id, nueva('contenido'), nueva('equivalencias')]);
      if (!rowCount) throw new ErrorClaves('Ya existen claves');
    });
  }

  async function obtener(tipo: TipoClave): Promise<Buffer> {
    if (tipo !== 'contenido' && tipo !== 'equivalencias') throw new ErrorClaves('Tipo de clave inválido');
    const fila = await activo(async a => {
      const { rows: [f] } = await a<Fila>(
        'SELECT id_maestra, contenido, equivalencias FROM expediente.claves_envueltas ' + filtro, par);
      if (!f) throw ausente();
      return f;
    });
    // No producir texto claro si falla algún COMMIT. El llamante limpia la clave devuelta.
    try {
      return desenvolver(maestra, { ...ref, tipo }, { idMaestra: fila.id_maestra, sobre: fila[tipo] });
    } catch {
      throw fallo();
    }
  }

  return { crear, obtener, marcar, borrar, aplicarBorrado };
}
