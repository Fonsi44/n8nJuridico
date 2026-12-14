// NUEVO-PORQUE: calcular la propuesta interna de §9 sin publicar ofertas ni conceder saldo.
import { Temporal } from "temporal-polyfill";
import { z } from "zod";

const fechaCivil = z.iso.date();
const solicitud = z.discriminatedUnion("plan", [
  z.strictObject({ plan: z.literal("profesional"), plazas: z.literal(1) }),
  z.strictObject({ plan: z.literal("despacho"), plazas: z.int().min(2).max(10) }),
  z.strictObject({
    plan: z.literal("prueba"), plazas: z.literal(1), inicio: fechaCivil, fecha: fechaCivil,
  }),
]);

type Capacidad = {
  consultas: number;
  revisiones: number;
  articulosVigilados: number;
  almacenamientoGB: number;
};

type ResultadoMensual = Exclude<z.infer<typeof solicitud>, { plan: "prueba" }> & {
  centimosMesSinImpuestos: number;
  capacidad: Capacidad;
  renovacion: "explicita";
};

type ResultadoPrueba = {
  plan: "prueba";
  plazas: 1;
  inicio: string;
  finExclusivo: string;
  centimosMesSinImpuestos: null;
  requiereTarjeta: false;
  conversionAutomatica: false;
} & (
  | { estado: "pendiente" | "finalizada"; capacidad: null }
  | { estado: "vigente"; capacidad: Omit<Capacidad, "almacenamientoGB"> & { almacenamientoGB: null } }
);

type ResultadoPlan = ResultadoMensual | ResultadoPrueba;

export function calcularPlan(entrada: unknown): ResultadoPlan | null {
  const datos = solicitud.safeParse(entrada).data;
  if (!datos) return null;

  if (datos.plan === "prueba") {
    const { plan, plazas, inicio, fecha } = datos;
    const finExclusivo = Temporal.PlainDate.from(inicio).add({ days: 14 }).toString();
    if (!fechaCivil.safeParse(finExclusivo).success) return null;

    const prueba = {
      plan, plazas, inicio, finExclusivo, centimosMesSinImpuestos: null,
      requiereTarjeta: false, conversionAutomatica: false,
    } as const;
    // Las fechas ISO de ancho fijo se ordenan cronológicamente como cadenas.
    if (fecha < inicio) return { ...prueba, estado: "pendiente", capacidad: null };
    if (fecha >= finExclusivo) return { ...prueba, estado: "finalizada", capacidad: null };
    return {
      ...prueba,
      estado: "vigente",
      capacidad: { consultas: 20, revisiones: 3, articulosVigilados: 5, almacenamientoGB: null },
    };
  }

  const { plazas } = datos;
  return {
    ...datos,
    centimosMesSinImpuestos: datos.plan === "profesional" ? 3900 : 7900 + 2900 * (plazas - 2),
    capacidad: {
      consultas: 300 * plazas,
      revisiones: 30 * plazas,
      articulosVigilados: 100 * plazas,
      almacenamientoGB: 5 * plazas,
    },
    renovacion: "explicita",
  };
}
