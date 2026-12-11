import { test } from "node:test";
import assert from "node:assert/strict";
import { parsearFrontmatter, lintPagina, generarIndice, enlacesDe } from "./saber.mjs";

const pagina = (cuerpo, fm = "titulo: T\nfuentes: [docs/a.md, https://x.es]\nactualizado: 2026-12-11") =>
  `---\n${fm}\n---\n${cuerpo}`;

test("parsea titulo, lista de fuentes y fecha", () => {
  const { datos, cuerpo } = parsearFrontmatter(pagina("hola\n"));
  assert.equal(datos.titulo, "T");
  assert.deepEqual(datos.fuentes, ["docs/a.md", "https://x.es"]);
  assert.equal(datos.actualizado, "2026-12-11");
  assert.equal(cuerpo, "hola\n");
});

test("sin frontmatter devuelve null", () => {
  assert.equal(parsearFrontmatter("# sin cabecera\n"), null);
});

test("enlacesDe extrae los slugs [[...]]", () => {
  assert.deepEqual(enlacesDe("ver [[boe-api]] y [[eurlex]]"), ["boe-api", "eurlex"]);
});

test("enlacesDe ignora los ejemplos dentro de código", () => {
  assert.deepEqual(enlacesDe("usa `[[slug]]` así:\n```\n[[otro]]\n```\n[[real]]"), ["real"]);
});

const base = { slug: "p", existe: () => true, slugs: new Set(["p", "boe-api"]), esError: false };

test("una página correcta no tiene problemas", () => {
  assert.deepEqual(lintPagina({ ...base, texto: pagina("ver [[boe-api]]\n") }), []);
});

test("detecta frontmatter ausente o incompleto", () => {
  assert.deepEqual(lintPagina({ ...base, texto: "nada" }).map((p) => p.codigo), ["FRONTMATTER"]);
  const sinFecha = pagina("x", "titulo: T\nfuentes: [docs/a.md]");
  assert.deepEqual(lintPagina({ ...base, texto: sinFecha }).map((p) => p.codigo), ["FRONTMATTER"]);
});

test("una fuente local inexistente se marca; las URL no se comprueban", () => {
  const problemas = lintPagina({ ...base, existe: (r) => r !== "docs/a.md", texto: pagina("x") });
  assert.deepEqual(problemas, [{ codigo: "FUENTE_NO_EXISTE", detalle: "docs/a.md" }]);
});

test("un enlace a un slug inexistente se marca", () => {
  const problemas = lintPagina({ ...base, texto: pagina("ver [[nada]]") });
  assert.deepEqual(problemas, [{ codigo: "ENLACE_ROTO", detalle: "nada" }]);
});

test("más de 60 líneas es TAMAÑO", () => {
  const problemas = lintPagina({ ...base, texto: pagina("l\n".repeat(70)) });
  assert.deepEqual(problemas.map((p) => p.codigo), ["TAMAÑO"]);
});

test("las fichas de error exigen patron, causa y arreglo", () => {
  const ficha = pagina("x", "titulo: E\npatron: ^boom\ncausa: c\nactualizado: 2026-12-11");
  const problemas = lintPagina({ ...base, esError: true, texto: ficha });
  assert.deepEqual(problemas, [{ codigo: "FRONTMATTER", detalle: "falta arreglo" }]);
});

test("el índice lista páginas y errores por separado, ordenados", () => {
  const md = generarIndice([
    { slug: "zeta", titulo: "Z", esError: false },
    { slug: "alfa", titulo: "A", esError: false },
    { slug: "fallo", titulo: "F", esError: true },
  ]);
  assert.match(md, /- \[\[alfa\]\] — A\n- \[\[zeta\]\] — Z/);
  assert.match(md, /## Errores conocidos\n\n- \[\[fallo\]\] — F/);
});

test("una ruta absoluta es de otro proyecto local: se cita como una URL, sin exigir que exista aquí", () => {
  const texto = pagina("x\n", "titulo: T\nfuentes: [/Users/otro/proyecto/a.py, docs/b.md]\nactualizado: 2026-12-11");
  const problemas = lintPagina({ texto, existe: () => false, slugs: new Set(), esError: false });
  assert.deepEqual(problemas, [{ codigo: "FUENTE_NO_EXISTE", detalle: "docs/b.md" }]);
});
