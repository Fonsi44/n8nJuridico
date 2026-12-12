import { z } from "zod";
import type { Guardado } from "../expedientes/contrato";
import { foliar, citasDe } from "../chat/folios";
import { referenciaDe } from "../chat/referencia";
import { rutaRedaccion } from "../boe/articulo";
import { fecha } from "../fecha";

export const plantillas = {
  informe: {
    nombre: "Informe de consulta",
    apartados: ["Antecedentes", "Análisis", "Conclusión"],
    ayuda: [
      "Describa el asunto y el alcance de la consulta.",
      "Relacione las fuentes con los hechos.",
      "Recoja el criterio y las cuestiones que siguen abiertas.",
    ],
  },
  solicitud: {
    nombre: "Escrito de solicitud",
    apartados: ["Exposición", "Fundamentos", "Solicitud"],
    ayuda: [
      "Indique el destinatario, la comparecencia y los hechos.",
      "Fundamente la solicitud en las normas correspondientes.",
      "Concrete lo que solicita, el lugar y la fecha.",
    ],
  },
  comunicacion: {
    nombre: "Comunicación",
    apartados: ["Destinatario", "Motivo", "Cierre"],
    ayuda: [
      "Indique a quién se dirige.",
      "Detalle el motivo y las referencias de interés.",
      "Indique cómo responder y firme.",
    ],
  },
} as const;
export type Plantilla = keyof typeof plantillas;
const caracteres = z
  .string()
  .regex(/^[^\u0000-\u0008\u000b\u000c\u000e-\u001f\ud800-\udfff\ufffe\uffff]*$/u);
export const limiteTexto = 50000;
export const limiteCitas = 40;
const claveCita = z.string().regex(/^[\da-f-]{36}:\d+:\d+$/i);
const tramo = z.strictObject({ texto: caracteres.max(limiteTexto), cita: claveCita.optional() });
const apartado = z
  .array(tramo)
  .min(1)
  .max(limiteCitas + 1)
  .refine((a) => a.every((t, i) => Boolean(t.cita) === i < a.length - 1));
export const plantilla = z.enum(["informe", "solicitud", "comunicacion"]);
export const escrito = z
  .strictObject({
    titulo: caracteres.max(170).regex(/^[^\r\n\t]*$/u),
    plantilla,
    apartados: z.tuple([apartado, apartado, apartado]),
  })
  .refine((e) => e.apartados.flat().length <= limiteCitas + 3)
  .refine((e) => e.apartados.flat().reduce((n, t) => n + t.texto.length, 0) <= limiteTexto);
export type Escrito = z.infer<typeof escrito>;
export const peticionBorrador = z.strictObject({ escrito, version: z.uuid().nullable() });
export type PeticionBorrador = z.infer<typeof peticionBorrador>;
export type Cursor = { apartado: number; tramo: number; posicion: number };
export function nuevoEscrito(): Escrito {
  return {
    plantilla: "informe",
    titulo: "",
    apartados: [[{ texto: "" }], [{ texto: "" }], [{ texto: "" }]],
  };
}
export function reunirCitas(guardados: Guardado[]) {
  return guardados.flatMap(({ id, resultado, pregunta }) => {
    if (resultado.kind !== "answer") return [];
    const folios = foliar(resultado);
    return resultado.audit.sentences.flatMap((f, i) => {
      if (f.kind !== "ok") return [];
      return citasDe(f, folios).flatMap(({ numero, cita, evidencia: e }) => {
        if (!cita) return [];
        return [
          {
            id: [id, i + 1, numero].join(":"),
            literal: cita,
            pregunta,
            referencia: referenciaDe(e),
            rotulo: e.block.titulo + " · " + fecha(e.version.fechaVigencia),
            norma: e.norma.id,
            folio: numero,
            ruta: rutaRedaccion(e.norma.id, e.block.blockId, {
              redaccion: e.version.fechaVigencia,
              fijada: e.version.idNorma,
            }),
            avisos: resultado.notices,
          },
        ];
      });
    });
  });
}
export type CitaGuardada = ReturnType<typeof reunirCitas>[number];
export type CitaNumerada = CitaGuardada & { numero: number };
export class CitaAusente extends Error {
  constructor() {
    super("Una cita ya no está en este expediente. Revise las consultas guardadas.");
  }
}

export function insertar(e: Escrito, cursor: Cursor, id: string): Escrito {
  const nuevo = structuredClone(e);
  const partes = nuevo.apartados[cursor.apartado];
  const t = partes[cursor.tramo];
  const p = Math.max(0, Math.min(cursor.posicion, t.texto.length));
  partes.splice(
    cursor.tramo,
    1,
    { texto: t.texto.slice(0, p), cita: id },
    { ...t, texto: t.texto.slice(p) },
  );
  return nuevo;
}
export function retirar(e: Escrito, apartado: number, tramo: number): Escrito {
  const nuevo = structuredClone(e);
  const partes = nuevo.apartados[apartado],
    anterior = partes[tramo],
    siguiente = partes[tramo + 1];
  if (anterior?.cita && siguiente)
    partes.splice(tramo, 2, { ...siguiente, texto: anterior.texto + siguiente.texto });
  return nuevo;
}
export function componer(e: Escrito, citas: CitaGuardada[]) {
  const estilo = plantillas[e.plantilla];
  const indice = new Map(citas.map((c) => [c.id, c]));
  const notas: CitaNumerada[] = [];
  function numerar(id: string) {
    const guardada = indice.get(id);
    if (!guardada) throw new CitaAusente();
    const cita = { ...guardada, numero: notas.length + 1 };
    notas.push(cita);
    return cita;
  }
  const apartados = e.apartados.map((partes, i) => ({
    titulo: estilo.apartados[i],
    ayuda: estilo.ayuda[i],
    tramos: partes.map((t) => ({ texto: t.texto, cita: t.cita ? numerar(t.cita) : undefined })),
  }));
  return { titulo: e.titulo.trim() || estilo.nombre, plantilla: estilo.nombre, apartados, notas };
}
export type DocumentoEscrito = ReturnType<typeof componer>;
