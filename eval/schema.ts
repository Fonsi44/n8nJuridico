// NUEVO-PORQUE: valida el contrato versionado de la batería del evaluador.
import { z } from 'zod';
import { parseIsoDate, type IsoDate } from '../src/domain/types';
import type { Turno } from '../src/pipeline/contrato';

export interface EvalCase {
  id: string;
  version_esquema: '1.0';
  tipo: 'LITERAL' | 'SIN_RESPUESTA' | 'PREMISA_FALSA' | 'VARIOS_TURNOS' | 'DEROGADO' | 'TEMPORAL';
  pregunta: string;
  historial?: Turno[];
  fecha_referencia: IsoDate;
  respuesta_oro: { texto: string; abstencion_esperada: boolean; premisa_falsa?: boolean };
  respuesta_corrupta: string;
  borrador_oro: string;
  citas_esperadas: {
    norma_id: string;
    articulo: string;
    version_fecha_vigencia: IsoDate;
    fragmento_literal: string;
  }[];
  terminos_clave: string[];
  canario?: boolean;
}

const fechaIso = z.string().transform((valor, ctx) => {
  try {
    return parseIsoDate(valor);
  } catch {
    ctx.addIssue({ code: 'custom', message: 'Fecha de calendario no válida (AAAA-MM-DD)' });
    return z.NEVER;
  }
});

export const CaseSchema: z.ZodType<EvalCase> = z.object({
  id: z.string().trim().min(1),
  version_esquema: z.literal('1.0'),
  tipo: z.enum(['LITERAL', 'SIN_RESPUESTA', 'PREMISA_FALSA', 'VARIOS_TURNOS', 'DEROGADO', 'TEMPORAL']),
  pregunta: z.string().min(1),
  historial: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })).optional(),
  fecha_referencia: fechaIso,
  respuesta_oro: z.object({ texto: z.string(), abstencion_esperada: z.boolean(), premisa_falsa: z.boolean().optional() }),
  respuesta_corrupta: z.string(),
  borrador_oro: z.string(),
  citas_esperadas: z.array(z.object({
    norma_id: z.string().min(1),
    articulo: z.string().min(1),
    version_fecha_vigencia: fechaIso,
    fragmento_literal: z.string().min(1),
  })),
  terminos_clave: z.array(z.string().trim().min(1)),
  canario: z.boolean().optional(),
});
