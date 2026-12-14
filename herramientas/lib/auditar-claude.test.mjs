import { test } from "node:test";
import assert from "node:assert/strict";
import { commitsAuditables, leerVeredicto, instruccionRevisor, instruccionTanda } from "./auditar-claude.mjs";

const SEP = "\x1f";
const linea = (sha, asunto, cuerpo = "") => [sha, asunto, cuerpo].join(SEP);

test("solo se auditan los commits de código (feat, fix, refactor, perf) con el trailer de Codex", () => {
  const log = [
    linea("a1", "feat(cuenta): P1-INVITACION-UIB, mostrar", "Autor-codigo: codex"),
    linea("b2", "docs(recibos): aprobar G-BARRIDO", "Autor-codigo: codex"),
    linea("c3", "fix(pruebas): G-BARRIDO, serializar", "Autor-codigo: codex"),
    linea("d4", "feat(herramientas): reloj despierto", ""),
  ].join("\x1e");
  assert.deepEqual(commitsAuditables(log).map((c) => c.sha), ["a1", "c3"]);
  assert.equal(commitsAuditables(log)[0].tarjeta, "P1-INVITACION-UIB");
  assert.equal(commitsAuditables("").length, 0);
});

test("el veredicto exige la línea final exacta; sin ella, falla cerrado", () => {
  assert.deepEqual(leerVeredicto("…\nVEREDICTO: P1=0 P2=2 P3=1\n"), { p1: 0, p2: 2, p3: 1, valido: true });
  assert.deepEqual(leerVeredicto("VEREDICTO: P1=1 P2=0 P3=0"), { p1: 1, p2: 0, p3: 0, valido: true });
  assert.equal(leerVeredicto("todo bien").valido, false);
  // un veredicto citado a mitad del texto no vale: debe ser la última línea no vacía
  assert.equal(leerVeredicto("VEREDICTO: P1=0 P2=0 P3=0\nPero hay un P1 grave.").valido, false);
});

test("la instrucción del revisor da el código y el encargo, no la revisión de Codex", () => {
  const t = instruccionRevisor({ repo: "/r", sha: "a1", tarjeta: "X-1", recibo: "docs/encargos/RECIBOS/20261214_X-1" });
  assert.match(t, /git -C \/r show a1/);
  assert.match(t, /ENCARGO\.md/);
  assert.match(t, /No leas REVISION\.md/);
  assert.match(t, /VEREDICTO: P1=<n> P2=<n> P3=<n>/);
  const tanda = instruccionTanda({ repo: "/r", desde: "a0", hasta: "z9" });
  assert.match(tanda, /a0\.\.z9/);
  assert.match(tanda, /VEREDICTO: P1=<n> P2=<n> P3=<n>/);
});

test("un informe nuevo nunca sobrescribe otro: añade -2, -3… antes de .md", async () => {
  const { nombreLibre } = await import("./auditar-claude.mjs");
  const ocupados = new Set(["a-sonnet.md", "a-sonnet-2.md"]);
  assert.equal(nombreLibre("b-sonnet.md", (n) => ocupados.has(n)), "b-sonnet.md");
  assert.equal(nombreLibre("a-sonnet.md", (n) => ocupados.has(n)), "a-sonnet-3.md");
});

test("un --commit explícito que no es código de Codex es una petición no admisible, no una auditoría superada (A16-05)", async () => {
  const { elegirCommits } = await import("./auditar-claude.mjs");
  const codigo = "a1\x1ffeat(x): T1-ALGO, algo\x1fAutor-codigo: codex\x1e";
  const pruebas = "b2\x1ftest(x): solo tests\x1fAutor-codigo: codex\x1e";
  assert.equal(elegirCommits(codigo, true).length, 1);
  assert.deepEqual(elegirCommits(pruebas, false), []); // el lote automático sin nada que auditar sigue siendo válido
  assert.throws(() => elegirCommits(pruebas, true), /no es una integración de código de Codex/);
});

test("el directorio aislado del revisor nunca queda dentro del repo (A16-06)", async () => {
  const { directorioFueraDe } = await import("./auditar-claude.mjs");
  assert.equal(directorioFueraDe("/repo", ["/repo/tmp_codex", "/home/u/.cache"]), "/home/u/.cache");
  assert.equal(directorioFueraDe("/repo", ["/tmp"]), "/tmp");
  assert.equal(directorioFueraDe("/repo", ["/repo-otro"]), "/repo-otro"); // mismo prefijo, otro directorio
  assert.throws(() => directorioFueraDe("/repo", ["/repo", "/repo/a"]), /dentro del repo/);
  // un nombre que empieza por «..» sigue dentro (verificación del coordinador de 2afe42f)
  assert.equal(directorioFueraDe("/simulacion", ["/simulacion/..datos", "/tmp/salida"]), "/tmp/salida");
});
