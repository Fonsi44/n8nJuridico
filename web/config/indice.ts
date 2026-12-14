import { z } from "zod";
import type { Ficha } from "../lib/boe/articulo";
import {
  consultaIndice,
  respuestaIndice,
  type ConsultaIndice,
  type RespuestaIndice,
} from "../lib/nucleo/contrato-indice";

// El proveedor entregará hasta 21 coincidencias por página. No se conecta a source_blocks.
export type IndiceDelNucleo = (consulta: string, pagina: number) => Promise<Ficha[]>;
export function indiceDeTexto(proveedor?: IndiceDelNucleo) {
  return z.literal("1").safeParse(process.env.WEB_BUSQUEDA_TEXTO).success ? proveedor : undefined;
}

export type ProveedorIndiceV1 = (consulta: ConsultaIndice) => Promise<unknown>;

function leerConsulta(entrada: unknown): ConsultaIndice {
  try {
    const consulta = consultaIndice.safeParse(entrada);
    if (consulta.success) return consulta.data;
  } catch {
    // Un accesor puede lanzar incluso dentro de safeParse.
  }
  throw Error("Consulta de índice no válida.");
}

function leerRespuesta(salida: unknown, fecha: string, limite: number): RespuestaIndice {
  try {
    const respuesta = respuestaIndice.safeParse(salida);
    if (respuesta.success && respuesta.data.resultados.length <= limite) {
      const vistos = new Set<string>();
      const coherente = respuesta.data.resultados.every(({ normaId, blockId, vigenteDesde, vigenteHasta }) => {
        const clave = JSON.stringify([normaId, blockId]);
        if (vistos.has(clave)) return false;
        vistos.add(clave);
        return vigenteDesde <= fecha && (vigenteHasta === null || fecha < vigenteHasta);
      });
      if (coherente) return respuesta.data;
    }
  } catch {
    // Las excepciones de lectura también invalidan la respuesta completa.
  }
  throw Error("Respuesta de índice no válida.");
}

export function indicePorFecha(
  proveedor?: ProveedorIndiceV1,
): ((entrada: unknown) => Promise<RespuestaIndice>) | undefined {
  if (process.env.WEB_BUSQUEDA_TEXTO !== "1" || typeof proveedor !== "function") return undefined;
  return async (entrada) => {
    const consulta = leerConsulta(entrada);
    const { fecha, limite } = consulta;
    let salida: unknown;
    try {
      salida = await proveedor(consulta);
    } catch {
      throw Error("Índice no disponible.");
    }
    return leerRespuesta(salida, fecha, limite);
  };
}
