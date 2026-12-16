import { expect, test } from "vitest";
import { compararIntervinientes, interviniente, type Interviniente } from "../lib/clientes/conflictos";

function parte(nombre: string, datos: Partial<Interviniente> = {}): Interviniente {
  return { papel: "cliente", nombre, documento: null, grupo: null, ...datos };
}

const prado = parte("Prado Sol");
const mixtos = [parte("Luna Mar"), parte("Sol Prado"), parte("Vega Norte")];

test("solo coincide el segundo antecedente", () => {
  expect(compararIntervinientes(prado, mixtos)).toEqual({
    estado: "posible_coincidencia",
    revision_necesaria: true,
    motivos: ["nombre"],
  });
});

const representante = parte("Prado Sol", { papel: "representante" });
const completa = parte("Prado Sol", { papel: "representante", documento: "00A1", grupo: "Río Sur" });
const porGrupo = parte("Delta SA", { grupo: "Sur, Rio SLU" });
const porDocumento = parte("Nube", { documento: "0 0.a-/1" });
const cuatro = ["documento", "nombre", "grupo", "representante"];
const positivos: [Interviniente, Interviniente[], string[]][] = [
  [representante, mixtos, ["nombre", "representante"]],
  [prado, [mixtos[0], parte("Sol Prado", { papel: "representante" }), mixtos[2]], ["nombre"]],
  [completa, [parte("Sol Prado", { documento: "00a1", grupo: "Rio Sur" })], cuatro],
  [completa, [porGrupo, mixtos[1], porDocumento, porGrupo], cuatro],
  [completa, [porDocumento], ["documento", "representante"]],
  [completa, [porGrupo], ["grupo", "representante"]],
  [representante, [parte("Sol Prado", { papel: "contrario" })], ["nombre", "representante"]],
  [parte("Eco", { documento: "01" }), [parte("Eco", { documento: "02" })], ["nombre"]],
  [parte("Ángela Prado"), [parte("Prado Angela")], ["nombre"]],
  // Un único término normalizado también basta si aparece entero en el otro nombre.
  [parte("Sol"), [prado], ["nombre"]],
  [prado, [parte("Sol")], ["nombre"]],
  [prado, [parte("Sol Sol")], ["nombre"]],
  [parte("Sól SOL SL"), [prado], ["nombre"]],
  [parte("Ana Sol"), [parte("Ana Sol Mar")], ["nombre"]],
  [parte("Ana Sol Mar"), [parte("Sol Ana")], ["nombre"]],
  [parte("Ａna---Sol_Sol 27"), [parte("27 ANA SOL")], ["nombre"]],
  [parte("Sol SL sa SlU"), [parte("Sol")], ["nombre"]],
  [parte("Norte", { documento: "00A1" }), [porDocumento], ["documento"]],
  [parte("Beta SL", { grupo: "RÍO Sur Sur SA" }), [porGrupo], ["grupo"]],
  [parte("Sol", { papel: "otro" }), [parte("Sol")], ["nombre"]],
];
const negativos: [Interviniente, Interviniente[]][] = [
  [prado, []],
  [prado, [parte("Sol Mar")]],
  [parte("Sol"), [parte("Prado Solana")]],
  [parte("Prado Solana"), [parte("Sol")]],
  [parte("Ana Sol Mar"), [parte("Ana Sol Luz")]],
  [parte("Solana"), [parte("Sol")]],
  [parte("Grupo Norte", { papel: "otro" }), [parte("Sur", { grupo: "Grupo Norte" })]],
  [parte("Norte", { grupo: "Rio Sur" }), [parte("Otro", { grupo: "Rio Sur Mar" })]],
  [parte("Norte", { grupo: "Rio Sur Mar" }), [porGrupo]],
  [parte("Norte", { grupo: "Rio Este" }), [porGrupo]],
  [parte("Sol 1"), [parte("Sol 2")]],
  [representante, [porDocumento, porGrupo]],
  [completa, [parte("Luna")]],
  ...["SL", "SA", "SLU"].flatMap((forma): [Interviniente, Interviniente[]][] => [
    [parte("Sol" + forma), [parte("Sol")]],
    [parte("Sol " + forma), [parte("Luna " + forma)]],
  ]),
  ...["0A1", "00_A1", "00+A1", "00:A1"].map((documento): [Interviniente, Interviniente[]] =>
    [parte("Sol", { documento }), [porDocumento]]),
];

test("positivos sintéticos con todos los motivos únicos y ordenados", () => {
  expect(positivos.length).toBeGreaterThan(0);
  for (const [consulta, antecedentes, motivos] of positivos) {
    for (const lista of [antecedentes, [...antecedentes].reverse()]) {
      expect(compararIntervinientes(consulta, lista)).toEqual({
        estado: "posible_coincidencia", revision_necesaria: true, motivos,
      });
    }
  }
});

test("negativos sintéticos con revisión obligatoria", () => {
  expect(negativos.length).toBeGreaterThan(0);
  for (const [consulta, antecedentes] of negativos) {
    expect(compararIntervinientes(consulta, antecedentes)).toEqual({
      estado: "revision_necesaria", revision_necesaria: true, motivos: [],
    });
  }
});

test("conserva los cinco papeles y el representante expreso", () => {
  for (const papel of ["cliente", "contrario", "procurador", "perito", "otro", "representante"] as const) {
    const entrada = parte("Sol", { papel });
    expect(interviniente.parse(entrada)).toEqual(entrada);
    expect(compararIntervinientes(entrada, [entrada]).motivos).toEqual(
      papel === "representante" ? ["nombre", "representante"] : ["nombre"],
    );
  }
});

test("valida los cuatro campos, sin claves adicionales", () => {
  for (const clave of Object.keys(prado)) {
    expect(interviniente.safeParse({ ...prado, [clave]: undefined }).success).toBe(false);
  }
  for (const extra of [{ id: 1 }, { papel: "socio" }, { nombre: null }]) {
    expect(interviniente.safeParse({ ...prado, ...extra }).success).toBe(false);
  }
  for (const campo of ["nombre", "documento", "grupo"]) {
    const limite = "X".repeat(120);
    expect(interviniente.parse({ ...prado, [campo]: " " + limite + " " })).toEqual({ ...prado, [campo]: limite });
    for (const valor of ["", "  ", "A\nB", "A\u200bB", "A\u2028B", "A\u2029B", limite + "X",
      campo === "documento" ? " -/ . " : " SL SA SlU \u0301..."]) {
      expect(interviniente.safeParse({ ...prado, [campo]: valor }).success).toBe(false);
    }
  }
});

test("valida incluso sin antecedentes y tras una coincidencia completa", () => {
  expect(() => compararIntervinientes(parte("SL"), [])).toThrow();
  expect(() => compararIntervinientes(completa, [completa, parte("...")])).toThrow();
});

test("respeta entradas congeladas y devuelve solo el aviso", () => {
  const entrada = Object.freeze(completa);
  const aviso = compararIntervinientes(entrada, Object.freeze([Object.freeze(porGrupo), entrada]));
  expect(aviso).toStrictEqual({ estado: "posible_coincidencia", revision_necesaria: true, motivos: cuatro });
});
