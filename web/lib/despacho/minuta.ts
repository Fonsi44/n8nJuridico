import { z } from "zod";
import { dia } from "../agenda/contrato";

// No recortar el original: el prefijo también determina cómo proteger el CSV.
export const concepto = z
  .string()
  .max(120)
  .regex(/^[\t\r]?[^\p{Cc}\p{Cf}\p{Cs}]+$/u)
  .refine((texto) => texto.trim().length > 0);
export const segundos = z.int().positive();
export const tarifa = z.string().regex(/^\d{1,7}(,\d{1,2})?$/);
export const centimos = z.int().nonnegative();

export function tarifaCentimos(valor: string): number {
  const [euros, fraccion = ""] = tarifa.parse(valor).split(",");
  return Number(euros) * 100 + Number(fraccion.padEnd(2, "0"));
}

const linea = z.strictObject({
  id: z.uuid(),
  fecha: dia,
  concepto,
  segundos,
  tarifaCentimosHora: centimos,
});
export type Linea = z.infer<typeof linea>;
export type LineaValorada = Linea & { importeCentimos: number };

export class ImporteExcesivo extends Error {}

function importeSeguro(valor: bigint) {
  if (valor > BigInt(Number.MAX_SAFE_INTEGER)) throw new ImporteExcesivo();
  return Number(valor);
}

export function importeCentimos(duracion: number, tarifaCentimosHora: number): number {
  const producto = BigInt(segundos.parse(duracion)) * BigInt(centimos.parse(tarifaCentimosHora));
  return importeSeguro((producto + 1800n) / 3600n);
}

export function minuta(lineas: readonly Linea[]): {
  lineas: LineaValorada[];
  totalCentimos: number;
} {
  let total = 0n;
  const valoradas = linea
    .array()
    .parse(lineas)
    .map((l) => {
      const importe = importeCentimos(l.segundos, l.tarifaCentimosHora);
      total += BigInt(importe);
      return { ...l, importeCentimos: importe };
    });
  return { lineas: valoradas, totalCentimos: importeSeguro(total) };
}

function celda(texto: string) {
  const prefijo = /^[=+@\t\r-]/.test(texto) ? "'" : "";
  return '"' + prefijo + texto.replaceAll('"', '""') + '"';
}

export function csvMinuta({ lineas }: ReturnType<typeof minuta>): string {
  const cabecera = "fecha,concepto,segundos,tarifa_centimos_hora,importe_centimos";
  const filas = lineas.map((l) =>
    [l.fecha, celda(l.concepto), l.segundos, l.tarifaCentimosHora, l.importeCentimos].join(","),
  );
  return [cabecera, ...filas, ""].join("\r\n");
}
