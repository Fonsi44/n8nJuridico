// NUEVO-PORQUE: conservar las revisiones humanas entre procesos y serializar cambios por asunto.
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { Aprobaciones } from '../dominio/aprobacion';
import { compuesta, copiarHuellas, sha256, type Huellas } from '../dominio/huellas';
import { conContexto, type Consulta, type Contexto } from './conexion';

type Estado = { revision: string | null, documentos: string[], conjunto: string };
type Lectura = { revision: string | null, vigentes: ReadonlyMap<string, string> };

// Los llamadores del motor aportan identificadores opacos. La cota no certifica su origen.
function validarId(id: string): string {
  // Un sustituto UTF-16 aislado se convertiría en otro id al codificarlo para Postgres.
  if (typeof id !== 'string' || !id.isWellFormed() || id.replace(/^ +| +$/g, '') === '' ||
      Array.from(id).length > 256) {
    throw new Error('Id inválido');
  }
  return id;
}

function disponible<T>(filas: T[]): T {
  if (!filas.length) throw new Error('Asunto no disponible');
  return filas[0]!;
}

const estado = `
  FROM expediente.asuntos s
  LEFT JOIN expediente.estado_aprobacion e USING (despacho_id, expediente_id)`;

const asunto = 'WHERE s.despacho_id=$1 AND s.expediente_id=$2';

// El LEFT JOIN distingue un asunto visible sin aprobaciones de uno no disponible.
// La foto y el historial se leen en una misma sentencia, incluso si hay un escritor.
const vigentes = `${estado}
  LEFT JOIN (
    expediente.aprobaciones a JOIN expediente.huellas_pasaje h
      USING (despacho_id, expediente_id, pasaje_id, pasaje, diccionario, politica, detectores, ocr)
  ) ON a.despacho_id=e.despacho_id AND a.expediente_id=e.expediente_id
    AND a.conjunto=e.conjunto AND a.invalidada_en IS NULL
    AND e.conjunto=encode(sha256(convert_to(array_to_json(e.documentos)::text,'UTF8')), 'hex')`;

export function repositorioAprobaciones(pool: Pool, contexto: Contexto) {
  function operar<T>(accion: (q: Consulta, par: string[], usuario: string) => Promise<T>) {
    const c = Object.freeze({ ...contexto });
    return conContexto(pool, c, q => accion(q, [c.despachoId, c.asuntoId], c.usuarioId));
  }

  function escribir<T>(esperada: string | null,
    accion: (q: Consulta, par: string[], actual: Estado, usuario: string) => Promise<T>,
  ) {
    return operar(async (q, par, usuario) => {
      // También cubre la primera alta. En READ COMMITTED la sentencia siguiente
      // toma su instantánea después de que termine el escritor anterior.
      await q("SELECT pg_advisory_xact_lock(hashtextextended($1::text || '/' || $2::text, 0))", par);
      const { rows } = await q<Estado>(`SELECT e.revision, e.documentos, e.conjunto ${estado} ${asunto}`, par);
      const actual = disponible(rows);
      if (esperada !== actual.revision) throw new Error('Revisión obsoleta');
      return accion(q, par, actual, usuario);
    });
  }

  function leer(): Promise<Lectura> {
    return operar(async (q, par) => {
      const { rows } = await q<{ revision: string | null, pasaje_id: string | null, aprobacion_id: string }>(
        `SELECT e.revision, a.pasaje_id, a.aprobacion_id ${vigentes} ${asunto}`, par);
      const { revision } = disponible(rows);
      const mapa = new Map<string, string>();
      for (const fila of rows) {
        if (fila.pasaje_id !== null) mapa.set(fila.pasaje_id, fila.aprobacion_id);
      }
      return { revision, vigentes: mapa };
    });
  }

  async function actualizar(esperada: string | null, documentos: readonly string[], pasajes: ReadonlyMap<string, Huellas>) {
    // Mismo orden binario que COLLATE "C" en la base UTF-8.
    const ids = [...new Set(Array.from(documentos, validarId))]
      .sort((a, b) => Buffer.from(a).compare(Buffer.from(b)));
    const conjunto = sha256(JSON.stringify(ids));
    const foto = JSON.stringify(Array.from(pasajes, ([id, h]) => ({
      pasaje_id: validarId(id), ...copiarHuellas(h),
    })));
    return escribir(esperada, async (q, par) => {
      const revision = randomUUID();
      await q(`INSERT INTO expediente.estado_aprobacion (despacho_id, expediente_id, revision, documentos, conjunto)
        VALUES ($1,$2,$3,$4,$5)
        ON CONFLICT (despacho_id, expediente_id) DO UPDATE SET
          revision=excluded.revision, documentos=excluded.documentos, conjunto=excluded.conjunto`,
      [...par, revision, ids, conjunto]);
      await q('DELETE FROM expediente.huellas_pasaje WHERE despacho_id=$1 AND expediente_id=$2', par);
      await q(`INSERT INTO expediente.huellas_pasaje
          (despacho_id, expediente_id, pasaje_id, pasaje, diccionario, politica, detectores, ocr)
        SELECT $1,$2,p.* FROM jsonb_to_recordset($3) AS p(
          pasaje_id text, pasaje text, diccionario text, politica text, detectores text, ocr text)`,
      [...par, foto]);
      const { rows } = await q<{ pasaje_id: string }>(`
        UPDATE expediente.aprobaciones a SET invalidada_en=clock_timestamp()
        WHERE despacho_id=$1 AND expediente_id=$2 AND invalidada_en IS NULL
          AND (conjunto <> $3 OR NOT EXISTS (
            SELECT FROM expediente.huellas_pasaje h
            WHERE h.despacho_id=$1 AND h.expediente_id=$2 AND h.pasaje_id=a.pasaje_id
              AND (h.pasaje,h.diccionario,h.politica,h.detectores,h.ocr)
                = (a.pasaje,a.diccionario,a.politica,a.detectores,a.ocr)
          ))
        RETURNING pasaje_id`, [...par, conjunto]);
      return { revision, invalidadas: rows.map(fila => fila.pasaje_id).sort() };
    });
  }

  async function aprobar(revision: string, id: string, texto: string, revisada: string): Promise<string> {
    validarId(id);
    return escribir(revision, async (q, par, actual, usuario) => {
      const clave = [...par, id];
      const { rows } = await q<Huellas>(`
        SELECT pasaje, diccionario, politica, detectores, ocr FROM expediente.huellas_pasaje
        WHERE despacho_id=$1 AND expediente_id=$2 AND pasaje_id=$3`, clave);
      if (!rows[0] || sha256(JSON.stringify(actual.documentos)) !== actual.conjunto) {
        throw new Error('Revisión inválida');
      }
      const huellas = copiarHuellas(rows[0]);
      new Aprobaciones(actual.documentos, new Map([[id, huellas]])).aprobar(id, texto, revisada);
      await q(`UPDATE expediente.aprobaciones SET invalidada_en=clock_timestamp()
        WHERE despacho_id=$1 AND expediente_id=$2 AND pasaje_id=$3 AND invalidada_en IS NULL`, clave);
      const alta = await q<{ aprobacion_id: string }>(`
        INSERT INTO expediente.aprobaciones (despacho_id, expediente_id, pasaje_id,
          pasaje, diccionario, politica, detectores, ocr, conjunto, usuario_id)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING aprobacion_id`,
      [...clave, ...Object.values(huellas), actual.conjunto, usuario]);
      return alta.rows[0]!.aprobacion_id;
    });
  }

  // Solo es fiable si el motor ha llamado a actualizar tras cada cambio.
  async function vigente(id: string, aprobacionId: string, actuales: Huellas): Promise<boolean> {
    validarId(id);
    const revisada = compuesta(actuales);
    return operar(async (q, par) => {
      const { rows } = await q<Huellas & { aprobacion_id: string | null }>(`
        SELECT a.aprobacion_id, a.pasaje, a.diccionario, a.politica, a.detectores, a.ocr
        ${vigentes} AND a.pasaje_id=$3 ${asunto}`, [...par, id]);
      const fila = disponible(rows);
      return fila.aprobacion_id === aprobacionId && compuesta(fila) === revisada;
    });
  }

  return { leer, actualizar, aprobar, vigente };
}
