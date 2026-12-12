import type { PoolClient } from "pg";
import { z } from "zod";
import { comprobarAlcance } from "../expedientes/escritura";
import { conExpediente, RecursoAusente } from "../expedientes/permisos";
import { datosSubida } from "./contrato";
import { conLote } from "./lote";
import { recuperar } from "./almacen";
import type { RepositorioDocumentos } from "./repositorio";
import { campos, fichaBD, prepararArchivo, registrarArchivo } from "./registro";
import { correosLocales } from "./correos";
const interno = fichaBD.extend({
  sha256: z.string().length(64),
  clave: z.instanceof(Buffer).refine((b) => b.length === 32),
});
async function buscar(c: PoolClient, expediente: string, id: string) {
  const { rows } = await c.query(
    "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 AND id=$2",
    [expediente, z.uuid().parse(id)],
  );
  if (!rows.length) throw new RecursoAusente();
  return fichaBD.parse(rows[0]);
}

// La web solo conserva originales de demostración hasta la migración al motor.
export const local: RepositorioDocumentos = {
  ...correosLocales,
  listar: ({ cuenta, expediente }) =>
    conExpediente(cuenta, expediente, async (c) => {
      const { rows } = await c.query(
        "SELECT " + campos + " FROM documentos WHERE expediente_id=$1 ORDER BY creado DESC,id",
        [expediente],
      );
      return fichaBD.array().parse(rows);
    }),
  ficha: ({ cuenta, expediente }, id) =>
    conExpediente(cuenta, expediente, (c) => buscar(c, expediente, id)),
  abrir: ({ cuenta, expediente }, id) =>
    conExpediente(cuenta, expediente, async (c) => {
      const { rows } = await c.query(
        "SELECT " +
          campos +
          ",sha256,clave FROM documentos JOIN claves_documentos USING(expediente_id) WHERE expediente_id=$1 AND id=$2",
        [expediente, z.uuid().parse(id)],
      );
      if (!rows.length) throw new RecursoAusente();
      const { clave, sha256, ...ficha } = interno.parse(rows[0]);
      const bytes = await recuperar({ expediente, id, huella: sha256 }, clave, ficha.tamano);
      return { ficha, bytes };
    }),
  async guardar({ cuenta, expediente }, entrada, bytes, origen) {
    const datos = datosSubida.parse(entrada);
    // No decodificar archivos de un asunto no autorizado ni tener la BD bloqueada durante la lectura.
    await conExpediente(cuenta, expediente, async (_, actual) => {
      comprobarAlcance(actual, datos);
    });
    const preparado = await prepararArchivo(bytes);
    return conLote({ cuenta, expediente }, datos, async (c) => {
      const alta = await registrarArchivo(c, { cuenta, expediente }, datos.titulo, preparado, origen);
      const ubicacion = { expediente, id: alta.ficha.id, huella: preparado.huella };
      return { resultado: alta, lote: alta.nuevo ? [{ ubicacion, bytes }] : [] };
    });
  },
};
