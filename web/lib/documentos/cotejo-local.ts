import type { PoolClient } from "pg";
import { z } from "zod";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { cotejoOriginal } from "./cotejo";
import { correoComprobado } from "./correos";
import { campos, fichaBD, verificarCopia } from "./registro";
import type { RepositorioDocumentos } from "./repositorio";

const interno = fichaBD.extend({
  sha256: z.string().length(64),
  clave: z.instanceof(Buffer).refine((b) => b.length === 32),
});

export async function documentoComprobado(c: PoolClient, expediente: string, id: string) {
  const { rows } = await c.query(
    "SELECT " +
      campos +
      ",sha256,clave FROM documentos JOIN claves_documentos USING(expediente_id) WHERE expediente_id=$1 AND id=$2",
    [expediente, z.uuid().parse(id)],
  );
  if (!rows.length) throw new RecursoAusente();
  const { clave, sha256, ...ficha } = interno.parse(rows[0]);
  const bytes = await verificarCopia(expediente, id, sha256, clave, ficha.tamano);
  return { ficha, bytes, sha256 };
}

async function cotejarCorreo(c: PoolClient, expediente: string, id: string) {
  const { contenido, ...original } = await correoComprobado(c, expediente, id);
  const { rows } = await c.query<{ servicio: string; importado: Date }>(
    `SELECT servicio, importado FROM origenes_correo
     WHERE expediente_id=$1 AND correo_id=$2 ORDER BY importado, servicio`,
    [expediente, id],
  );
  const origenes = rows.map(({ servicio, importado }) => ({
    servicio,
    importado: importado.toISOString(),
  }));
  return cotejoOriginal.parse({
    tipo: "correo",
    id,
    ...original,
    origenes,
    adjuntos: contenido.adjuntos.length,
  });
}

type Entrada = { servicio: string; importado: Date; correo: string | null; orden: number | null };

// Las importaciones y las posiciones se conservan aunque el original se guarde una sola vez.
// El título del correo es el elegido en el expediente, nunca la cabecera del mensaje.
async function cotejarDocumento(c: PoolClient, expediente: string, id: string) {
  const { ficha, sha256 } = await documentoComprobado(c, expediente, id);
  const { rows } = await c.query<Entrada>(
    `SELECT 'local' AS servicio, primera_subida AS importado, NULL AS correo, NULL::int AS orden
       FROM documentos WHERE expediente_id=$1 AND id=$2 AND primera_subida IS NOT NULL
     UNION ALL
     SELECT o.servicio, o.importado, NULL, NULL
       FROM origenes_documento o JOIN documentos d ON d.id=o.documento_id
       WHERE d.expediente_id=$1 AND d.id=$2
     UNION ALL
     SELECT 'adjunto', m.creado, COALESCE(m.titulo, 'Correo ' || left(m.id::text,8)), a.orden
       FROM adjuntos_correo a JOIN correos m ON m.expediente_id=a.expediente_id AND m.id=a.correo_id
       WHERE a.expediente_id=$1 AND a.documento_id=$2
     ORDER BY importado, servicio, correo, orden`,
    [expediente, id],
  );
  const origenes = rows.map(({ servicio, importado, correo, orden }) => ({
    servicio,
    importado: importado.toISOString(),
    ...(servicio === "adjunto" ? { correo, orden } : {}),
  }));
  return cotejoOriginal.parse({
    tipo: "documento",
    id,
    creado: ficha.creado,
    tamano: ficha.tamano,
    sha256,
    origenes,
    adjuntos: null,
  });
}

export const cotejarLocal: RepositorioDocumentos["cotejar"] = ({ cuenta, expediente }, tipo, id) =>
  conExpediente(cuenta, expediente, (c) =>
    tipo === "correo" ? cotejarCorreo(c, expediente, id) : cotejarDocumento(c, expediente, id),
  );
