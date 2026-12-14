import { expect, test, vi } from "vitest";
import * as api from "../lib/pilotos";
import { hojaPiloto, protocoloPilotos } from "../lib/pilotos";

const orden = [
  ["hA", "cB"], ["cA", "hB"], ["hB", "cA"], ["cB", "hA"],
  ["hA", "cB"], ["cA", "hB"], ["hB", "cA"], ["cB", "hA"],
  ["hA", "cB"], ["cA", "hB"],
];
const banco = {
  A: {
    fuente: ["1. La reserva ordinaria dura seis días.", "2. La ampliación exige una petición escrita."],
    afirmaciones: ["La reserva ordinaria dura ocho días [1].", "La ampliación exige una petición escrita [2]."],
  },
  B: {
    fuente: ["1. La consulta ordinaria dura siete días.", "2. La prórroga exige una solicitud escrita."],
    afirmaciones: ["La prórroga exige una solicitud escrita [2].", "La consulta ordinaria dura nueve días [1]."],
  },
};

function comprobarDatos(valor: unknown, modelo: unknown) {
  expect(valor).toStrictEqual(modelo);
  if (!modelo || typeof modelo !== "object") return;
  expect(Object.getPrototypeOf(valor)).toBe(Object.getPrototypeOf(modelo));
  const claves = Reflect.ownKeys(modelo);
  expect(Reflect.ownKeys(valor as object)).toHaveLength(claves.length);
  for (const clave of claves) {
    const descriptor = Object.getOwnPropertyDescriptor(valor, clave);
    expect(descriptor).toHaveProperty("value");
    expect(descriptor?.enumerable).toBe(Object.prototype.propertyIsEnumerable.call(modelo, clave));
    comprobarDatos(descriptor?.value, Reflect.get(modelo, clave));
  }
}

test("veinte turnos ciegos con el reparto prerregistrado", () => {
  expect(Object.keys(api).sort()).toEqual(["hojaPiloto", "protocoloPilotos"]);
  const { plazas } = protocoloPilotos();
  expect(plazas).toHaveLength(10);
  orden.forEach((par, i) => {
    const plaza = i + 1;
    const turnos = par.map((codigo, j) => {
      const tarea = codigo[1] === "A" ? "A" : "B";
      const herramienta = codigo[0] === "h" ? "habitual" : "cotejo";
      const turno = j + 1;
      comprobarDatos(hojaPiloto({ plaza, turno }), {
        aviso: "Ejercicio ficticio de cotejo. Sin valor jurídico",
        turno, herramienta, tarea, ...banco[tarea],
        instruccion: "Contrasta cada afirmación con el apartado indicado, señala las discrepancias, abre la cita correspondiente y prepara una revisión con el fragmento exacto y el número de apartado.",
      });
      return { turno, herramienta, tarea };
    });
    expect(plazas[i]).toStrictEqual({ plaza, turnos });
    expect(plazas[i].turnos.map(t => t.tarea).sort()).toEqual(["A", "B"]);
    expect(plazas[i].turnos.map(t => t.herramienta).sort()).toEqual(["cotejo", "habitual"]);
  });
  for (const h of ["habitual", "cotejo"]) {
    expect(plazas.filter(p => p.turnos[0].herramienta === h)).toHaveLength(5);
    for (const tarea of ["A", "B"]) {
      expect(plazas.flatMap(p => p.turnos).filter(t => t.herramienta === h && t.tarea === tarea)).toHaveLength(5);
    }
  }
  expect(plazas.filter(p => p.turnos[0].tarea === "A")).toHaveLength(6);
  expect(plazas.filter(p => p.turnos[0].tarea === "B")).toHaveLength(4);
});

test("el mismo cotejo literal localiza la diferencia numérica en posiciones distintas", () => {
  for (const turno of [1, 2]) {
    const hoja = hojaPiloto({ plaza: 1, turno })!;
    const respaldo = hoja.afirmaciones.map(frase => {
      const [, texto, apartado] = /^(.+) \[([12])\]\.$/.exec(frase)!;
      const fuente = hoja.fuente[Number(apartado) - 1];
      expect(fuente.startsWith(apartado + ". ")).toBe(true);
      const propuesta = apartado + ". " + texto + ".";
      expect(propuesta.replace("ocho", "seis").replace("nueve", "siete")).toBe(fuente);
      return propuesta === fuente;
    });
    expect(respaldo).toEqual(turno === 1 ? [false, true] : [true, false]);
  }
});

test("cuatro semanas sin observaciones ni señales calculadas", () => {
  const p = protocoloPilotos();
  comprobarDatos(p, {
    version: 1, estado: "ensayo_sintetico", plazas: p.plazas, instrucciones: p.instrucciones,
    criterios: {
      plazasIniciales: 10, semanasPiloto: 4, exportacionesSinAyudaMinimas: 8,
      limiteExclusivoMs: 300000, medianaAhorroMinimaPct: 30, aumentoMaximoOmisiones: 0,
      aumentoMaximoFalsosPositivos: 0, repeticionesSinAyudaMinimas: 5, pagosTrasHabilitacionMinimos: 3,
    },
    semanas: Array.from({ length: 4 }, (_, i) => ({
      semana: i + 1,
      filas: orden.map((_, j) => ({
        plaza: j + 1, ejemplo: null, inicio: null, citaAbierta: null,
        revisionExportada: null, vuelta: null, otraRevisionSinAyuda: null,
      })),
    })),
  });
  const guion = p.instrucciones.join(" ");
  for (const paso of [
    "Antes del piloto", "A empieza seis veces y B cuatro", "una sola hoja al empezar cada turno",
    "Oculta las correcciones hasta terminar ambos", "Inicia el cronómetro al presentar la hoja",
    "detenlo al entregar la revisión o abandonar", "milisegundos por separado",
    "mismo criterio para ambas herramientas", "omisión si no se señala una discrepancia real",
    "falso positivo si se objeta una afirmación respaldada", "segundo profesional",
    "reconstruir la revisión desde el apartado y el fragmento", "resultado, ayuda, abandono y falta de observación",
    "ni éxito ni tiempo cero", "sin reemplazar la plaza", "primera sesión", "8 de 10",
    "abrir y exportar una cita sin ayuda", "menos de cinco minutos", "300.000 ms quedan fuera",
    "diez parejas completas con tiempos positivos", "pendiente", "100 × (msHabitual − msCotejo) / msHabitual",
    "Conserva los ahorros negativos", "ordena los diez", "media del quinto y el sexto", "al menos un 30 %",
    "sin aumentar omisiones ni falsos positivos", "sin compensar", "ejemplo, inicio, cita abierta, revisión exportada y vuelta",
    "Nulo significa sin observar", "cero exige observación", "semana cuatro", "una vuelta no basta",
    "5 de los 10 iniciales", "otra revisión sin asistencia", "una vez por plaza",
    "cuatro semanas", "catorce días", "activar, cerrar o valorar", "habilitación técnica y legal",
    "3 de 10", "renovación al segundo mes", "coste de adquisición con horas comerciales",
    "no representan el mercado español",
  ]) expect(guion).toContain(paso);
});

test("contraejemplos sintéticos del límite inclusivo y el ahorro agrupado", () => {
  const { limiteExclusivoMs, medianaAhorroMinimaPct } = protocoloPilotos().criterios;
  expect([299999, 300000].map(ms => ms < limiteExclusivoMs)).toEqual([true, false]);
  const pares = orden.map((_, i) => i < 8 ? [10000, 6000] : [1000000, 1200000]);
  const ahorros = pares.map(([h, c]) => 100 * (h - c) / h).sort((a, b) => a - b);
  const total = (i: number) => pares.reduce((suma, par) => suma + par[i], 0);
  expect(ahorros[0]).toBe(-20);
  expect((ahorros[4] + ahorros[5]) / 2).toBe(40);
  expect(ahorros[4]).toBeGreaterThan(medianaAhorroMinimaPct);
  expect(100 * (total(0) - total(1)) / total(0)).toBeCloseTo(-17.69);
});

test("solo ordinales propios, enumerables y de datos, sin ecos ni lecturas", () => {
  const par = { plaza: 1, turno: 1 };
  let lecturas = 0;
  const fallo = () => { throw Error("señuelo"); };
  const invalidas: unknown[] = [
    null, undefined, true, 1, "1", [], [1, 1], {}, { plaza: 1 }, { turno: 1 },
    { ...par, plaza: 11 }, { ...par, turno: 3 }, { ...par, [Symbol()]: 0 },
    Object.create(par), Object.assign(Object.create({ extra: 1 }), par),
    new class { plaza = 1; turno = 1; }(),
    new Proxy(par, { ownKeys: fallo }), new Proxy(par, { getPrototypeOf: fallo }),
    new Proxy(par, { getOwnPropertyDescriptor: fallo }),
  ];
  for (const clave of ["plaza", "turno"]) {
    for (const v of [0, -1, 1.5, NaN, Infinity, -Infinity, "1", true, false, null, undefined, [1], {}, 1n, Symbol(), { valueOf: fallo }]) {
      invalidas.push({ ...par, [clave]: v });
    }
    invalidas.push(Object.defineProperty({ ...par }, clave, { enumerable: false }),
      Object.defineProperty({ ...par }, clave, { get() { lecturas++; return 1; } }));
  }
  for (const clave of ["texto", "solución", "duración", "nombre", "correo", "__proto__"]) {
    invalidas.push({ ...par, [clave]: "señuelo" }, Object.defineProperty({ ...par }, clave, { value: "señuelo" }));
  }
  const registros = (["log", "info", "warn", "error", "debug"] as const).map(k => vi.spyOn(console, k).mockImplementation(() => {}));
  try {
    for (const entrada of invalidas) expect(hojaPiloto(entrada)).toBeNull();
    expect(lecturas).toBe(0);
    for (const espia of registros) expect(espia).not.toHaveBeenCalled();
  } finally {
    for (const espia of registros) espia.mockRestore();
  }
  expect(hojaPiloto(Object.assign(Object.create(null), par))).toStrictEqual(hojaPiloto(par));
});

test("ninguna llamada comparte objetos mutables", () => {
  const vistos = new Set<object>();
  function visitar(valor: unknown) {
    if (typeof valor !== "object" || !valor) return;
    expect(vistos.has(valor)).toBe(false);
    vistos.add(valor);
    Object.values(valor).forEach(visitar);
  }
  const p = protocoloPilotos();
  visitar(p);
  visitar(protocoloPilotos());
  const par = { plaza: 1, turno: 1 };
  const hoja = hojaPiloto(par)!;
  visitar(hoja);
  const copia = structuredClone(hoja);
  Reflect.set(hoja.fuente, 0, "");
  Reflect.set(hoja.afirmaciones, 1, "");
  for (const { plaza, turnos } of p.plazas) {
    for (const { turno, tarea } of turnos) {
      const otra = hojaPiloto({ plaza, turno });
      visitar(otra);
      expect(otra).toMatchObject(banco[tarea]);
    }
  }
  expect(hojaPiloto(par)).toStrictEqual(copia);
});
