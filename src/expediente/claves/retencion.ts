import { z } from 'zod';

const dias = z.int().nonnegative();
const plazos = {
  originales: dias,
  pasajes: dias,
  derivados: dias,
  temporales: dias,
  registros: dias, // El registro independiente de borrados queda fuera de esta política.
};
const categorias = z.object(plazos).keyof();
export type Categoria = z.infer<typeof categorias>;

export const politicaRetencion = z.strictObject({
  ...plazos,
  copiasDatos: dias,
  copiasClaves: dias,
}).refine(p => p.copiasClaves < p.copiasDatos);

export type PoliticaRetencion = z.infer<typeof politicaRetencion>;

const argumentos = z.tuple([categorias, z.date(), politicaRetencion]);

export function vencimiento(categoria: Categoria, origen: Date, politica: PoliticaRetencion): Date {
  const entrada = argumentos.safeParse([categoria, origen, politica]);
  if (!entrada.success) throw new Error('Retención inválida');

  const [nombre, fecha, plazosDespacho] = entrada.data;
  const resultado = new Date(fecha);
  resultado.setUTCDate(resultado.getUTCDate() + plazosDespacho[nombre]);
  if (Number.isNaN(resultado.getTime())) throw new Error('Retención inválida');
  return resultado;
}
