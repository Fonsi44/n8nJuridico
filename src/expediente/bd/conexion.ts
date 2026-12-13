// NUEVO-PORQUE: limitar el contexto de autorización a una transacción del rol de aplicación.
import type { Pool, QueryResultRow } from 'pg';

export interface Contexto {
  despachoId: string;
  usuarioId: string;
  asuntoId: string;
}

export type Consulta = <Fila extends QueryResultRow = QueryResultRow>(
  text: string, values: unknown[],
) => Promise<{ rows: Fila[]; rowCount: number | null }>;

// El SQL es del producto. La RLS cubre filtros omitidos, no SQL arbitrario con set_config.
export async function conContexto<T>(
  pool: Pool, contexto: Contexto, fn: (consultar: Consulta) => Promise<T>,
): Promise<T> {
  const ids = [contexto?.despachoId, contexto?.usuarioId, contexto?.asuntoId];
  if (!ids.every(id => typeof id === 'string' && id.trim())) throw new Error('Contexto incompleto');

  const cliente = await pool.connect();
  let descartar = true;
  try {
    await cliente.query('BEGIN');
    await cliente.query(`SELECT set_config('app.despacho_id',$1,true),
      set_config('app.usuario_id',$2,true), set_config('app.asunto_id',$3,true)`, ids);
    let activa = true;
    const consultar: Consulta = async <Fila extends QueryResultRow>(text: string, values: unknown[]) => {
      if (!activa) throw new Error('Consulta fuera de la transacción');
      // El protocolo extendido impide concatenar sentencias incluso sin parámetros.
      const consulta = { text, values, queryMode: 'extended' };
      const { rows, rowCount } = await cliente.query<Fila>(consulta);
      return { rows, rowCount };
    };
    let resultado: T;
    try {
      resultado = await fn(consultar);
    } finally {
      activa = false;
    }
    await cliente.query('COMMIT');
    descartar = false;
    return resultado;
  } catch (error) {
    await cliente.query('ROLLBACK');
    descartar = false;
    throw error;
  } finally {
    cliente.release(descartar);
  }
}
