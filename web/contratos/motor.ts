import { z } from "zod";

// Traslado de docs/superpowers/specs/2026-12-12-motor-expedientes-design.md,
// apartados 6, 7 y 10 (con precisiones de v4, b4f605a). La spec describe las
// entidades y las operaciones. Los nombres de campos concretan la propuesta de la web.
const id = z.uuid();
const texto = z.string().regex(/\S/u);
const linea = texto.max(250).regex(/^[^\p{Cc}]+$/u);
const pagina = z.int().min(1).max(2000);
const fecha = z.iso.date().refine((f) => !f.startsWith("0000"));
export const huella = z.string().regex(/^[a-f0-9]{64}$/);
export const avisoIA = z.literal("La IA puede equivocarse: coteje siempre las fuentes antes de usarlo");

// §§7 y 10. Solo el adaptador de servidor firma el contexto. Ninguna decisión
// de la interfaz acepta identificadores de usuario, despacho o roles.
export const contextoMotor = z.strictObject({ despacho_id: id, expediente_id: id, usuario_id: id });
export type ContextoMotor = z.infer<typeof contextoMotor>;

// §§6 y 6.1. El motor calcula el progreso y las huellas, la web no las inventa.
export const estadoExpediente = z.enum([
  "recibido",
  "leyendo",
  "representado",
  "detectado",
  "pendiente_aprobacion",
  "aprobado",
  "analizando",
  "listo",
  "con_errores",
  "cuarentena",
]);
export type EstadoExpediente = z.infer<typeof estadoExpediente>;
export const estadoDocumento = z
  .strictObject({
    documento_id: id,
    titulo: linea.nullable(),
    estado: estadoExpediente,
    paginas: pagina.nullable(),
    procesadas: z.int().min(0).max(2000),
    motivo: texto.nullable(),
  })
  .refine((d) => d.procesadas <= (d.paginas ?? 0), "Páginas procesadas sin total conocido.")
  .refine(
    (d) => !["cuarentena", "con_errores"].includes(d.estado) || !!d.motivo,
    "Falta explicar la incidencia.",
  );
export const claveEtapa = z.strictObject({
  despacho_id: id,
  expediente_id: id,
  documento_sha256: huella,
  etapa: linea,
  version_etapa: linea,
  version_politica: linea,
  version_diccionario: linea,
  huella_entrada: huella,
});
export const progresoMotor = z.strictObject({
  expediente_id: id,
  estado: estadoExpediente,
  documentos: z.array(estadoDocumento).max(50),
  secuencia: z.int().nonnegative(),
  huella_entrada: huella,
});
export type ProgresoMotor = z.infer<typeof progresoMotor>;

// §§6.2 y 6.3. Intervalos [inicio, fin) en unidades UTF-16 de texto de página.
// No se entrega la tabla de reidentificación al cliente.
export const tipoMencion = z.enum([
  "persona",
  "entidad",
  "dni_nie",
  "cif",
  "iban",
  "nss",
  "telefono",
  "correo",
  "domicilio",
  "matricula",
  "catastro",
  "otro",
]);
export type TipoMencion = z.infer<typeof tipoMencion>;
const tramo = z.strictObject({ inicio: z.int().nonnegative(), fin: z.int().positive() });
const ordenado = (t: z.infer<typeof tramo>) => t.inicio < t.fin;
const punto = z.strictObject({ documento_id: id, pagina });
export const pasaje = tramo.extend({ pasaje_id: linea }).refine(ordenado);
export const mencion = tramo
  .extend({
    mencion_id: id,
    tipo: tipoMencion,
    identidad_id: id.nullable(),
    ambigua: z.boolean(),
    candidatas: z.array(id).optional(),
  })
  .refine(ordenado)
  .refine((m) => !m.ambigua || m.identidad_id === null, "Las menciones ambiguas no se fusionan.");
export type Mencion = z.infer<typeof mencion>;
export const paginaRevision = punto
  .extend({
    texto: z.string(),
    pasajes: z.array(pasaje),
    menciones: z.array(mencion),
    revisada: z.boolean(),
    huella_entrada: huella,
  })
  .refine(
    (p) => [...p.menciones, ...p.pasajes].every((t) => t.fin <= p.texto.length),
    "Posiciones fuera de la página.",
  )
  .refine((p) => {
    const menciones = [...p.menciones].sort((a, b) => a.inicio - b.inicio);
    return menciones.every(
      (m, i) =>
        m.inicio >= (menciones[i - 1]?.fin ?? 0) && p.texto.slice(m.inicio, m.fin).trim().length > 0,
    );
  }, "Las menciones se solapan o están vacías.");
export type PaginaRevision = z.infer<typeof paginaRevision>;
export const identidad = z.strictObject({
  identidad_id: id,
  marcador: z.string().regex(/^\[[A-Z_]+_\d+\]$/),
  confirmada: z.boolean(),
});
export const fusion = z
  .strictObject({ fusion_id: id, origen: id, destino: id, motivo: texto })
  .refine((f) => f.origen !== f.destino);
export const referenciaPasaje = punto.extend({ pasaje_id: linea, cita: texto });
export type ReferenciaPasaje = z.infer<typeof referenciaPasaje>;
export const cuasiIdentificadores = z.strictObject({
  grupo_id: id,
  componentes: z
    .array(
      z.strictObject({
        tipo: z.enum(["fecha", "cuantia", "profesion", "organo", "lugar", "otro"]),
        fuente: referenciaPasaje,
      }),
    )
    .min(1),
  propuesta: texto,
  decision: z.enum(["pendiente", "generalizar", "conservar"]),
});

// §6.4. La única autoridad sobre aprobación, anulación y salida es el motor.
// No existe constructor de ContenidoAprobado en la web.
export const huellasRevision = z.strictObject({
  conjunto: huella,
  pasajes: z.array(z.strictObject({ pasaje_id: linea, huella })).min(1),
  diccionario: huella,
  politica: huella,
  detectores: huella,
  ocr: huella,
});
export const aprobacion = z
  .strictObject({
    aprobacion_id: id,
    usuario_id: id,
    fecha: z.iso.datetime({ offset: true }),
    huellas: huellasRevision,
    estado: z.enum(["vigente", "anulada"]),
    motivo: texto.nullable(),
  })
  .refine((a) => (a.estado === "vigente" ? !a.motivo : !!a.motivo));
export const revision = z.strictObject({
  paginas: z.array(paginaRevision).min(1).max(2000),
  identidades: z.array(identidad),
  fusiones: z.array(fusion),
  grupos: z.array(cuasiIdentificadores),
  huellas: huellasRevision,
  aprobacion: aprobacion.nullable(),
  riesgo_residual: texto,
});
export type Revision = z.infer<typeof revision>;

// §§6.5 a 6.7. La web no coteja ni infiere relaciones. El motor identifica las
// fechas dudosas y los hechos retirados. Un plazo mencionado no es un vencimiento calculado.
export const hecho = z
  .strictObject({
    hecho_id: id,
    tipo: z.enum(["hecho", "parte", "cuantia", "plazo"]),
    texto,
    fuente: referenciaPasaje,
    fecha: fecha.nullable(),
    incierta: z.boolean(),
    estado: z.enum(["verificado", "retirado"]),
    motivo: texto.nullable(),
  })
  .refine((h) => (h.estado === "verificado" ? !h.motivo : !!h.motivo));
export const contradiccion = z.strictObject({
  contradiccion_id: id,
  descripcion: texto,
  izquierda: referenciaPasaje,
  derecha: referenciaPasaje,
  origen: z.enum(["determinista", "modelo"]),
  relacion: z.literal("verificada"),
});

// §6.8. La fecha es de la cuestión. Ante alternativas o una transitoria
// el motivo de abstención se mantiene y no se pide una fecha al usuario.
const asunto = z.strictObject({ cuestion_id: id, pregunta: texto });
export const cuestion = z.discriminatedUnion("estado", [
  asunto.extend({ estado: z.literal("propuesta"), fecha_juridica: fecha, fundamento: referenciaPasaje }),
  asunto.extend({
    estado: z.literal("confirmada"),
    fecha_juridica: fecha,
    fundamento: referenciaPasaje,
  }),
  asunto.extend({
    estado: z.literal("abstenida"),
    motivo: texto,
    fundamento: referenciaPasaje.nullable(),
  }),
]);
export type Cuestion = z.infer<typeof cuestion>;
export const citaLegal = z
  .strictObject({
    norma_id: z.string().regex(/^BOE-[A-Z]-\d{4}-\d+$/),
    norma: linea,
    bloque_id: linea.max(200).regex(/^[^\s/?#]+$/),
    articulo: linea,
    version_id: z.string().regex(/^BOE-[A-Z]-\d{4}-\d+$/),
    fecha_copia: fecha,
    fecha_vigencia: fecha,
    fecha_juridica: fecha,
    cita: texto,
  })
  .refine((c) => c.fecha_vigencia <= c.fecha_juridica, "La versión es posterior a la fecha jurídica.");
export const premisa = z
  .strictObject({
    numero: z.int().positive(),
    texto,
    documentos: z.array(referenciaPasaje),
    leyes: z.array(citaLegal),
    estado: z.enum(["verificada", "fallida"]),
    motivo: texto.nullable(),
  })
  .refine((p) =>
    p.estado === "fallida" ? !!p.motivo : !p.motivo && p.documentos.length + p.leyes.length > 0,
  );
export const conclusion = z
  .strictObject({
    texto,
    cuestion_id: id,
    premisas: z.array(z.int().positive()).min(1),
    estado: z.enum(["verificada", "retirada"]),
    motivo: texto.nullable(),
    relacion_conjunta: z.enum(["verificada", "fallida", "indeterminada"]),
  })
  .refine((c) =>
    c.estado === "retirada" ? !!c.motivo : !c.motivo && c.relacion_conjunta === "verificada",
  );
export const entradasDictamen = z.strictObject({
  huella_entrada: huella,
  manifiesto: z.strictObject({ marca_copia: linea, huella_indice: huella }),
  versiones_recuperadas: z.array(linea),
  pasajes: z.array(huella),
  hechos: z.array(huella),
  aprobaciones: z.array(id).min(1),
  fechas: z.array(z.strictObject({ cuestion_id: id, fecha_juridica: fecha })),
  configuracion_modelo: huella,
});

const versionDictamen = z.strictObject({
  dictamen_id: id,
  version: z.int().positive(),
  motor: linea,
  modelo: linea,
  fecha: z.iso.datetime({ offset: true }),
  aviso: avisoIA,
  generado_por_ia: z.literal(true),
  entradas: entradasDictamen,
  premisas: z.array(premisa).min(1),
  conclusiones: z.array(conclusion).min(1),
});
export type Dictamen = z.infer<typeof versionDictamen>;
function respaldada(d: Dictamen, c: z.infer<typeof conclusion>) {
  const bases = c.premisas.map((n) => d.premisas[n - 1]);
  if (bases.some((p) => !p)) return false;
  if (c.estado === "retirada") return true;
  const juridica = d.entradas.fechas.find((f) => f.cuestion_id === c.cuestion_id);
  return (
    !!juridica &&
    bases.every((p) => p.estado === "verificada") &&
    bases.some((p) => p.documentos.length > 0) &&
    bases.some((p) => p.leyes.length > 0) &&
    bases.flatMap((p) => p.leyes).every((l) => l.fecha_juridica === juridica.fecha_juridica)
  );
}
export const dictamen = versionDictamen
  .refine((d) => d.premisas.every((p, i) => p.numero === i + 1), "Premisas sin orden.")
  .refine(
    (d) => new Set(d.entradas.fechas.map((f) => f.cuestion_id)).size === d.entradas.fechas.length,
    "Fechas jurídicas duplicadas.",
  )
  .refine(
    (d) => d.conclusiones.every((c) => respaldada(d, c)),
    "La conclusión carece de respaldo verificado.",
  );
export const vistaMotor = z
  .strictObject({
    despacho_id: id,
    expediente_id: id,
    titulo: linea,
    progreso: progresoMotor,
    revision: revision.nullable(),
    hechos: z.array(hecho),
    contradicciones: z.array(contradiccion),
    cuestiones: z.array(cuestion),
    dictamenes: z.array(dictamen),
  })
  .refine((v) => v.expediente_id === v.progreso.expediente_id, "No coincide el asunto del progreso.")
  .refine(
    (v) => new Set(v.dictamenes.map((d) => d.version)).size === v.dictamenes.length,
    "Versiones repetidas.",
  );
export type VistaMotor = z.infer<typeof vistaMotor>;

// §10. Solo órdenes explícitas, validadas también en el servidor. El motor
// comprueba la huella previa de forma atómica antes de aceptar un cambio.
const agregar = tramo
  .extend({ accion: z.literal("anadir_mencion"), documento_id: id, pagina, tipo: tipoMencion })
  .refine(ordenado);
const corregir = tramo
  .extend({ accion: z.literal("corregir_mencion"), mencion_id: id, tipo: tipoMencion })
  .refine(ordenado);
export const accionMotor = z.discriminatedUnion("accion", [
  agregar,
  corregir,
  z.strictObject({ accion: z.literal("quitar_mencion"), mencion_id: id }),
  punto.extend({ accion: z.literal("revisar_pagina"), huella_entrada: huella }),
  z.strictObject({
    accion: z.literal("asignar_identidad"),
    mencion_id: id,
    identidad_id: id.nullable(),
  }),
  z.strictObject({ accion: z.literal("resolver_fusion"), fusion_id: id, confirmar: z.boolean() }),
  z.strictObject({ accion: z.literal("tratar_grupo"), grupo_id: id, generalizar: z.boolean() }),
  z.strictObject({
    accion: z.literal("aprobar"),
    huellas: huellasRevision,
    revalidar_conjunto: z.literal(true),
  }),
  z.strictObject({
    accion: z.literal("confirmar_fecha"),
    cuestion_id: id,
    fecha_juridica: fecha,
    fundamento: referenciaPasaje,
  }),
  z.strictObject({ accion: z.literal("cancelar") }),
]);
export type AccionMotor = z.infer<typeof accionMotor>;
export const solicitudMotor = z.strictObject({
  expediente_id: id,
  huella_entrada: huella,
  orden: accionMotor,
});
export type SolicitudMotor = z.infer<typeof solicitudMotor>;
export const parteDocumento = z
  .strictObject({
    documento_id: id,
    parte: z.int().positive(),
    total: z.int().positive(),
    sha256: huella,
    sha256_parte: huella,
    bytes: z.instanceof(Uint8Array),
  })
  .refine((p) => p.parte <= p.total);
export const estimacion = z.strictObject({
  estimacion_id: id,
  huella_entrada: huella,
  importe: z.string().regex(/^\d+(?:\.\d+)?$/),
  moneda: z.literal("EUR"),
});
export type Estimacion = z.infer<typeof estimacion>;
export interface ServicioMotor {
  autorizar(usuario_id: string, expediente_id: string): Promise<ContextoMotor>;
  crear(contexto: Omit<ContextoMotor, "expediente_id">, titulo: string): Promise<ContextoMotor>;
  subir(contexto: ContextoMotor, parte: z.infer<typeof parteDocumento>): Promise<void>;
  estado(contexto: ContextoMotor, signal: AbortSignal): AsyncIterable<ProgresoMotor>;
  consultar(contexto: ContextoMotor): Promise<VistaMotor>;
  revisar(contexto: ContextoMotor, solicitud: SolicitudMotor): Promise<VistaMotor>;
  estimar(contexto: ContextoMotor, huella_entrada: string): Promise<Estimacion>;
  confirmar(contexto: ContextoMotor, estimacion: Estimacion): Promise<{ reserva_id: string }>;
  lanzar(contexto: ContextoMotor, reserva_id: string): Promise<ProgresoMotor>;
  dictamen(contexto: ContextoMotor, version: number): Promise<Dictamen>;
  cancelar(contexto: ContextoMotor): Promise<ProgresoMotor>;
  borrar(contexto: ContextoMotor): Promise<{ registro_id: string }>;
}
