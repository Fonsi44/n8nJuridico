import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { decodificar } from "../lib/chat/flujo";
import {
  reunirCitas,
  componer,
  insertar,
  retirar,
  nuevoEscrito,
  escrito,
  peticionBorrador,
} from "../lib/redaccion/escrito";

function guardado(nombre: string) {
  const resultado = decodificar()(readFileSync("fixtures/" + nombre + ".sse"));
  if (!resultado) throw Error("Falta la grabación");
  return { id: randomUUID(), autor: "pruebas@ejemplo.test", pregunta: "Consulta guardada", resultado };
}
const respuesta = guardado("chat-respuesta");
const abstencion = guardado("chat-abstencion");
const auditoria = guardado("chat-abstencion-auditoria");
const fuentes = reunirCitas([respuesta, abstencion, auditoria]);

test("solo ofrecen citas los literales de las frases válidas que figuran en el texto guardado", () => {
  expect(reunirCitas([abstencion, auditoria])).toEqual([]);
  expect(fuentes).toHaveLength(4);
  expect(fuentes[0].literal).toBe(
    "La duración del arrendamiento será libremente pactada por las partes",
  );
  expect(fuentes[0].referencia).toContain("Artículo 9");
  expect(fuentes[0].referencia).toContain("BOE-A-2026-20823");
  expect(fuentes[0].referencia).toContain("8 de octubre de 2026");
  expect(fuentes[0].referencia).toContain("12 de diciembre de 2026");
  expect(fuentes[0].referencia).toContain("Agencia Estatal Boletín Oficial del Estado");
  expect(fuentes[0].referencia).toContain("https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003");
  expect(new Set(fuentes.map((c) => c.id)).size).toBe(4);
});
test("la cita se inserta en el cursor, vuelve a su posición al quitarla y las notas se renumeran", () => {
  const inicial = nuevoEscrito();
  inicial.apartados[1][0].texto = "Antes. Después.";
  const uno = insertar(inicial, { apartado: 1, tramo: 0, posicion: 6 }, fuentes[0].id);
  expect(inicial.apartados[1]).toHaveLength(1);
  expect(uno.apartados[1]).toEqual([{ texto: "Antes.", cita: fuentes[0].id }, { texto: " Después." }]);
  const dos = insertar(uno, { apartado: 0, tramo: 0, posicion: 0 }, fuentes[2].id);
  const salida = componer(dos, fuentes);
  expect(salida.notas.map((c) => c.literal)).toEqual([fuentes[2].literal, fuentes[0].literal]);
  expect(salida.apartados[1].tramos[0].cita).toMatchObject({
    numero: 2,
    referencia: fuentes[0].referencia,
  });
  expect(retirar(dos, 0, 0)).toEqual(uno);
  expect(retirar(uno, 1, 0)).toEqual(inicial);
});
test("los campos no pueden sustituir el literal, la identidad de cuenta o el ámbito del expediente", () => {
  const datos = insertar(nuevoEscrito(), { apartado: 2, tramo: 0, posicion: 0 }, fuentes[0].id);
  expect(escrito.parse(datos)).toEqual(datos);
  expect(() => componer(datos, reunirCitas([guardado("chat-respuesta")]))).toThrow(/cita/);
  const trucado = structuredClone(datos);
  Object.assign(trucado.apartados[2][0], { literal: "Otro texto" });
  expect(escrito.safeParse(trucado).success).toBe(false);
  expect(
    peticionBorrador.safeParse({ escrito: datos, version: null, cuenta: randomUUID() }).success,
  ).toBe(false);
  expect(escrito.safeParse({ ...datos, titulo: "a\0b" }).success).toBe(false);
  expect(escrito.safeParse({ ...datos, titulo: "a\nb" }).success).toBe(false);
  expect(escrito.safeParse({ ...datos, apartados: [[{ texto: "a" }], [], []] }).success).toBe(false);
  expect(
    escrito.safeParse({
      ...datos,
      apartados: [[{ texto: "a" }], [{ texto: "b" }], [{ texto: "c", cita: fuentes[0].id }]],
    }).success,
  ).toBe(false);
});
