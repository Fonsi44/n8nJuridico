import { z } from "zod";

// Propuesta de intercambio con el núcleo. No registra rutas ni produce resultados.
const expediente = z.strictObject({ id: z.uuid() });
const texto = z.string().regex(/\S/u);
const aviso = z.literal("La IA puede equivocarse: coteje siempre las fuentes antes de usarlo");
export const fuente = z.strictObject({ documentoId: z.uuid(), pagina: z.int().positive() });
const pasaje = z.strictObject({ fragmento: texto, fuente });
const premisa = z.strictObject({ numero: z.int().positive(), texto, fuente });
const dictamen = z.strictObject({
  conclusion: texto,
  premisas: z
    .array(premisa)
    .min(1)
    .refine((lista) => lista.every((p, i) => p.numero === i + 1), "Numere las premisas desde uno."),
  aviso,
});

// Las fechas desconocidas se conservan como tales. Los decimales se transmiten sin redondear.
const fecha = z.iso.date().nullable();
const moneda = z.string().regex(/^[A-Z]{3}$/);
const importe = z.string().regex(/^(?:0|[1-9]\d*)(?:\.\d+)?$/);

export const analisis = {
  metodo: "POST",
  ruta: "/api/expedientes/:id/analisis",
  parametros: expediente,
  // El servidor determina los documentos del expediente tras comprobar el acceso.
  cuerpo: z.strictObject({}),
  respuesta: z.strictObject({
    expedienteId: z.uuid(),
    indice: z.array(z.strictObject({ titulo: texto, fuente })),
    cronologia: z.array(z.strictObject({ hecho: texto, fecha, fuente })),
    partes: z.array(z.strictObject({ nombre: texto, papel: texto, fuente })),
    cuantias: z.array(z.strictObject({ concepto: texto, importe, moneda, fuente })),
    plazos: z.array(z.strictObject({ descripcion: texto, vencimiento: fecha, fuente })),
    contradicciones: z.array(z.strictObject({ izquierda: pasaje, derecha: pasaje })),
    dictamen,
  }),
} as const;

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
export type AnalisisExpediente = z.infer<typeof analisis.respuesta>;
export type ComprobacionEscrito = z.infer<typeof comprobacion.respuesta>;
export type GastoMensaje = z.infer<typeof gastoMensaje>;

export type ProveedorAnalisis = (
  parametros: z.infer<typeof analisis.parametros>,
  cuerpo: z.infer<typeof analisis.cuerpo>,
) => Promise<AnalisisExpediente>;
export type ProveedorComprobacion = (
  parametros: z.infer<typeof comprobacion.parametros>,
  cuerpo: z.infer<typeof comprobacion.cuerpo>,
) => Promise<ComprobacionEscrito>;
