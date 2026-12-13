// NUEVO-PORQUE: derivar la clave antes de ejecutar la etapa a partir de sus entradas efectivas.
import { z } from 'zod';
import { huella, sha256 } from './huellas';

const identificador = z.string().min(1).refine(
  valor => valor === valor.trim() && Buffer.byteLength(valor, 'utf8') <= 256,
);
const digest = z.string().transform(huella);

// Comprobar el límite antes de recorrer y copiar. El orden léxico conserva duplicados.
const lista = z.custom<readonly unknown[]>(valor => Array.isArray(valor) && valor.length <= 4096)
  .transform((valores): readonly string[] => Array.from(valores, huella).sort());

const comun = z.strictObject({
  despachoId: identificador,
  expedienteId: identificador,
  etapa: identificador,
  versionEtapa: identificador,
  versionPolitica: identificador,
  versionDiccionario: identificador,
});

const esquema = z.discriminatedUnion('tipo', [
  comun.extend({
    tipo: z.literal('documento'),
    documentoSha256: digest,
    huellaEntrada: digest,
  }),
  comun.extend({
    tipo: z.literal('conjunto'),
    documentos: lista,
    pasajes: lista,
    hechos: lista,
    aprobaciones: lista,
    fechasConfirmadas: lista,
    versionesRecuperadas: lista,
    marcaCopia: identificador,
    huellaIndice: digest,
    configuracion: digest,
  }),
]);

type Comun = z.infer<typeof comun>;
export type EntradaEtapa = z.infer<typeof esquema>;

function prefijo(tipo: EntradaEtapa['tipo'], datos: Comun): string[] {
  return ['etapa/v1', tipo, datos.despachoId, datos.expedienteId, datos.etapa,
    datos.versionEtapa, datos.versionPolitica, datos.versionDiccionario];
}

export function claveEtapa(entrada: EntradaEtapa): string {
  const datos = esquema.parse(entrada);
  const inicio = prefijo(datos.tipo, datos);
  const tupla = datos.tipo === 'documento'
    ? [...inicio, datos.documentoSha256, datos.huellaEntrada]
    : [...inicio, datos.documentos, datos.pasajes, datos.hechos, datos.aprobaciones,
      datos.fechasConfirmadas, datos.versionesRecuperadas, datos.marcaCopia, datos.huellaIndice,
      datos.configuracion];
  return sha256(JSON.stringify(tupla));
}

// Cada elemento ya identifica la pareja ordenada de pasaje corregido y aprobación vigente.
export function huellaExtraccion(pasajes: readonly string[], configuracion: string): string {
  return sha256(JSON.stringify(['extraccion/v1', lista.parse(pasajes), huella(configuracion)]));
}
