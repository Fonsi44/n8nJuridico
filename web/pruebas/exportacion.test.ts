import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { decodificar } from "../lib/chat/flujo";
import { componer, insertar, nuevoEscrito, reunirCitas } from "../lib/redaccion/escrito";
import { crearWord } from "../lib/redaccion/word";
import { crearPdf } from "../lib/redaccion/pdf";
import { leerWord, leerPdf } from "./exportados";

function escritoEjemplo(largo = false) {
  const resultado = decodificar()(readFileSync("fixtures/chat-respuesta.sse"));
  if (!resultado) throw Error();
  const citas = reunirCitas([
    {
      id: randomUUID(),
      autor: "pruebas@ejemplo.test",
      pregunta: "Consulta guardada privada",
      resultado,
    },
  ]);
  const original = nuevoEscrito();
  original.titulo = "Duración y renta del arrendamiento";
  original.apartados[0][0].texto =
    "El importe es ≤ 900 € y el plazo ≥ 1 año.\nSe compara el inicio con el 1.º de enero.";
  original.apartados[1][0].texto = largo
    ? "Observaciones para contrastar con el contrato y sus anexos. ".repeat(115) + "\n" + "X".repeat(145)
    : "La referencia figura en el artículo citado.";
  original.apartados[2][0].texto = "Texto final. A < B & C > D.";
  const conPrimera = insertar(original, { apartado: 0, tramo: 0, posicion: 500 }, citas[0].id);
  const dos = insertar(conPrimera, { apartado: 1, tramo: 0, posicion: 50000 }, citas[2].id);
  return componer(dos, citas);
}
test("Word contiene párrafos editables y dos referencias nativas con su fecha en footnotes.xml", async () => {
  const escrito = escritoEjemplo();
  const { cuerpo, notas, pie } = await leerWord(await crearWord(escrito));
  expect(cuerpo).toContain("Duración y renta del arrendamiento");
  expect(cuerpo).toContain("El importe es ≤ 900 € y el plazo ≥ 1 año.");
  expect(cuerpo).toContain("A &lt; B &amp; C &gt; D.");
  expect(cuerpo).not.toContain("Consulta guardada privada");
  expect(cuerpo).not.toContain("pruebas@ejemplo.test");
  expect(cuerpo).not.toContain("BOE-A-2026-20823");
  expect(cuerpo.match(/<w:footnoteReference\b/g)).toHaveLength(2);
  for (const n of escrito.notas) {
    expect(cuerpo).toContain("«" + n.literal + "»");
    expect(cuerpo).toContain('<w:footnoteReference w:id="' + n.numero + '"');
    expect(notas).toContain('<w:footnote w:id="' + n.numero + '"');
    expect(notas).toContain(n.referencia);
  }
  expect(pie).toContain("PAGE");
});
test("el PDF conserva signos y acentos y pone cada nota debajo de su cita en la misma página", async () => {
  const escrito = escritoEjemplo(true);
  const paginas = await leerPdf(await crearPdf(escrito));
  expect(paginas.length).toBeGreaterThanOrEqual(3);
  const todo = paginas
    .flat()
    .map((p) => p.texto)
    .join(" ")
    .replace(/\s+/g, " ");
  expect(todo).toContain("Duración y renta del arrendamiento");
  expect(todo).toMatch(/≤\s*900\s*€.*≥\s*1 año/);
  expect(todo).toContain("1.º de enero");
  expect(todo).toContain("Texto final. A < B & C > D.");
  expect(todo).not.toContain("pruebas@ejemplo.test");
  expect(todo.match(/Observaciones/g)).toHaveLength(115);
  for (const [i, p] of paginas.entries()) {
    const texto = p.map((x) => x.texto).join(" ");
    expect(texto).toContain("Página " + (i + 1) + " de " + paginas.length);
    for (const linea of p) {
      expect(linea.x).toBeGreaterThanOrEqual(43);
      expect(linea.derecha).toBeLessThan(552);
      expect(linea.y).toBeGreaterThan(22);
      expect(linea.y).toBeLessThan(812);
    }
  }
  for (const nota of escrito.notas) {
    const fragmento = nota.literal.slice(0, 20);
    const p = paginas.find((p) => p.some((x) => x.texto.includes(fragmento)))!;
    const literal = p.find((x) => x.texto.includes(fragmento))!;
    const pie = p.find((x) => x.texto.includes("BOE-A-2026-20823"))!;
    expect(pie.y).toBeLessThan(literal.y);
    expect(pie.y).toBeLessThan(200);
    expect(p.map((x) => x.texto).join(" ")).toContain("12 de diciembre de 2026");
  }
});
test("el PDF avisa si un signo quedaría en blanco y permite conservarlo en Word", async () => {
  const escrito = escritoEjemplo();
  escrito.titulo = "Informe 表";
  await expect(crearPdf(escrito)).rejects.toThrow(/Word/);
  const salida = await leerWord(await crearWord(escrito));
  expect(salida.cuerpo).toContain(escrito.titulo);
});

test("cuarenta inserciones conservan en su página el número y la referencia de la cita sin solaparse", async () => {
  const original = escritoEjemplo().notas[0];
  let escrito = nuevoEscrito();
  for (let i = 0; i < 40; i++)
    escrito = insertar(escrito, { apartado: 1, tramo: i, posicion: 0 }, original.id);
  const salida = componer(escrito, [original]);
  const paginas = await leerPdf(await crearPdf(salida));
  const referencias: number[] = [];
  for (const pagina of paginas) {
    const citas = pagina.filter((f) => f.texto.includes("arrendamiento será"));
    const notas = pagina.filter((f) => /^\d+\. Ley 29\/1994/.test(f.texto));
    const indices = pagina.filter((f) => /^\d+$/.test(f.texto.trim()));
    expect(notas).toHaveLength(citas.length);
    expect(indices).toHaveLength(notas.length);
    expect(notas.length).toBeGreaterThan(0);
    expect(citas.at(-1)!.y - notas[0].y).toBeGreaterThan(20);
    for (const [i, n] of notas.entries()) {
      const numero = Number.parseInt(n.texto, 10);
      expect(Number(indices[i].texto)).toBe(numero);
      referencias.push(numero);
    }
  }
  expect(referencias).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
});
