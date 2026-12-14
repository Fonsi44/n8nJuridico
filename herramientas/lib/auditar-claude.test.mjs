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
  // con otra extensión o sin ella también avanza (antes daba un bucle infinito con .json)
  assert.equal(nombreLibre("p.invalida.json", (n) => n === "p.invalida.json"), "p.invalida-2.json");
  assert.equal(nombreLibre("informe", (n) => n === "informe"), "informe-2");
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

test("peticion: Opus con advisor Fable, sin plugins ni MCP y solo con herramientas de lectura", async () => {
  const { argumentosClaude } = await import("./auditar-claude.mjs");
  const a = argumentosClaude({ instruccion: "INSTR", raiz: "/r" });
  const valor = (flag) => a[a.indexOf(flag) + 1];
  assert.equal(valor("-p"), "INSTR");
  assert.equal(valor("--model"), "claude-opus-5-5");
  assert.equal(valor("--advisor"), "claude-fable-5-2");
  assert.equal(valor("--tools"), "Read,Grep,Glob");
  assert.equal(valor("--add-dir"), "/r");
  for (const flag of ["--safe-mode", "--restricted", "--strict-mcp-config", "--no-session-persistence"]) assert.ok(a.includes(flag), flag);
  assert.ok(!a.some((x) => /Bash|Edit|Write|Agent/.test(x)));
});

test("peticion: la petición llega como dato y la respuesta exige primera línea y veredicto", async () => {
  const { instruccionPeticion, leerRespuesta } = await import("./auditar-claude.mjs");
  const t = instruccionPeticion({ repo: "/r" });
  assert.match(t, /dato/);
  assert.match(t, /aceptado con condiciones/);
  assert.match(t, /VEREDICTO: P1=<n> P2=<n> P3=<n>/);
  for (const primera of ["aceptado", "aceptado con condiciones", "corregir", "pregunta"]) {
    assert.equal(leerRespuesta(`${primera}\n\ntexto\nVEREDICTO: P1=0 P2=1 P3=0`).valido, true, primera);
  }
  assert.equal(leerRespuesta("vale\ntexto\nVEREDICTO: P1=0 P2=0 P3=0").valido, false);
  assert.equal(leerRespuesta("aceptado\ntexto sin veredicto").valido, false);
  assert.equal(leerRespuesta("  Aceptado\nVEREDICTO: P1=0 P2=0 P3=0").valido, false);
});

test("peticion: un «aceptado» con un P1 no es una respuesta válida (A18-5)", async () => {
  const { leerRespuesta } = await import("./auditar-claude.mjs");
  for (const primera of ["aceptado", "aceptado con condiciones"]) {
    const r = leerRespuesta(`${primera}\ntexto\nVEREDICTO: P1=1 P2=0 P3=0`);
    assert.equal(r.valido, false, primera);
    assert.match(r.motivo, /P1/);
  }
  assert.equal(leerRespuesta("corregir\ntexto\nVEREDICTO: P1=2 P2=0 P3=0").valido, true);
});

test("peticion: salida JSON con coste, modelos y consulta al advisor acreditada por su uso", async () => {
  const { leerSalidaJson } = await import("./auditar-claude.mjs");
  const salida = JSON.stringify({ type: "result", subtype: "success", is_error: false, result: "aceptado\nVEREDICTO: P1=0 P2=0 P3=0",
    total_cost_usd: 1.25, modelUsage: { "claude-opus-5-5": { costUSD: 1 }, "claude-fable-5-2": { costUSD: 0.25 } } });
  assert.deepEqual(leerSalidaJson(salida), { texto: "aceptado\nVEREDICTO: P1=0 P2=0 P3=0", coste: 1.25,
    modelos: ["claude-fable-5-2", "claude-opus-5-5"], advisor: true, error: null });
  const sinAdvisor = leerSalidaJson(JSON.stringify({ subtype: "success", is_error: false, result: "x", total_cost_usd: 0.5,
    modelUsage: { "claude-opus-5-5": {} } }));
  assert.equal(sinAdvisor.advisor, false);
  assert.match(leerSalidaJson("no es json").error, /JSON/);
  assert.match(leerSalidaJson(JSON.stringify({ subtype: "error_max_budget_usd", is_error: true, total_cost_usd: 3.1 })).error,
    /error_max_budget_usd/);
  assert.equal(leerSalidaJson(JSON.stringify({ subtype: "error_max_budget_usd", is_error: true, total_cost_usd: 3.1 })).coste, 3.1);
});

test("peticion: argumentos con JSON, tope por llamada y .env* denegado", async () => {
  const { argumentosClaude, TOPE_LLAMADA_USD } = await import("./auditar-claude.mjs");
  const a = argumentosClaude({ instruccion: "I", raiz: "/r" });
  const valor = (flag) => a[a.indexOf(flag) + 1];
  assert.equal(valor("--output-format"), "json");
  assert.equal(valor("--max-budget-usd"), String(TOPE_LLAMADA_USD));
  assert.deepEqual(JSON.parse(valor("--settings")).permissions.deny, ["Read(**/.env*)"]);
});

test("peticion: solo se anexan commits y ramas citados que git resuelve", async () => {
  const { referenciasCitadas } = await import("./auditar-claude.mjs");
  const texto = "Auditar c70e5aa y db6d8d8; huella ca94e69a944ea3df2b6cb4258a884340b16ed4910f340816a5f0c1e4fa573e4a. Rama codex/fechas-consulta-g, año 2026, c70e5aa otra vez.";
  assert.deepEqual(referenciasCitadas(texto), { commits: ["c70e5aa", "db6d8d8"], ramas: ["codex/fechas-consulta-g"] });
  assert.deepEqual(referenciasCitadas("nada"), { commits: [], ramas: [] });
});

test("peticion: el gasto del día suma solo las líneas de ese día y tolera líneas rotas", async () => {
  const { gastoDelDia } = await import("./auditar-claude.mjs");
  const lineas = [JSON.stringify({ dia: "20261214", coste: 1.5 }), "{roto", JSON.stringify({ dia: "20261213", coste: 9 }),
    JSON.stringify({ dia: "20261214", coste: 0.25 }), ""].join("\n");
  assert.equal(gastoDelDia(lineas, "20261214"), 1.75);
  assert.equal(gastoDelDia("", "20261214"), 0);
});

test("peticion: la instrucción exige consultar al advisor y nombra los anexos", async () => {
  const { instruccionPeticion } = await import("./auditar-claude.mjs");
  const t = instruccionPeticion({ repo: "/r", anexos: ["anexos/c70e5aa.patch"] });
  assert.match(t, /advisor/);
  assert.match(t, /anexos\/c70e5aa\.patch/);
  assert.doesNotMatch(instruccionPeticion({ repo: "/r", anexos: [] }), /anexos\//);
});
