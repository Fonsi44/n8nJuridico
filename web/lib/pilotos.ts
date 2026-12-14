// NUEVO-PORQUE: el ejemplo público revela la corrección y las horas del despacho requieren datos reales.
import { z } from "zod";

type Herramienta = "habitual" | "cotejo";
type Tarea = "A" | "B";
type Turno = { turno: 1 | 2; herramienta: Herramienta; tarea: Tarea };

export type HojaPiloto = Turno & {
  aviso: string;
  fuente: [string, string];
  afirmaciones: [string, string];
  instruccion: string;
};

const criterios = {
  plazasIniciales: 10,
  semanasPiloto: 4,
  exportacionesSinAyudaMinimas: 8,
  limiteExclusivoMs: 300000,
  medianaAhorroMinimaPct: 30,
  aumentoMaximoOmisiones: 0,
  aumentoMaximoFalsosPositivos: 0,
  repeticionesSinAyudaMinimas: 5,
  pagosTrasHabilitacionMinimos: 3,
} as const;

type Fila = {
  plaza: number;
  ejemplo: null;
  inicio: null;
  citaAbierta: null;
  revisionExportada: null;
  vuelta: null;
  otraRevisionSinAyuda: null;
};

export type ProtocoloPilotos = {
  version: 1;
  estado: "ensayo_sintetico";
  plazas: { plaza: number; turnos: [Turno, Turno] }[];
  instrucciones: readonly string[];
  criterios: typeof criterios;
  semanas: { semana: number; filas: Fila[] }[];
};

function turnos(plaza: number): [Turno, Turno] {
  const habitualPrimero = plaza % 2 === 1;
  const aPrimero = (plaza - 1) % 4 < 2;
  return [
    { turno: 1, herramienta: habitualPrimero ? "habitual" : "cotejo", tarea: aPrimero ? "A" : "B" },
    { turno: 2, herramienta: habitualPrimero ? "cotejo" : "habitual", tarea: aPrimero ? "B" : "A" },
  ];
}

export function protocoloPilotos(): ProtocoloPilotos {
  const plazas = Array.from({ length: criterios.plazasIniciales }, (_, i) => ({
    plaza: i + 1,
    turnos: turnos(i + 1),
  }));
  return {
    version: 1,
    estado: "ensayo_sintetico",
    plazas,
    instrucciones: [
      "Antes del piloto, realiza los dos ejercicios cronometrados en el orden previsto. Cada herramienta empieza cinco veces y se usa cinco veces por tarea. Por el ciclo de cuatro plazas, A empieza seis veces y B cuatro.",
      "Muestra una sola hoja al empezar cada turno. Oculta las correcciones hasta terminar ambos turnos.",
      "Inicia el cronómetro al presentar la hoja y detenlo al entregar la revisión o abandonar. Registra los milisegundos por separado para cada turno.",
      "Aplica el mismo criterio para ambas herramientas. Hay omisión si no se señala una discrepancia real y falso positivo si se objeta una afirmación respaldada. Un segundo profesional debe poder reconstruir la revisión desde el apartado y el fragmento.",
      "Distingue resultado, ayuda, abandono y falta de observación. Registra el abandono sin reemplazar la plaza. No implica ni éxito ni tiempo cero.",
      "En la primera sesión del piloto, al menos 8 de 10 deben abrir y exportar una cita sin ayuda en menos de cinco minutos. Los 300.000 ms quedan fuera.",
      "Calcula el ahorro por plaza del ejercicio previo como 100 × (msHabitual − msCotejo) / msHabitual. Sin diez parejas completas con tiempos positivos y comparables, deja la señal pendiente.",
      "Conserva los ahorros negativos y ordena los diez porcentajes de menor a mayor. La mediana es la media del quinto y el sexto. Se exige al menos un 30 %, sin aumentar omisiones ni falsos positivos frente a la herramienta habitual y sin compensar unos con otros.",
      "Cada semana distingue por plaza ejemplo, inicio, cita abierta, revisión exportada y vuelta. Anota por separado otra revisión terminada sin ayuda. Nulo significa sin observar y cero exige observación.",
      "En la semana cuatro una vuelta no basta porque no acredita la finalización. Al menos 5 de los 10 iniciales deben terminar otra revisión sin asistencia. Cuenta una vez por plaza.",
      "La investigación dura cuatro semanas. La prueba comercial de catorce días no sirve para activar, cerrar o valorar el piloto.",
      "Solo tras la habilitación técnica y legal se podrá comprobar si al menos 3 de 10 pagan la tarifa propuesta. Entonces habrá que revisar la renovación al segundo mes y el coste de adquisición con horas comerciales incluidas.",
      "Diez pilotos no representan el mercado español. El propietario debe validar el material y su equivalencia, la captación, el protocolo de participación, la privacidad y las condiciones de apertura.",
    ],
    criterios: { ...criterios },
    semanas: Array.from({ length: criterios.semanasPiloto }, (_, i) => ({
      semana: i + 1,
      filas: plazas.map(({ plaza }) => ({
        plaza, ejemplo: null, inicio: null, citaAbierta: null,
        revisionExportada: null, vuelta: null, otraRevisionSinAyuda: null,
      })),
    })),
  };
}

const seleccion = z.strictObject({
  plaza: z.int().min(1).max(criterios.plazasIniciales),
  turno: z.union([z.literal(1), z.literal(2)]),
});

function ordinal(entrada: object, clave: string) {
  const campo = Object.getOwnPropertyDescriptor(entrada, clave);
  if (!campo?.enumerable || !Object.hasOwn(campo, "value")) return null;
  return typeof campo.value === "number" ? campo.value : null;
}

function validar(entrada: unknown) {
  if (typeof entrada !== "object" || entrada === null || Array.isArray(entrada)) return null;
  const prototipo = Object.getPrototypeOf(entrada);
  if (prototipo !== Object.prototype && prototipo !== null) return null;
  if (Reflect.ownKeys(entrada).length !== 2) return null;
  const resultado = seleccion.safeParse({
    plaza: ordinal(entrada, "plaza"),
    turno: ordinal(entrada, "turno"),
  });
  return resultado.success ? resultado.data : null;
}

const banco = {
  A: {
    fuente: ["1. La reserva ordinaria dura seis días.", "2. La ampliación exige una petición escrita."],
    afirmaciones: ["La reserva ordinaria dura ocho días [1].", "La ampliación exige una petición escrita [2]."],
  },
  B: {
    fuente: ["1. La consulta ordinaria dura siete días.", "2. La prórroga exige una solicitud escrita."],
    afirmaciones: ["La prórroga exige una solicitud escrita [2].", "La consulta ordinaria dura nueve días [1]."],
  },
} as const;

export function hojaPiloto(entrada: unknown): HojaPiloto | null {
  let datos;
  try {
    datos = validar(entrada);
  } catch {
    return null;
  }
  if (!datos) return null;
  const turno = turnos(datos.plaza)[datos.turno - 1];
  const ejercicio = banco[turno.tarea];
  return {
    aviso: "Ejercicio ficticio de cotejo. Sin valor jurídico",
    ...turno,
    fuente: [...ejercicio.fuente],
    afirmaciones: [...ejercicio.afirmaciones],
    instruccion: "Contrasta cada afirmación con el apartado indicado, señala las discrepancias, abre la cita correspondiente y prepara una revisión con el fragmento exacto y el número de apartado.",
  };
}
