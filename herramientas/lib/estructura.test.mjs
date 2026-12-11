import { test } from "node:test";
import assert from "node:assert/strict";
import { entradasPermitidas, entradasDesconocidas, primerNivel } from "./estructura.mjs";

const README = `# Mapa\n\n## Estructura del repositorio\n\n| Entrada | Qué va |\n|---|---|\n| \`src/\` | código |\n| \`package.json\` | manifiesto |\n| \`.github/\` | CI |\n\n## Otra sección\n\n| \`fuera/\` | no cuenta |\n`;

test("la lista permitida sale de la tabla de su sección y de nada más", () => {
  assert.deepEqual([...entradasPermitidas(README)].sort(), [".github/", "package.json", "src/"]);
});

test("sin la sección, la lista está vacía (y todo será desconocido)", () => {
  assert.equal(entradasPermitidas("# Mapa\n").size, 0);
});

test("primer nivel: carpetas con barra final, archivos tal cual, sin repetir", () => {
  assert.deepEqual(primerNivel(["src/a.ts", "src/b/c.ts", "package.json", ".github/w.yml"]), [".github/", "package.json", "src/"]);
});

test("D26: una entrada de primer nivel que no está en la tabla es desconocida", () => {
  const permitidas = entradasPermitidas(README);
  assert.deepEqual(entradasDesconocidas(["src/x.ts", "package.json"], permitidas), []);
  assert.deepEqual(entradasDesconocidas(["src/x.ts", "utils/y.ts", "notas.md"], permitidas), ["notas.md", "utils/"]);
});
