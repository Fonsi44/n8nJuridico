import { z } from "zod";

// Propuesta de intercambio con el núcleo. No registra rutas ni produce resultados.
const expediente = z.strictObject({ id: z.uuid() });
const texto = z.string().regex(/\S/u);
const aviso = z.literal("La IA puede equivocarse: coteje siempre las fuentes antes de usarlo");
export const fuente = z.strictObject({ documentoId: z.uuid(), pagina: z.int().positive() });
const pasaje = z.strictObject({ fragmento: texto, fuente });
// El contrato de análisis se sustituyó por contratos/motor.ts (§§6, 7 y 10).
const moneda = z.string().regex(/^[A-Z]{3}$/);
const importe = z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d+)?$/);

export const comprobacion = {
  metodo: "POST",
  ruta: "/api/expedientes/:id/comprobacion",
  parametros: expediente,
  cuerpo: z.strictObject({ documentoId: z.uuid() }),
  respuesta: z.strictObject({
    expedienteId: z.uuid(),
    documentoId: z.uuid(),
    hallazgos: z.array(pasaje.extend({ observacion: texto, sugerencia: texto.optional() })),
    aviso,
  }),
} as const;

// El SSE actual no tiene este dato. La ausencia de importe no significa coste cero.
export const gastoMensaje = z.strictObject({ importe, moneda });

export type FuenteDocumental = z.infer<typeof fuente>;
export type ComprobacionEscrito = z.infer<typeof comprobacion.respuesta>;
export type GastoMensaje = z.infer<typeof gastoMensaje>;

export type ProveedorComprobacion = (
  parametros: z.infer<typeof comprobacion.parametros>,
  cuerpo: z.infer<typeof comprobacion.cuerpo>,
) => Promise<ComprobacionEscrito>;
