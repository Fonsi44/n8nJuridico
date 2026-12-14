import { z } from "zod";

const texto = z.string().trim().min(1);
const apartado = z.strictObject({
  id: texto,
  titulo: texto,
  estado: z.enum([
    "Comprobado en local",
    "Pendiente de verificar",
    "Pendiente de aprobación",
  ]),
  detalle: texto,
});

export const esquemaFichaConfianza = z.strictObject({
  titulo: texto,
  fecha: z.iso.date(),
  aviso: texto,
  apartados: z
    .array(apartado)
    .min(1)
    .refine(
      (lista) => new Set(lista.map(({ id }) => id)).size === lista.length,
      "Cada apartado debe tener un identificador distinto.",
    ),
});

export const fichaConfianza = esquemaFichaConfianza.parse({
  titulo: "Centro de confianza",
  fecha: "2026-12-14",
  aviso: "Borrador para evaluación. No envíe expedientes ni datos personales.",
  apartados: [
    {
      id: "ubicacion",
      titulo: "Ubicación de los datos",
      estado: "Pendiente de verificar",
      detalle:
        "Falta acreditar el destino de los datos al consultar legislación, almacenar documentos y generar respuestas mediante inferencia. Compruebe las regiones efectivas y las transferencias de cada función.",
    },
    {
      id: "subencargados",
      titulo: "Subencargados",
      estado: "Pendiente de verificar",
      detalle:
        "Falta documentar la relación contractual con los subencargados. Pida la lista por servicio y compruebe qué datos recibe cada uno y con qué finalidad.",
    },
    {
      id: "entrenamiento",
      titulo: "Uso de datos y entrenamiento",
      estado: "Pendiente de verificar",
      detalle:
        "Faltan las condiciones de uso de los datos por servicio. Revise si se utilizan para el entrenamiento de modelos y qué condiciones de conservación se aplican.",
    },
    {
      id: "cifrado",
      titulo: "Cifrado",
      estado: "Pendiente de verificar",
      detalle:
        "El código local cifra las credenciales de integración. Para los expedientes, pida pruebas del cifrado en tránsito, en reposo y en las copias de seguridad.",
    },
    {
      id: "acceso",
      titulo: "Acceso a la cuenta",
      estado: "Comprobado en local",
      detalle:
        "En el código local, la sesión de la cuenta se abre al confirmar el segundo factor. Falta verificar el despliegue y el inicio de sesión único del despacho. Solicite una demostración de ambos controles en el entorno de uso.",
    },
    {
      id: "retencion",
      titulo: "Conservación y borrado",
      estado: "Pendiente de aprobación",
      detalle:
        "Falta aprobar los plazos de conservación y el procedimiento de borrado por clase de dato. Revise por separado consultas, expedientes, registros y copias de seguridad.",
    },
    {
      id: "incidentes",
      titulo: "Gestión de incidentes",
      estado: "Pendiente de aprobación",
      detalle:
        "Falta aprobar el procedimiento ante incidentes. Compruebe quién investiga, cómo se contiene el daño y cómo se avisa al despacho.",
    },
    {
      id: "contacto",
      titulo: "Contacto",
      estado: "Pendiente de aprobación",
      detalle:
        "Falta aprobar el canal de contacto. Confirme la identidad del responsable y la vía para comunicar una incidencia antes de compartir información.",
    },
    {
      id: "revision",
      titulo: "Revisión independiente",
      estado: "Pendiente de verificar",
      detalle:
        "La prueba de intrusión independiente y las certificaciones están sin acreditar. Solicite los informes y compruebe el alcance, la fecha y las correcciones pendientes.",
    },
    {
      id: "accesibilidad",
      titulo: "Accesibilidad",
      estado: "Pendiente de verificar",
      detalle:
        "El objetivo es WCAG 2.2 AA. Falta la revisión manual. Pruebe la navegación por teclado y descargue la ficha de texto para leerla sin conexión.",
    },
  ],
});

export function textoComite(): string {
  const { titulo, aviso, fecha, apartados } = fichaConfianza;
  const cabecera = [
    titulo,
    aviso,
    "Fecha de corte de la ficha · " + fecha,
  ].join("\n");
  const secciones = apartados.map(({ titulo, estado, detalle }) =>
    [titulo, estado, detalle].join("\n"),
  );
  return [cabecera, ...secciones].join("\n\n") + "\n";
}
