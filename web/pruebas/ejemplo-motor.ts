// Expediente ficticio para montar componentes en pruebas. La web y el servidor no importan este módulo.
import type { VistaMotor, Dictamen, Revision, ReferenciaPasaje } from "../contratos/motor";
export const clavePrueba = (n: number) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const id = clavePrueba;
const huella = (n: number) => n.toString(16).padStart(64, "0");
const texto1 =
  "En Liria, a 14 de marzo de 2024.\n\nEl Sr. Robles entrega las llaves de la vivienda. La parte arrendataria declara una renta de 800 euros al mes.\n\nSe incorpora una relación de los enseres.";
const texto2 = "La entrega se formaliza en el acto. El anexo fija una renta de 900 euros al mes.";
const fuente = (cita: string, pagina = 1): ReferenciaPasaje => ({
  documento_id: id(2),
  pagina,
  pasaje_id: id(2) + "/" + pagina + "/1",
  cita,
});
const renta = fuente("renta de 800 euros al mes");
const segunda = fuente("renta de 900 euros al mes", 2);
const firma = fuente("14 de marzo de 2024");
const intervalo = (texto: string) => ({
  inicio: texto1.indexOf(texto),
  fin: texto1.indexOf(texto) + texto.length,
});
const fecha = "2024-03-14";
const instante = "2026-12-12T10:12:00Z";
const huellas = {
  conjunto: huella(1),
  diccionario: huella(2),
  politica: huella(3),
  detectores: huella(4),
  ocr: huella(5),
  pasajes: [
    { pasaje_id: firma.pasaje_id, huella: huella(6) },
    { pasaje_id: segunda.pasaje_id, huella: huella(7) },
  ],
};

export function revisionPrueba(): Revision {
  return {
    paginas: [texto1, texto2].map((texto, i) => ({
      documento_id: id(2),
      pagina: i + 1,
      texto,
      huella_entrada: huella(50 + i),
      revisada: i === 1,
      pasajes: [{ inicio: 0, fin: texto.length, pasaje_id: i ? segunda.pasaje_id : firma.pasaje_id }],
      menciones: i
        ? []
        : [
            {
              ...intervalo("Liria"),
              tipo: "domicilio",
              mencion_id: id(11),
              ambigua: false,
              identidad_id: id(30),
            },
            {
              ...intervalo("Sr. Robles"),
              tipo: "persona",
              mencion_id: id(12),
              ambigua: true,
              candidatas: [id(31), id(32)],
              identidad_id: null,
            },
          ],
    })),
    identidades: [
      { identidad_id: id(30), marcador: "[CIUDAD_1]", confirmada: true },
      { identidad_id: id(31), marcador: "[PERSONA_1]", confirmada: true },
      { identidad_id: id(32), marcador: "[PERSONA_2]", confirmada: false },
    ],
    fusiones: [
      {
        fusion_id: id(20),
        origen: id(31),
        destino: id(32),
        motivo: "Coincide el apellido, pero no consta el nombre completo.",
      },
    ],
    grupos: [
      {
        grupo_id: id(21),
        componentes: [
          { tipo: "fecha", fuente: firma },
          { tipo: "cuantia", fuente: renta },
          { tipo: "lugar", fuente: fuente("Liria") },
        ],
        propuesta: "Primer trimestre de 2024 en [CIUDAD_1] por [IMPORTE_1].",
        decision: "pendiente",
      },
    ],
    huellas: structuredClone(huellas),
    aprobacion: null,
    riesgo_residual: "La combinación del lugar, el importe y la fecha puede identificar a una persona.",
  };
}

export function versionPrueba(version = 2): Dictamen {
  return {
    version,
    dictamen_id: id(50 + version),
    motor: "revisión de prueba " + version,
    modelo: "modelo de prueba",
    fecha: instante,
    aviso: "La IA puede equivocarse: coteje siempre las fuentes antes de usarlo",
    generado_por_ia: true,
    entradas: {
      huella_entrada: huella(version === 2 ? 10 : 9),
      manifiesto: { marca_copia: "2026-11-13", huella_indice: huella(14) },
      versiones_recuperadas: ["BOE-A-1994-26003#a9#2019-03-06#1"],
      pasajes: [huella(6)],
      hechos: [huella(8)],
      aprobaciones: [id(60)],
      fechas: [{ cuestion_id: id(40), fecha_juridica: fecha }],
      configuracion_modelo: huella(12),
    },
    premisas: [
      {
        numero: 1,
        texto: "Consta la entrega de las llaves.",
        documentos: [fuente("entrega las llaves de la vivienda")],
        leyes: [],
        estado: "verificada",
        motivo: null,
      },
      {
        numero: 2,
        texto: "El artículo regula la duración pactada.",
        documentos: [],
        leyes: [
          {
            norma_id: "BOE-A-1994-26003",
            norma: "Ley de Arrendamientos Urbanos",
            bloque_id: "a9",
            articulo: "Artículo 9",
            version_id: "BOE-A-2019-3108",
            fecha_copia: "2026-11-13",
            fecha_vigencia: "2019-03-06",
            fecha_juridica: fecha,
            cita: "La duración del arrendamiento será libremente pactada por las partes.",
          },
        ],
        estado: "verificada",
        motivo: null,
      },
      {
        numero: 3,
        texto: "El importe del anexo coincide con el contrato.",
        documentos: [segunda],
        leyes: [],
        estado: "fallida",
        motivo: "El anexo y el contrato indican rentas distintas.",
      },
    ],
    conclusiones: [
      {
        cuestion_id: id(40),
        texto:
          version === 2
            ? "Debe examinarse la duración pactada desde la entrega."
            : "La duración requiere examinar el contrato.",
        estado: "verificada",
        premisas: [1, 2],
        motivo: null,
        relacion_conjunta: "verificada",
      },
      {
        cuestion_id: id(40),
        texto: "Se ha determinado una renta única.",
        estado: "retirada",
        premisas: [1, 3],
        motivo: "La premisa 3 ha fallado.",
        relacion_conjunta: "indeterminada",
      },
    ],
  };
}
export function ejemploMotor(): VistaMotor {
  return {
    expediente_id: id(1),
    despacho_id: id(3),
    titulo: "Arrendamiento de vivienda",
    progreso: {
      expediente_id: id(1),
      secuencia: 8,
      estado: "pendiente_aprobacion",
      huella_entrada: huella(10),
      documentos: [
        {
          documento_id: id(2),
          titulo: "Contrato y anexos",
          estado: "pendiente_aprobacion",
          paginas: 2,
          procesadas: 2,
          motivo: null,
        },
      ],
    },
    revision: revisionPrueba(),
    hechos: [
      {
        hecho_id: id(70),
        texto: "Renta de 900 euros según el anexo.",
        tipo: "cuantia",
        fuente: segunda,
        fecha: "2024-04-02",
        incierta: true,
        estado: "verificado",
        motivo: null,
      },
      {
        hecho_id: id(71),
        texto: "Firma del contrato de alquiler.",
        tipo: "hecho",
        fuente: firma,
        fecha,
        incierta: false,
        estado: "verificado",
        motivo: null,
      },
      {
        hecho_id: id(72),
        texto: "La renta se abona el primer día.",
        tipo: "plazo",
        fuente: renta,
        fecha: null,
        incierta: false,
        estado: "retirado",
        motivo: "El pasaje no fija día de pago.",
      },
    ],
    contradicciones: [
      {
        contradiccion_id: id(73),
        descripcion: "Dos importes de renta mensual",
        izquierda: renta,
        derecha: segunda,
        origen: "determinista",
        relacion: "verificada",
      },
    ],
    cuestiones: [
      {
        cuestion_id: id(40),
        pregunta: "¿Qué duración se pactó al inicio?",
        estado: "confirmada",
        fecha_juridica: fecha,
        fundamento: firma,
      },
      {
        cuestion_id: id(41),
        pregunta: "¿Cuándo se entregó la vivienda?",
        estado: "propuesta",
        fecha_juridica: fecha,
        fundamento: firma,
      },
      {
        cuestion_id: id(42),
        pregunta: "¿Qué régimen corresponde a la prórroga?",
        estado: "abstenida",
        motivo: "Hay varias fechas posibles para la prórroga.",
        fundamento: null,
      },
    ],
    dictamenes: [versionPrueba(1), versionPrueba(2)],
  };
}

export function paraAprobar(): VistaMotor {
  const datos = ejemploMotor();
  const revision = datos.revision!;
  revision.paginas.forEach((p) => {
    p.revisada = true;
    p.menciones.forEach((m) => {
      m.ambigua = false;
    });
  });
  revision.fusiones = [];
  revision.grupos[0].decision = "generalizar";
  return datos;
}

export function terminada(): VistaMotor {
  const datos = paraAprobar();
  const revision = datos.revision!;
  revision.aprobacion = {
    aprobacion_id: id(60),
    fecha: instante,
    usuario_id: id(15),
    huellas: structuredClone(revision.huellas),
    estado: "vigente",
    motivo: null,
  };
  datos.progreso.estado = "listo";
  datos.progreso.documentos[0].estado = "listo";
  return datos;
}
