import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { csvMinuta, importeCentimos, minuta, tarifaCentimos } from "../lib/despacho/minuta";

const max = Number.MAX_SAFE_INTEGER;
const linea = {
  id: randomUUID(),
  fecha: "2024-02-29",
  concepto: "Revisión",
  segundos: 1,
  tarifaCentimosHora: 1800,
};

test.each([
  [3600, 12345, 12345],
  [1800, 12345, 6173],
  [1, 1800, 1],
  [1, 1799, 0],
  [1, 0, 0],
  [3600, max, max],
  [max, 3600, max],
  [max, 1, 2501999792984],
])("%i segundos a %i céntimos dan %i", (segundos, tarifa, importe) => {
  expect(importeCentimos(segundos, tarifa)).toBe(importe);
});
test("suma tras redondear cada línea y nunca entrega un importe inseguro", () => {
  const dos = [linea, { ...linea, id: randomUUID() }];
  expect(minuta(dos)).toEqual({
    lineas: dos.map((l) => ({ ...l, importeCentimos: 1 })),
    totalCentimos: 2,
  });
  const limite = { ...linea, segundos: max, tarifaCentimosHora: 3600 };
  expect(minuta([limite]).totalCentimos).toBe(max);
  expect(() => minuta([limite, linea])).toThrow();
  expect(() => importeCentimos(max, 3601)).toThrow();
  expect(() => minuta([{ ...limite, tarifaCentimosHora: 3601 }])).toThrow();
  expect(minuta([])).toEqual({ lineas: [], totalCentimos: 0 });
});
test("segundos y céntimos son enteros seguros con sus respectivos mínimos", () => {
  for (const n of [-1, 0, 1.4, max + 1, NaN, Infinity]) {
    expect(() => importeCentimos(n, 1)).toThrow();
    expect(() => minuta([{ ...linea, segundos: n }])).toThrow();
    if (n !== 0) {
      expect(() => importeCentimos(1, n)).toThrow();
      expect(() => minuta([{ ...linea, tarifaCentimosHora: n }])).toThrow();
    }
  }
});
test("línea estricta con fecha civil y concepto de hasta 120 sin controles internos", () => {
  for (const cambio of [
    { id: "x" },
    { fecha: "2023-02-29" },
    { fecha: "0000-01-01" },
    { fecha: "2026-03-02Z" },
    { extra: true },
    ...[
      "",
      " ",
      "\t",
      "\r",
      "a".repeat(121),
      "a\tb",
      "a\rb",
      "a\n",
      "a\0",
      "\u200ba",
      "\x7f",
      "a\u0085",
      "a\ud800",
      "\udc00b",
      "\t\rtexto",
    ].map((concepto) => ({ concepto })),
  ])
    expect(() => minuta([{ ...linea, ...cambio }])).toThrow();
  const concepto = "a".repeat(120);
  expect(minuta([{ ...linea, concepto }]).lineas[0].concepto).toBe(concepto);
  expect(csvMinuta(minuta([{ ...linea, concepto: "📄 Informe" }]))).toContain('"📄 Informe"');
});
test("tarifa decimal en texto, sin redondeo ni flotantes", () => {
  expect(["0", "00000", "0,01", "12", "12,3", "12,34", "9999999,99"].map(tarifaCentimos)).toEqual([
    0, 0, 1, 1200, 1230, 1234, 999999999,
  ]);
  for (const v of [
    "",
    "12.34",
    "12,345",
    "10000000",
    "12,",
    ",1",
    "-1",
    "+1",
    "1e2",
    " 12",
    "12 ",
    "12\n",
    "1,2,3",
  ])
    expect(() => tarifaCentimos(v)).toThrow();
});
test("CSV con CRLF, protección literal, tildes, comillas y únicamente datos revisados", () => {
  const textos = ['Estudio, "acción"', "=1+1", "+2", "-3", "@x", "\ttab", "\rretorno", "A+B"];
  const valorada = minuta(textos.map((concepto) => ({ ...linea, id: randomUUID(), concepto })));
  const celdas = [
    '"Estudio, ""acción"""',
    '"\'=1+1"',
    '"\'+2"',
    '"\'-3"',
    '"\'@x"',
    '"\'\ttab"',
    '"\'\rretorno"',
    '"A+B"',
  ];
  expect(csvMinuta(valorada)).toBe(
    "fecha,concepto,segundos,tarifa_centimos_hora,importe_centimos\r\n" +
      celdas.map((celda) => "2024-02-29," + celda + ",1,1800,1\r\n").join(""),
  );
});
