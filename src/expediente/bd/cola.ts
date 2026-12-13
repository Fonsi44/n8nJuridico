// NUEVO-PORQUE: conceder trabajo por asunto y conciliar efectos inciertos entre procesos.
import type { Pool } from 'pg';
import { huella, sha256 } from '../dominio/huellas';
import { claveEtapa, type EntradaEtapa } from '../dominio/idempotencia';
import { conContexto, type Consulta, type Contexto } from './conexion';

export type Concesion = { clave: string; generacion: number; trabajador: string; venceEn: Date };
export type Referencia = { clave: string; generacion: number; efectoId: string };
export type Resultado =
  | { tipo: 'confirmado'; huellaResultado: string }
  | { tipo: 'no_ejecutado' }
  | { tipo: 'desconocido' };

// Evitar que la conversión a UTF-8 sustituya un carácter por el de otra identidad.
function identificador(id: string) {
  return typeof id === 'string' && id.trim() !== '' && id.isWellFormed() && !id.includes('\0');
}

function validarTrabajador(id: string) {
  if (!identificador(id) || Buffer.byteLength(id) > 256) throw new Error('Trabajador inválido');
}

// Date tiene menos alcance que timestamptz. Revertir antes de entregar una fecha inválida.
function fecha(vence: Date) {
  if (!Number.isFinite(vence.getTime())) throw new Error('Vencimiento fuera de rango');
  return vence;
}

function positivo(valor: number) {
  if (!Number.isSafeInteger(valor) || valor <= 0) throw new Error('Entero positivo seguro requerido');
  return valor;
}

export function crearCola(pool: Pool, contexto: Contexto) {
  const copia = { ...contexto };
  const par = [copia.despachoId, copia.asuntoId];
  if (![...par, copia.usuarioId].every(identificador)) throw new Error('Contexto incompleto');

  async function encolar(entrada: EntradaEtapa, maxIntentos: number): Promise<string> {
    if (entrada.despachoId !== copia.despachoId || entrada.expedienteId !== copia.asuntoId) {
      throw new Error('Trabajo no disponible');
    }
    const clave = claveEtapa(entrada);
    positivo(maxIntentos);
    return conContexto(pool, copia, async q => {
      const asunto = await q('SELECT 1 FROM expediente.asuntos WHERE despacho_id=$1 AND expediente_id=$2', par);
      if (!asunto.rowCount) throw new Error('Trabajo no disponible');
      await q(`INSERT INTO expediente.trabajos (despacho_id, expediente_id, clave, max_intentos)
        VALUES ($1,$2,$3,$4) ON CONFLICT (despacho_id, expediente_id, clave) DO NOTHING`,
      [...par, clave, maxIntentos]);
      return clave;
    });
  }

  async function recuperar(q: Consulta): Promise<number> {
    const { rowCount } = await q(`
      WITH vencidas AS (
        SELECT clave FROM expediente.trabajos WHERE despacho_id=$1 AND expediente_id=$2
          AND estado='concedido' AND NOT conciliacion_pendiente
          AND intentos >= max_intentos AND vence_en <= clock_timestamp()
        FOR UPDATE SKIP LOCKED
      )
      UPDATE expediente.trabajos SET estado='cuarentena', trabajador=NULL, vence_en=NULL
      WHERE despacho_id=$1 AND expediente_id=$2 AND clave IN (SELECT clave FROM vencidas)`, par);
    return rowCount!;
  }

  function recuperarVencidas(): Promise<number> {
    return conContexto(pool, copia, recuperar);
  }

  async function tomar(trabajador: string, duracionMs: number): Promise<Concesion | null> {
    validarTrabajador(trabajador);
    positivo(duracionMs);
    return conContexto(pool, copia, async q => {
      await recuperar(q);
      const { rows } = await q<Concesion>(`
        WITH siguiente AS (
          SELECT clave FROM expediente.trabajos WHERE despacho_id=$1 AND expediente_id=$2
            AND intentos < max_intentos AND NOT conciliacion_pendiente
            AND (estado='pendiente' OR (estado='concedido' AND vence_en <= clock_timestamp()))
          ORDER BY creado, clave LIMIT 1 FOR UPDATE SKIP LOCKED
        )
        UPDATE expediente.trabajos SET estado='concedido', trabajador=$3,
          generacion=generacion+1, intentos=intentos+1,
          vence_en=clock_timestamp() + $4::bigint * interval '1 millisecond'
        WHERE despacho_id=$1 AND expediente_id=$2 AND clave=(SELECT clave FROM siguiente)
        RETURNING clave, generacion::float8, trabajador, vence_en AS "venceEn"`,
      [...par, trabajador, duracionMs]);
      const actual = rows[0];
      if (!actual) return null;
      fecha(actual.venceEn);
      return actual;
    });
  }

  // El predicado de un UPDATE puede evaluarse antes de esperar el bloqueo.
  // Bloquear en una sentencia previa y comprobar el reloj en la escritura.
  async function vigente(c: Concesion, cambio: string, ...valores: unknown[]) {
    const { clave, generacion, trabajador } = c;
    validarTrabajador(trabajador);
    return conContexto(pool, copia, async q => {
      const id = [...par, clave];
      const bloqueo = await q(`SELECT FROM expediente.trabajos
        WHERE despacho_id=$1 AND expediente_id=$2 AND clave=$3 FOR UPDATE`, id);
      if (!bloqueo.rowCount) throw new Error('Concesión no vigente');
      // Solo se interpolan asignaciones SQL constantes de los métodos de esta cola.
      const { rows } = await q<{ vence_en: Date | null; efecto_id: string | null }>(`
        UPDATE expediente.trabajos SET ${cambio}
        WHERE despacho_id=$1 AND expediente_id=$2 AND clave=$3 AND generacion=$4
          AND trabajador=$5 AND estado='concedido' AND vence_en > clock_timestamp()
        RETURNING vence_en, efecto_id`, [...id, generacion, trabajador, ...valores]);
      if (!rows[0]) throw new Error('Concesión no vigente');
      if (rows[0].vence_en) fecha(rows[0].vence_en);
      return rows[0].efecto_id;
    });
  }

  async function latir(c: Concesion, duracionMs: number) {
    await vigente(c, "vence_en=clock_timestamp() + $6::bigint * interval '1 millisecond'", positivo(duracionMs));
  }

  async function completar(c: Concesion, huellaResultado: string) {
    await vigente(c, "estado='completado', huella_resultado=$6, trabajador=NULL, vence_en=NULL",
      huella(huellaResultado));
  }

  async function fallar(c: Concesion) {
    await vigente(c, `estado=CASE WHEN intentos < max_intentos THEN 'pendiente' ELSE 'cuarentena' END,
      trabajador=NULL, vence_en=NULL`);
  }

  async function cancelar(clave: string) {
    return conContexto(pool, copia, async q => {
      const { rowCount } = await q(`
        UPDATE expediente.trabajos SET estado='cancelado', cancelado_en=clock_timestamp(),
          trabajador=NULL, vence_en=NULL
        WHERE despacho_id=$1 AND expediente_id=$2 AND clave=$3 AND estado IN ('pendiente','concedido','incierto')`,
      [...par, clave]);
      if (!rowCount) throw new Error('Trabajo no disponible');
    });
  }

  async function iniciarEfecto(c: Concesion): Promise<Referencia> {
    const { clave, generacion } = c;
    // La generación delimita quién puede conciliar. La clave externa identifica el mismo
    // efecto incluso después de una respuesta firme de no ejecución y otra concesión.
    const efectoId = await vigente(c, `estado='incierto', efecto_id=coalesce(efecto_id,$6),
      conciliacion_pendiente=true, trabajador=NULL, vence_en=NULL`,
    sha256(JSON.stringify(['efecto/v1', clave])));
    return { clave, generacion, efectoId: efectoId! };
  }

  async function conciliar(referencia: Referencia, resultado: Resultado) {
    const { clave, generacion, efectoId } = referencia;
    const { tipo } = resultado;
    if (!['confirmado', 'no_ejecutado', 'desconocido'].includes(tipo)) throw new Error('Resultado inválido');
    const digest = tipo === 'confirmado' ? huella(resultado.huellaResultado) : null;
    return conContexto(pool, copia, async q => {
      // UPDATE bloquea la fila y reevalúa la referencia y el estado si otro conciliador ganó.
      const { rowCount } = await q(`
        UPDATE expediente.trabajos SET
          estado=CASE
            WHEN estado='cancelado' OR $6='desconocido' THEN estado
            WHEN $6='confirmado' THEN 'completado'
            WHEN intentos < max_intentos THEN 'pendiente'
            ELSE 'cuarentena' END,
          huella_resultado=CASE WHEN estado='incierto' THEN $7 END,
          conciliacion_pendiente=($6='desconocido')
        WHERE despacho_id=$1 AND expediente_id=$2 AND clave=$3 AND generacion=$4
          AND efecto_id=$5 AND conciliacion_pendiente AND estado IN ('incierto','cancelado')`,
      [...par, clave, generacion, efectoId, tipo, digest]);
      if (!rowCount) throw new Error('Referencia no vigente');
    });
  }

  return { encolar, tomar, recuperarVencidas, latir, completar, fallar, cancelar, iniciarEfecto, conciliar };
}
