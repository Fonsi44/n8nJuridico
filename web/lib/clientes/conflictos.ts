import { z } from "zod";
import { papel } from "../expedientes/contrato";
import { datosCliente } from "./contrato";

const formasSociales = new Set(["sl", "sa", "slu"]);

function terminos(valor: string) {
  const palabras = valor
    .normalize("NFKD")
    .toLocaleLowerCase("es")
    .replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{Nd}]+/u);
  return new Set(palabras.filter((p) => p && !formasSociales.has(p)));
}

function identidad(valor: string) {
  return valor.toUpperCase().replace(/[\s.\-/]/g, "");
}

const texto = datosCliente.shape.nombre;
const denominacion = texto.refine((v) => terminos(v).size > 0);
export const interviniente = z.strictObject({
  papel: z.enum([...papel.options, "representante"]),
  nombre: denominacion,
  documento: texto.refine((v) => identidad(v).length > 0).nullable(),
  grupo: denominacion.nullable(),
});
export type Interviniente = z.infer<typeof interviniente>;

type Motivo = "documento" | "nombre" | "grupo" | "representante";
export type Aviso = Readonly<{
  estado: "posible_coincidencia" | "revision_necesaria";
  revision_necesaria: true;
  motivos: readonly Motivo[];
}>;

function incluido(a: Set<string>, b: Set<string>) {
  return [...a].every((palabra) => b.has(palabra));
}

function coincideNombre(a: Set<string>, b: Set<string>) {
  const [menor, mayor] = a.size <= b.size ? [a, b] : [b, a];
  return (menor.size === mayor.size || menor.size >= 2) && incluido(menor, mayor);
}

function coincideGrupo(a: Set<string>, valor: string | null) {
  if (valor === null) return false;
  const b = terminos(valor);
  return a.size === b.size && incluido(a, b);
}

// Los criterios solo generan avisos. La decisión corresponde al profesional.
export function compararIntervinientes(
  consulta: Interviniente,
  antecedentes: readonly Interviniente[],
): Aviso {
  const actual = interviniente.parse(consulta);
  const lista = z.array(interviniente).parse(antecedentes);
  const motivos: Motivo[] = [];
  if (actual.documento !== null) {
    const documento = identidad(actual.documento);
    if (lista.some((p) => p.documento !== null && identidad(p.documento) === documento)) {
      motivos.push("documento");
    }
  }
  const nombre = terminos(actual.nombre);
  if (lista.some((p) => coincideNombre(nombre, terminos(p.nombre)))) motivos.push("nombre");
  if (actual.grupo !== null) {
    const grupo = terminos(actual.grupo);
    if (lista.some((p) => coincideGrupo(grupo, p.grupo))) motivos.push("grupo");
  }
  const coincide = motivos.length > 0;
  if (coincide && actual.papel === "representante") motivos.push("representante");
  return {
    estado: coincide ? "posible_coincidencia" : "revision_necesaria",
    revision_necesaria: true,
    motivos,
  };
}
