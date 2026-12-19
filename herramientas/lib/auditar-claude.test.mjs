import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { commitsAuditables, leerVeredicto, instruccionRevisor, instruccionTanda } from "./auditar-claude.mjs";
import { elegirTramo, incidenciasPjm, instruccionDiaria, leerDictamen, MAX_ANEXO_DIARIA, MODELO as OPUS,
  opusAcreditado, verificarDictamen, avisosExplicacion, documentoDictamen, cuerpoDictamen, opcionesTramo, decidirCopia,
  esNoLeido, NO_LEIDOS, pathspecLectura, componerAnexo, TOPE_BYTES_TRAMO, documentoTramo, verificarDictamenAgente,
  nombreDictamenAgente, metaDictamenAgente } from "./auditar-claude.mjs";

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

test("peticion: salida JSON con los modelos usados y consulta al advisor acreditada por su uso", async () => {
  const { leerSalidaJson } = await import("./auditar-claude.mjs");
  const salida = JSON.stringify({ type: "result", subtype: "success", is_error: false, result: "aceptado\nVEREDICTO: P1=0 P2=0 P3=0",
    modelUsage: { "claude-opus-5-5": { outputTokens: 3 }, "claude-fable-5-2": { outputTokens: 1 } } });
  assert.deepEqual(leerSalidaJson(salida), { texto: "aceptado\nVEREDICTO: P1=0 P2=0 P3=0",
    modelos: ["claude-fable-5-2", "claude-opus-5-5"], advisor: true, error: null });
  const sinAdvisor = leerSalidaJson(JSON.stringify({ subtype: "success", is_error: false, result: "x",
    modelUsage: { "claude-opus-5-5": {} } }));
  assert.equal(sinAdvisor.advisor, false);
  // forma real de modelUsage (claude -p, 14/12): solo cuentan Opus 5.5 y Fable 5.2 exactos y con salida (A19-06)
  const real = { inputTokens: 11019, outputTokens: 1975, cacheReadInputTokens: 0, canonicalModel: "claude-fable-5-2" };
  const opus = { inputTokens: 6, outputTokens: 406, cacheReadInputTokens: 19785, canonicalModel: "claude-opus-5-5" };
  const advisor = (modelUsage) => leerSalidaJson(JSON.stringify({ subtype: "success", is_error: false, result: "x", modelUsage })).advisor;
  assert.equal(advisor({ "claude-opus-5-5": opus, "claude-fable-5-2": real }), true);
  assert.equal(advisor({ "claude-opus-5-5": opus, "claude-sonnet-5-5": real }), false);
  assert.equal(advisor({ "claude-opus-5-5": opus, "otro-fable": real }), false);
  assert.equal(advisor({ "claude-opus-5-5": opus, "claude-fable-5-2": { ...real, outputTokens: 0 } }), false);
  assert.equal(advisor({ "claude-fable-5-2": real }), false);
  assert.match(leerSalidaJson("no es json").error, /JSON/);
  assert.match(leerSalidaJson(JSON.stringify({ subtype: "error_during_execution", is_error: true })).error, /error_during_execution/);
});

test("peticion: argumentos con salida JSON, sin tope de gasto y con .env* denegado", async () => {
  const { argumentosClaude } = await import("./auditar-claude.mjs");
  const a = argumentosClaude({ instruccion: "I", raiz: "/r" });
  const valor = (flag) => a[a.indexOf(flag) + 1];
  assert.equal(valor("--output-format"), "json");
  assert.ok(!a.includes("--max-budget-usd")); // va con la suscripción del propietario: sin dinero de por medio (14/12)
  assert.deepEqual(JSON.parse(valor("--settings")).permissions.deny, ["Read(**/.env*)"]);
});

test("peticion: solo se anexan commits y ramas citados que git resuelve", async () => {
  const { referenciasCitadas } = await import("./auditar-claude.mjs");
  const texto = "Auditar c70e5aa y db6d8d8; huella ca94e69a944ea3df2b6cb4258a884340b16ed4910f340816a5f0c1e4fa573e4a. Rama codex/fechas-consulta-g, año 2026, c70e5aa otra vez.";
  assert.deepEqual(referenciasCitadas(texto), { commits: ["c70e5aa", "db6d8d8"], ramas: ["codex/fechas-consulta-g"] });
  assert.deepEqual(referenciasCitadas("nada"), { commits: [], ramas: [] });
  // un hash corto solo de dígitos también puede ser un commit: git decide si existe (A19-05)
  assert.deepEqual(referenciasCitadas("Auditar 5689830 y 5797053.").commits, ["5689830", "5797053"]);
});

test("peticion: la instrucción exige consultar al advisor y nombra los anexos", async () => {
  const { instruccionPeticion } = await import("./auditar-claude.mjs");
  const t = instruccionPeticion({ repo: "/r", anexos: ["anexos/c70e5aa.patch"] });
  assert.match(t, /advisor/);
  assert.match(t, /anexos\/c70e5aa\.patch/);
  assert.doesNotMatch(instruccionPeticion({ repo: "/r", anexos: [] }), /anexos\//);
  // las referencias citadas que git no resuelve se nombran (A19-05)
  assert.match(instruccionPeticion({ repo: "/r", anexos: [], ausentes: ["deadbeef1"] }), /deadbeef1/);
  // con peticiones agrupadas, lo que pasa del tope de anexos se nombra en vez de perderse
  assert.match(instruccionPeticion({ repo: "/r", anexos: ["anexos/a.patch"], sobrantes: ["c0ffee1"] }), /c0ffee1/);
});

test("peticion: el anexo se recorta por bytes UTF-8 sin partir caracteres (A20-04)", async () => {
  const { recortarAnexo } = await import("./auditar-claude.mjs");
  const largo = "á".repeat(300_000); // 600.000 bytes
  const r = recortarAnexo(largo, 409_600);
  assert.ok(Buffer.byteLength(r) <= 409_600 + 120, String(Buffer.byteLength(r)));
  assert.ok(!r.includes("\uFFFD"));
  assert.match(r, /recortado a 409600 bytes de 600000/);
  assert.equal(recortarAnexo("corto", 409_600), "corto");
});

test("peticion: la instrucción dice que la lista compara con la copia que lee, no con HEAD (A20-03)", async () => {
  const { instruccionPeticion } = await import("./auditar-claude.mjs");
  const t = instruccionPeticion({ repo: "/r", anexos: ["anexos/a.patch"] });
  assert.match(t, /copia que lees/);
  assert.doesNotMatch(t, /y HEAD/);
});

// ── Auditoría diaria D33 ─────────────────────────────────────────────────────────────────────────────────────────

const sha = (c) => c.repeat(40);
const [A, B, C] = ["a", "b", "c"].map(sha);
const texto = (lineas, veredicto) => [...lineas, `VEREDICTO: ${veredicto}`].join("\n");

test("diaria: el tramo acaba antes del primer parche que no cabe entero y falla cerrado si ni el primero cabe", () => {
  const pendientes = [A, B, C].map((hash) => ({ hash }));
  const tamanos = { [A]: 10, [B]: 20, [C]: 30 };
  assert.deepEqual(elegirTramo(pendientes, (h) => tamanos[h], { maxCommits: 2 }), { commits: [A, B], hasta: B });
  assert.deepEqual(elegirTramo(pendientes, (h) => tamanos[h], { maxBytes: 30 }), { commits: [A, B], hasta: B });
  assert.deepEqual(elegirTramo(pendientes, (h) => (h === B ? MAX_ANEXO_DIARIA + 1 : 1)), { commits: [A], hasta: A });
  assert.deepEqual(elegirTramo(pendientes, () => MAX_ANEXO_DIARIA, { maxBytes: 3 * MAX_ANEXO_DIARIA }), { commits: [A, B, C], hasta: C });
  // con el tope por defecto (600 KB) no caben dos anexos de 400 KB
  assert.deepEqual(elegirTramo(pendientes, () => MAX_ANEXO_DIARIA), { commits: [A], hasta: A });
  assert.deepEqual(elegirTramo([], () => 1), { commits: [], hasta: null });
  assert.throws(() => elegirTramo(pendientes, () => MAX_ANEXO_DIARIA + 1), /aaaaaaa no cabe/);
});

test("diaria: la instrucción no habla de Codex, prohíbe la revisión del autor y nombra los anexos", () => {
  const i = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/aaaaaaa.patch", "anexos/bbbbbbb.patch"] });
  assert.doesNotMatch(i, /codex/i);
  assert.match(i, /no leas RESULTADO\.md, REVISION\.md/);
  assert.match(i, /anexos\/aaaaaaa\.patch, anexos\/bbbbbbb\.patch/);
  assert.match(i, /COMMIT <sha7> revisado/);
  assert.match(i, /- P<n> \| <sha7> \| <archivo:línea> \| <resumen/);
  assert.match(i, /--- EXPLICACIÓN ---/);
  assert.match(i, /un hallazgo que solo\s+esté en la explicación no cuenta/);
  // el ejemplo de la instrucción es un dictamen válido para su propio tramo
  // el ejemplo, con su explicación tras el separador, va al final de la instrucción
  const ejemplo = i.slice(i.indexOf("Ejemplo:\n") + 9);
  assert.match(ejemplo, /--- EXPLICACIÓN ---\n.*P1/);
  assert.equal(leerDictamen(ejemplo, ["1a2b3c4".padEnd(40, "0"), "5d6e7f8".padEnd(40, "0")]).valido, true);
});

test("diaria: el dictamen exige un COMMIT revisado por commit y un recuento que case con el VEREDICTO", () => {
  const revisados = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const bueno = leerDictamen(texto([...revisados, "- P2 | bbbbbbb | src/x.ts:3 | regla duplicada"],
    "P1=0 P2=1 P3=0"), [A, B]);
  assert.deepEqual(bueno, { valido: true, motivo: null, veredicto: { p1: 0, p2: 1, p3: 0, valido: true },
    hallazgos: [{ nivel: "P2", commit: B, ubicacion: "src/x.ts:3", resumen: "regla duplicada" }] });
  assert.match(leerDictamen(texto([revisados[0]], "P1=0 P2=0 P3=0"), [A, B]).motivo, /bbbbbbb/);
  assert.match(leerDictamen(texto(revisados, "P1=0 P2=1 P3=0"), [A, B]).motivo, /no casa/);
  // un P1 escrito en la forma de hallazgo cuenta aunque el VEREDICTO diga 0
  assert.match(leerDictamen(texto([...revisados, "- P1 | aaaaaaa | a.ts:1 | rompe"], "P1=0 P2=0 P3=0"), [A, B]).motivo, /no casa/);
  assert.match(leerDictamen(texto([...revisados, "- P3 sin barras"], "P1=0 P2=0 P3=1"), [A, B]).motivo, /no admitida/);
  assert.match(leerDictamen(texto([...revisados, "- P3 | ccccccc | c.ts:1 | ajeno"], "P1=0 P2=0 P3=1"), [A, B]).motivo, /fuera del tramo/);
  assert.equal(leerDictamen(revisados.join("\n"), [A, B]).motivo, "sin VEREDICTO al final del bloque analizado");
  assert.equal(leerDictamen(texto(["COMMIT a revisado", revisados[1]], "P1=0 P2=0 P3=0"), [A, B]).valido, false);
  assert.equal(leerDictamen(texto(revisados, "P1=0 P2=0 P3=0"), [A, B]).valido, true);
});

test("diaria: Opus se acredita por su uso en modelUsage", () => {
  assert.equal(opusAcreditado({ [OPUS]: { outputTokens: 1 } }), true);
  assert.equal(opusAcreditado({ [OPUS]: { outputTokens: 0 } }), false);
  assert.equal(opusAcreditado({ "claude-sonnet-5-5": { outputTokens: 9 } }), false);
  assert.equal(opusAcreditado(undefined), false);
});

test("diaria: la marca solo avanza con el tramo exacto desde la marca, Opus, la huella y sin P1", () => {
  const cuerpo = texto(["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado", "- P3 | aaaaaaa | a.ts:1 | menor"], "P1=0 P2=0 P3=1");
  const meta = { version: 1, desde: C, hasta: B, commits: [A, B], modelUsage: { [OPUS]: { outputTokens: 5 } }, sha256Texto: "h", motivo: null };
  const contexto = { marca: C, pendientes: [A, B], hastaEnHead: true, sha256Texto: "h" };
  assert.deepEqual(verificarDictamen(meta, cuerpo, contexto), { valido: true, motivo: null,
    hallazgos: [{ nivel: "P3", commit: A, ubicacion: "a.ts:1", resumen: "menor" }] });
  const motivo = (m, c = contexto, t = cuerpo) => verificarDictamen(m, t, c).motivo;
  assert.match(motivo({ ...meta, version: 2 }), /desconocidos/);
  assert.match(motivo({ ...meta, motivo: "claude salió con 1" }), /falló al guardarse: claude salió con 1/);
  assert.match(motivo({ ...meta, motivo: undefined }), /falló al guardarse/);
  assert.match(motivo(meta, { ...contexto, marca: A }), /la marca está en aaaaaaa/);
  assert.match(motivo(meta, { ...contexto, hastaEnHead: false }), /no está entre la marca y HEAD/);
  assert.match(motivo(meta, { ...contexto, sha256Texto: "otra" }), /huella/);
  assert.match(motivo({ ...meta, modelUsage: {} }), /Opus/);
  assert.match(motivo(meta, { ...contexto, pendientes: [A, B, C] }), /no cubre/);
  assert.match(motivo(meta, contexto, "sin veredicto"), /sin veredicto/);
  const conP1 = texto(["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado", "- P1 | bbbbbbb | b.ts:2 | grave"], "P1=1 P2=0 P3=0");
  const r = verificarDictamen(meta, conP1, contexto);
  assert.equal(r.valido, false);
  assert.match(r.motivo, /P1=1: la marca no avanza/);
  assert.equal(r.hallazgos.length, 1);
});

test("diaria: un pjm log por cada P2 y P3, con dueño, sin repetir los ya registrados", () => {
  const hallazgos = [
    { nivel: "P1", commit: A, ubicacion: "a.ts:1", resumen: "grave" },
    { nivel: "P2", commit: A, ubicacion: "a.ts:2", resumen: "acotado" },
    { nivel: "P3", commit: B, ubicacion: "b.ts:3", resumen: "menor" },
  ];
  const clave = (h) => `${h.nivel}-${h.ubicacion}`;
  assert.deepEqual(incidenciasPjm(hallazgos, { ruta: "d.md", clave }), [
    { clave: "P2-a.ts:2", args: ["log", "P2 D33 aaaaaaa: acotado (dueño: Claude; auditoría d.md) [d33 P2-a.ts:2]", "--at", "a.ts:2"] },
    { clave: "P3-b.ts:3", args: ["log", "P3 D33 bbbbbbb: menor (dueño: Claude; auditoría d.md) [d33 P3-b.ts:3]", "--at", "b.ts:3"] },
  ]);
  assert.deepEqual(incidenciasPjm(hallazgos, { ruta: "d.md", clave, registradas: ["P2-a.ts:2"] }).map((i) => i.clave), ["P3-b.ts:3"]);
});

test("diaria: el texto de Opus se recupera tal cual del Markdown del dictamen, para comprobar su huella", () => {
  const cuerpo = "COMMIT aaaaaaa revisado\n\nExplicación.\nVEREDICTO: P1=0 P2=0 P3=0";
  const documento = documentoDictamen("# Auditoría diaria", cuerpo);
  assert.equal(documento, `# Auditoría diaria\n\n${cuerpo}\n`);
  assert.equal(cuerpoDictamen(documento), cuerpo);
  assert.equal(cuerpoDictamen("sin separación"), "");
});

test("diaria: --max-commits y --max-bytes admiten solo enteros positivos; --arreglos, commits separados por comas", () => {
  assert.deepEqual(opcionesTramo([]), {});
  assert.deepEqual(opcionesTramo(["--max-commits", "5", "--max-bytes", "1000"]), { maxCommits: 5, maxBytes: 1000 });
  for (const nombre of ["--max-commits", "--max-bytes"]) {
    for (const malo of [[nombre], [nombre, "0"], [nombre, "1.5"], [nombre, "x"]]) {
      assert.throws(() => opcionesTramo(malo), new RegExp(`${nombre} necesita un entero positivo`));
    }
  }
  assert.deepEqual(opcionesTramo(["--arreglos", "abcdef1,1234567"]), { arreglos: ["abcdef1", "1234567"] });
  for (const malo of [["--arreglos"], ["--arreglos", "abc"], ["--arreglos", "abcdef1,"], ["--arreglos", "HEAD"]]) {
    assert.throws(() => opcionesTramo(malo), /--arreglos necesita commits/);
  }
});

test("diaria: tope de 600 KB por tramo; los informes y la salida de Codex van solo con numstat", () => {
  assert.equal(TOPE_BYTES_TRAMO, 600 * 1024);
  for (const ruta of ["eval/resultados/x-r1.json", "eval/resultados/sub/y.json",
    "docs/encargos/RECIBOS/20261217_F4-X/codex.diff", "docs/encargos/RECIBOS/20261217_F4-X/codex_salida.log"]) {
    assert.equal(esNoLeido(ruta), true, ruta);
  }
  for (const ruta of ["eval/run.ts", "docs/encargos/RECIBOS/20261217_F4-X/ENCARGO.md", "docs/encargos/RECIBOS/a/b/codex.diff",
    "x/eval/resultados/a.json", "docs/encargos/RECIBOS/20261217_F4-X/codex.diff.bak"]) {
    assert.equal(esNoLeido(ruta), false, ruta);
  }
  assert.deepEqual(pathspecLectura(), ["--", ".", ":(exclude,glob)eval/resultados/**",
    ":(exclude,glob)docs/encargos/RECIBOS/*/codex.diff", ":(exclude,glob)docs/encargos/RECIBOS/*/codex_salida.log",
    ":(exclude,glob)docs/evidencia/**/*.json"]);
  assert.equal(componerAnexo({ parche: "P", numstatNoLeidos: " \n" }), "P");
  assert.equal(componerAnexo({ parche: "P", numstatNoLeidos: "3\t0\teval/resultados/a.json\n" }),
    "## Archivos de datos no leídos (solo numstat: añadidas, borradas, ruta)\n3\t0\teval/resultados/a.json\n\nP");
});

test("diaria: con arreglos, la instrucción los nombra y prohíbe darlos por revisados", () => {
  const sin = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/aaaaaaa.patch"] });
  assert.doesNotMatch(sin, /arreglo posteriores/);
  const con = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/aaaaaaa.patch"], arreglos: ["arreglos/ccccccc.patch"] });
  assert.match(con, /commits de arreglo posteriores al tramo: arreglos\/ccccccc\.patch/);
  assert.match(con, /un P1 cuenta solo si sigue sin arreglar tras ellos/);
  assert.match(con, /No escribas «COMMIT …\nrevisado» para ellos/);
  assert.match(con, /no cambia lo que ve el usuario\.$/);
});

test("diaria: la copia versionada del dictamen es idempotente y nunca pisa otro", () => {
  assert.equal(decidirCopia("a", null), "escribir");
  assert.equal(decidirCopia("a", "a"), "igual");
  assert.throws(() => decidirCopia("a", "b"), /ya existe otro dictamen/);
});

test("diaria: el dictamen solo cuenta líneas exactas, al principio de la línea y sin prefijos ambiguos", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const valido = (lineas, veredicto = "P1=0 P2=0 P3=0", commits = [A, B]) => leerDictamen(texto(lineas, veredicto), commits);
  // con sangría cuenta; con texto delante o detrás, no
  assert.equal(valido(["  COMMIT aaaaaaa revisado", rev[1]]).valido, true);
  assert.equal(valido(["Nota: COMMIT aaaaaaa revisado", rev[1]]).motivo, "línea no admitida: Nota: COMMIT aaaaaaa revisado");
  assert.equal(valido(["COMMIT aaaaaaa revisado del todo", rev[1]]).motivo, "línea no admitida: COMMIT aaaaaaa revisado del todo");
  assert.equal(valido([]).motivo, "sin «COMMIT … revisado» para aaaaaaa, bbbbbbb");
  // un prefijo que casa con dos commits del tramo no acredita a ninguno
  const [A1, A2] = ["aaaaaaa1", "aaaaaaa2"].map((p) => p.padEnd(40, "0"));
  assert.equal(valido(["COMMIT aaaaaaa revisado"], undefined, [A1, A2]).motivo, "sin «COMMIT … revisado» para aaaaaaa, aaaaaaa");
  assert.equal(valido(["COMMIT aaaaaaa1 revisado", "COMMIT aaaaaaa2 revisado"], undefined, [A1, A2]).valido, true);
  // en el bloque analizado, cualquier otra línea falla cerrado
  assert.equal(valido([...rev, "Esto no es - P1 | aaaaaaa | a.ts:1 | nada"]).motivo, "línea no admitida: Esto no es - P1 | aaaaaaa | a.ts:1 | nada");
  assert.equal(valido([...rev, "-P1 | aaaaaaa | a.ts:1 | grave"]).motivo, "línea no admitida: -P1 | aaaaaaa | a.ts:1 | grave");
  assert.equal(valido([...rev, `- P3 ${"x".repeat(200)}`], "P1=0 P2=0 P3=1").motivo, `línea no admitida: - P3 ${"x".repeat(115)}`);
  // la ubicación y el resumen se recortan
  assert.deepEqual(valido([...rev, "- P2 | aaaaaaa | a.ts:1   | resumen"], "P1=0 P2=1 P3=0").hallazgos,
    [{ nivel: "P2", commit: A, ubicacion: "a.ts:1", resumen: "resumen" }]);
  // el recuento se compara nivel a nivel, también P3
  assert.equal(valido(rev, "P1=0 P2=0 P3=1").motivo,
    "el VEREDICTO (P1=0 P2=0 P3=1) no casa con los hallazgos (P1=0 P2=0 P3=0)");
  assert.deepEqual(valido(["no"], undefined), { valido: false, motivo: "línea no admitida: no", hallazgos: [], veredicto: null });
});

test("diaria: un dictamen que no casa nunca es válido y no devuelve hallazgos", () => {
  const meta = { version: 1, desde: C, hasta: B, commits: [A, B], modelUsage: { [OPUS]: { outputTokens: 5 } }, sha256Texto: "h", motivo: null };
  const contexto = { marca: C, pendientes: [A, B], hastaEnHead: true, sha256Texto: "h" };
  assert.deepEqual(verificarDictamen(meta, "sin veredicto", contexto), { valido: false, motivo: "línea no admitida: sin veredicto", hallazgos: [] });
  assert.deepEqual(verificarDictamen(null, "", contexto), { valido: false, motivo: "metadatos de dictamen desconocidos", hallazgos: [] });
  assert.deepEqual(verificarDictamen({ ...meta, desde: A }, "", contexto),
    { valido: false, motivo: "el dictamen empieza en aaaaaaa y la marca está en ccccccc", hallazgos: [] });
});

test("diaria: mensajes con sha7, arreglos separados por comas y cuerpo del dictamen sin cabecera", () => {
  assert.throws(() => elegirTramo([{ hash: A }], () => MAX_ANEXO_DIARIA + 1),
    { message: `el parche de aaaaaaa no cabe en un anexo de ${MAX_ANEXO_DIARIA} bytes: audítalo a mano` });
  const con = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"], arreglos: ["arreglos/c.patch", "arreglos/d.patch"] });
  assert.match(con, /posteriores al tramo: arreglos\/c\.patch, arreglos\/d\.patch\./);
  const sin = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"] });
  assert.match(sin, /no afirmes nada de su contenido\.\nResponde en español/);
  assert.equal(cuerpoDictamen("\n\nsolo texto\n"), "solo texto");
  assert.throws(() => opcionesTramo(["--arreglos", "zzabcdef1"]), /--arreglos necesita commits/);
});

test("diaria: en el bloque analizado, un P1 escrito de cualquier otra forma no deja pasar el dictamen", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  for (const linea of ["Hallazgo P1: aaaaaaa src/x.ts:3 filtra secretos", "**P1** | aaaaaaa | src/x.ts:3 | filtra secretos",
    "1. P1 | aaaaaaa | src/x.ts:3 | filtra secretos", "No hay ningún P2 en este tramo.", "Severidad (P3): menor",
    "hallazgo p1: grave", "Prioridad P 1: grave", "P-1: grave", "Ｐ1: grave", "Р1: grave", "Es un P1.", "Revisé src/p1.ts."]) {
    const r = leerDictamen(texto([...rev, linea], "P1=0 P2=0 P3=0"), [A, B]);
    assert.equal(r.valido, false, linea);
    assert.equal(r.motivo, `línea no admitida: ${linea}`);
  }
});

test("diaria: la ubicación de un hallazgo es una ruta con línea, nunca una opción para pjm", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const con = (ubicacion) => leerDictamen(texto([...rev, `- P2 | aaaaaaa | ${ubicacion} | algo`], "P1=0 P2=1 P3=0"), [A, B]);
  for (const buena of ["src/pipeline/run.ts:92", "herramientas/lib/a-b.mjs:1-4", "src/x.ts:10-120", "docs/DECISIONES.md", "eval/run.ts"]) {
    assert.equal(con(buena).valido, true, buena);
  }
  for (const mala of ["--help", "-x", "src/x.ts:3 --at", "src/x.ts; rm", "../fuera.ts:1", "src/x.ts:"]) {
    assert.equal(con(mala).motivo, `ubicación no válida: ${mala}`, mala);
  }
});

test("diaria: la instrucción separa el bloque analizado de la explicación y pide los hallazgos arriba", () => {
  const i = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"] });
  assert.match(i, /solo admite estas líneas/);
  assert.match(i, /Todo hallazgo va arriba, en su línea/);
  assert.match(i, /Cita las rutas completas/);
  assert.match(i, /empieza por el bloque analizado/);
});

const SEPARADOR = "--- EXPLICACIÓN ---";
const conExplicacion = (lineas, veredicto, explicacion) => [texto(lineas, veredicto), SEPARADOR, ...explicacion].join("\n");

test("diaria: la explicación tras el separador no se analiza, ni para bien ni para mal", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  // prosa con niveles o rutas, o un hallazgo mal escrito, debajo del separador no decide nada
  const libre = conExplicacion(rev, "P1=0 P2=0 P3=0", ["Hay un P1 descrito en prosa, «**P1**», Р1.", "Revisé src/p1.ts.",
    "**P1** | aaaaaaa | src/x.ts:3 | mal escrito", "COMMIT ccccccc revisado"]);
  assert.deepEqual(leerDictamen(libre, [A, B]), { valido: true, motivo: null, hallazgos: [], veredicto: { p1: 0, p2: 0, p3: 0, valido: true } });
  // el VEREDICTO debe estar arriba, al final del bloque analizado
  assert.equal(leerDictamen([...rev, SEPARADOR, "VEREDICTO: P1=0 P2=0 P3=0"].join("\n"), [A, B]).motivo,
    "hallazgo fuera del bloque analizado");
  // dos separadores fallan cerrado
  assert.equal(leerDictamen(conExplicacion(rev, "P1=0 P2=0 P3=0", ["texto", SEPARADOR, "más"]), [A, B]).motivo,
    "hay más de un separador de explicación");
  // un separador con sangría también es separador
  assert.equal(leerDictamen([texto(rev, "P1=0 P2=0 P3=0"), `  ${SEPARADOR}`, "libre P1"].join("\n"), [A, B]).valido, true);
  // prosa arriba, sin separador, falla
  assert.equal(leerDictamen(texto([...rev, "Revisé los anexos."], "P1=0 P2=0 P3=0"), [A, B]).motivo, "línea no admitida: Revisé los anexos.");
});

test("diaria: debe haber exactamente una línea VEREDICTO, la última", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const dos = leerDictamen(texto([...rev, "VEREDICTO: P1=1 P2=0 P3=0"], "P1=0 P2=0 P3=0"), [A, B]);
  assert.deepEqual([dos.valido, dos.motivo], [false, "hay más de una línea VEREDICTO"]);
  // con una sola, mal colocada, el mensaje lo dice (P3-2 de la revisora)
  const unaSola = leerDictamen([...rev, "VEREDICTO: P1=0 P2=0 P3=0", "COMMIT aaaaaaa revisado"].join("\n"), [A, B]);
  assert.deepEqual([unaSola.valido, unaSola.motivo], [false, "el VEREDICTO debe ser la última línea del bloque"]);
  // un separador mal escrito no es un separador, y el mensaje lo dice
  for (const falso of ["### EXPLICACIÓN", "**Explicación**", "--- Explicacion ---"]) {
    const r = leerDictamen([texto(rev, "P1=0 P2=0 P3=0"), falso, "texto libre"].join("\n"), [A, B]);
    assert.deepEqual([r.valido, r.motivo], [false, `separador no válido: ${falso} (debe ser exactamente «--- EXPLICACIÓN ---»)`], falso);
  }
  const malFormada = leerDictamen(texto([...rev, "veredicto: todo bien"], "P1=0 P2=0 P3=0"), [A, B]);
  assert.deepEqual([malFormada.valido, malFormada.motivo], [false, "línea no admitida: veredicto: todo bien"]);
  assert.equal(leerDictamen(texto(rev, "P1=0 P2=0 P3=0"), [A, B]).valido, true);
  // una línea VEREDICTO vacía arriba y otra válida al final: también son dos
  assert.equal(leerDictamen(texto([...rev, "VEREDICTO:"], "P1=0 P2=0 P3=0"), [A, B]).motivo, "línea no admitida: VEREDICTO:");
});

test("diaria: un «COMMIT … revisado» de un commit fuera del tramo falla cerrado", () => {
  const r = leerDictamen(texto(["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado", "COMMIT ccccccc revisado"], "P1=0 P2=0 P3=0"), [A, B]);
  assert.deepEqual([r.valido, r.motivo], [false, "COMMIT fuera del tramo: ccccccc"]);
});

test("diaria: la instrucción manda la evidencia y lo que no se pueda comprobar a la explicación", () => {
  const i = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"] });
  assert.match(i, /La evidencia de cada hallazgo y lo que no puedas comprobar van en la explicación/);
});

test("diaria: el bloque analizado admite líneas en blanco y recuentos de dos cifras", () => {
  const rev = ["COMMIT aaaaaaa revisado", "", "COMMIT bbbbbbb revisado", ""];
  assert.equal(leerDictamen(texto(rev, "P1=0 P2=0 P3=0"), [A, B]).valido, true);
  const muchos = ["P1", "P2", "P3"].flatMap((nivel) => Array.from({ length: 10 }, (_, i) => `- ${nivel} | aaaaaaa | src/a.ts:${i + 1} | caso ${i}`));
  const r = leerDictamen(texto([...rev, ...muchos], "P1=10 P2=10 P3=10"), [A, B]);
  assert.deepEqual([r.valido, r.hallazgos.length], [true, 30]);
});

test("diaria: un hallazgo o un VEREDICTO con su forma exacta bajo el separador, que no esté arriba, falla cerrado", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const hallazgo = "- P1 | aaaaaaa | src/x.ts:3 | escrito abajo";
  for (const [veredicto, abajo] of [["P1=0 P2=0 P3=0", [hallazgo]], ["P1=1 P2=0 P3=0", ["  " + hallazgo]],
    ["P1=0 P2=0 P3=0", ["VEREDICTO: P1=1 P2=0 P3=0"]], ["P1=0 P2=0 P3=0", ["texto", "- P3 | bbbbbbb | src/b.ts:1 | menor"]]]) {
    const r = leerDictamen(conExplicacion(rev, veredicto, abajo), [A, B]);
    assert.deepEqual([r.valido, r.motivo], [false, "hallazgo fuera del bloque analizado"], abajo.join(" / "));
  }
  // sin separador, un VEREDICTO por debajo de otro sigue siendo «más de una línea VEREDICTO»
  assert.equal(leerDictamen([...rev, "VEREDICTO: P1=0 P2=0 P3=0", SEPARADOR, "VEREDICTO: P1=0 P2=0 P3=0"].join("\n"), [A, B]).valido, true);
  // repetir abajo, tal cual, una línea que ya está arriba no cambia nada
  const arriba = [...rev, hallazgo];
  const r = leerDictamen(conExplicacion(arriba, "P1=1 P2=0 P3=0", ["Detalle:", hallazgo, "VEREDICTO: P1=1 P2=0 P3=0"]), [A, B]);
  assert.deepEqual([r.valido, r.hallazgos.length], [true, 1]);
});

test("diaria: los avisos de la explicación son las líneas que nombran un nivel, plegadas, para que alguien las lea", () => {
  const texto = ["COMMIT aaaaaaa revisado", "VEREDICTO: P1=0 P2=0 P3=0", "--- EXPLICACIÓN ---", "Todo correcto.",
    "Hallazgo P1: filtra secretos", "Revisé src/p1.ts.", "р1 cirílica", "P\u200b2 con invisible", "El paso p10 y app1 no."].join("\n");
  assert.deepEqual(avisosExplicacion(texto), ["Hallazgo P1: filtra secretos", "Revisé src/p1.ts.", "р1 cirílica", "P\u200b2 con invisible"]);
  // un separador con sangría también abre la explicación
  assert.deepEqual(avisosExplicacion("VEREDICTO: P1=0 P2=0 P3=0\n  --- EXPLICACIÓN ---\n  Hay un P2 en a.ts"), ["Hay un P2 en a.ts"]);
  // sin separador no hay explicación ni avisos; el bloque analizado nunca da avisos
  assert.deepEqual(avisosExplicacion("COMMIT aaaaaaa revisado\n- P1 | aaaaaaa | a.ts:1 | grave\nVEREDICTO: P1=1 P2=0 P3=0"), []);
});

test("diaria: la instrucción prohíbe envolver la respuesta en ``` y usar encabezados Markdown", () => {
  const i = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"] });
  assert.match(i, /No la envuelvas en ``` ni uses encabezados Markdown \(#\)/);
});

// Decisión del propietario (18/12): los JSON de datos de docs/evidencia/** tampoco se pasan a Opus, solo su numstat.
// El anexo de bae4b8b (reejec-e975.json, 17.581 líneas) superaba el tope y atascaba la auditoría.
const JSON_EVIDENCIA = ["docs/evidencia/2026-12-18-lectores/reejecucion/e975eb40/reejec-e975.json",
  "docs/evidencia/2026-12-18-lectores/reejecucion/e975eb40/evaluar-e975.json", "docs/evidencia/a.json",
  "docs/evidencia/x/y/z/b.json", "docs/evidencia/sub/.json"];

test("diaria: un .json bajo docs/evidencia, incluso anidado, es dato no leído", () => {
  for (const ruta of JSON_EVIDENCIA) assert.equal(esNoLeido(ruta), true, ruta);
  assert.ok(NO_LEIDOS.includes("docs/evidencia/**/*.json"));
  assert.ok(pathspecLectura().includes(":(exclude,glob)docs/evidencia/**/*.json"));
});

test("diaria: los .md, .py y .ts de docs/evidencia se leen enteros", () => {
  for (const ruta of ["docs/evidencia/2026-12-16-medicion-diagnostica.md", "docs/evidencia/2026-12-16-embudo-replicas.py",
    "docs/evidencia/2026-12-17-lectores/lector.ts", "docs/evidencia/a/b/c/notas.md", "docs/evidencia/a/b/c/ayuda.py"]) {
    assert.equal(esNoLeido(ruta), false, ruta);
  }
});

test("diaria: eval/resultados y los recibos de Codex siguen sin leerse, y un .json fuera de esas rutas, sí", () => {
  for (const ruta of ["eval/resultados/a-r1.json", "eval/resultados/sub/b.json", "eval/resultados/leeme.md",
    "docs/encargos/RECIBOS/20261217_F4-X/codex.diff", "docs/encargos/RECIBOS/20261217_F4-X/codex_salida.log"]) {
    assert.equal(esNoLeido(ruta), true, ruta);
  }
  for (const ruta of ["package.json", "eval/cases/v1.1.json", "eval/cases/sub/caso.json", "docs/otro/datos.json",
    "docs/evidencia.json", "docs/evidencia", "docs/evidenciaX/a.json", "x/docs/evidencia/a.json",
    "docs/evidencia/a.json.bak", "docs/evidencia/a.jsonl", "docs/evidencia/a.JSON", "docs/evidencia/dir.json/leeme.md",
    "docs/encargos/evidencia/a.json", "tests/fixtures/docs/evidencia/a.json"]) {
    assert.equal(esNoLeido(ruta), false, ruta);
  }
});

test("diaria: con git real, el pathspec y esNoLeido coinciden y el anexo lleva el JSON solo como numstat", () => {
  const caja = fs.mkdtempSync(path.join(os.tmpdir(), "noleidos-"));
  try {
    const env = { ...process.env, HOME: caja };
    for (const variable of execFileSync("git", ["rev-parse", "--local-env-vars"], { encoding: "utf8" }).trim().split("\n")) delete env[variable];
    const git = (...args) => execFileSync("git", args, { cwd: caja, env, encoding: "utf8" });
    git("init", "-q", "-b", "main");
    git("config", "user.name", "Prueba");
    git("config", "user.email", "prueba@example.invalid");
    const rutas = [...JSON_EVIDENCIA, "docs/evidencia/dir.json/leeme.md", "docs/evidencia/informe.md", "docs/evidencia/embudo.py",
      "docs/evidencia/lector.ts", "docs/evidencia/a.jsonl", "package.json", "eval/cases/v1.1.json", "eval/resultados/x.json",
      "docs/encargos/RECIBOS/20261217_F4-X/codex.diff", "docs/encargos/RECIBOS/20261217_F4-X/ENCARGO.md"];
    for (const ruta of rutas) {
      fs.mkdirSync(path.dirname(path.join(caja, ruta)), { recursive: true });
      fs.writeFileSync(path.join(caja, ruta), `CONTENIDO-DE ${ruta}\n`);
    }
    git("add", "-A");
    git("commit", "-q", "-m", "datos");
    const leidos = git("show", "--name-only", "--format=", "HEAD", ...pathspecLectura()).split("\n").filter(Boolean).sort();
    assert.deepEqual(leidos, rutas.filter((ruta) => !esNoLeido(ruta)).sort());
    const noLeidos = rutas.filter(esNoLeido);
    assert.ok(noLeidos.length >= JSON_EVIDENCIA.length + 2);
    const anexo = componerAnexo({
      parche: git("show", "--stat", "--patch", "--format=commit %H%n%s", "HEAD", ...pathspecLectura()),
      numstatNoLeidos: git("show", "--numstat", "--format=", "HEAD", "--", ...noLeidos),
    });
    for (const ruta of JSON_EVIDENCIA) {
      assert.ok(anexo.includes(`1\t0\t${ruta}\n`), `numstat de ${ruta}`);
      assert.ok(!anexo.includes(`CONTENIDO-DE ${ruta}\n`), `el parche no debe llevar ${ruta}`);
    }
    for (const ruta of ["docs/evidencia/informe.md", "docs/evidencia/embudo.py", "docs/evidencia/lector.ts", "package.json", "eval/cases/v1.1.json"]) {
      assert.ok(anexo.includes(`CONTENIDO-DE ${ruta}\n`), `el parche debe llevar ${ruta}`);
    }
  } finally {
    fs.rmSync(caja, { recursive: true, force: true });
  }
});

// ── nj-auditoria hace la D33 (propietario, 19/12/2026): `tramo` entrega el anexo y `avanzar --dictamen-md` lo acepta ──
const H = ["a1b2c3d4".repeat(5), "b2c3d4e5".repeat(5), "c3d4e5f6".repeat(5)];
const dictamenAgente = ({ hallazgo = "", comm = H.slice(0, 2), p1 = 0 } = {}) => [...comm.map((h) => `COMMIT ${h.slice(0, 7)} revisado`),
  ...hallazgo ? [hallazgo] : [], `VEREDICTO: P1=${p1} P2=${hallazgo.startsWith("- P2") ? 1 : 0} P3=0`, "--- EXPLICACIÓN ---", "Alcance: todo."].join("\n");
const pend = (hs) => hs.map((hash) => ({ hash }));

test("tramo: el índice lleva la lista de hashes en orden y el formato del dictamen, y cada anexo su sección", () => {
  const desde = "d".repeat(40);
  const doc = documentoTramo({ repo: "/r", desde, hasta: H[1], commits: [H[0], H[1]], anexos: ["anexos/a.patch", "anexos/b.patch"] });
  assert.ok(doc.startsWith(`# Tramo D33 pendiente: ${"d".repeat(7)}..${H[1].slice(0, 7)} (2 commits)`));
  assert.ok(doc.indexOf(H[0]) < doc.indexOf(H[1]));
  assert.match(doc, /VEREDICTO: P1=<n> P2=<n> P3=<n>/);
  assert.ok(doc.includes("anexos/a.patch") && doc.includes("anexos/b.patch"));
  assert.ok(doc.includes(`${desde}..${H[1]}`));
});

test("dictamen del agente: el tramo es el prefijo de los pendientes y llega hasta el último commit revisado", () => {
  const v = verificarDictamenAgente(dictamenAgente({ hallazgo: "- P2 | a1b2c3d | src/x.ts:3 | algo" }), { pendientes: pend(H) });
  assert.equal(v.valido, true);
  assert.deepEqual(v.commits, H.slice(0, 2));
  assert.equal(v.hasta, H[1]);
  assert.equal(v.hallazgos.length, 1);
});

test("dictamen del agente: un hueco, otro orden, un duplicado o un commit ajeno fallan cerrados por su causa", () => {
  const caso = (comm) => verificarDictamenAgente(dictamenAgente({ comm }), { pendientes: pend(H) });
  for (const comm of [[H[1]], [H[1], H[0]], [H[0], H[0]], [H[0], H[2]]]) {
    const v = caso(comm);
    assert.equal(v.valido, false);
    assert.match(v.motivo, /no cubre exactamente/);
  }
  assert.match(caso(["f".repeat(40)]).motivo, /COMMIT fuera del tramo/);
  assert.match(verificarDictamenAgente("VEREDICTO: P1=0 P2=0 P3=0", { pendientes: pend(H) }).motivo, /ningún COMMIT/);
});

test("dictamen del agente: un P1 no avanza y el motivo lo dice", () => {
  const texto = dictamenAgente({ hallazgo: "- P1 | a1b2c3d | a.ts:1 | roto", p1: 1 });
  const v = verificarDictamenAgente(texto, { pendientes: pend(H) });
  assert.equal(v.valido, false);
  assert.match(v.motivo, /P1=1/);
});

test("dictamen del agente: prefijo ambiguo, sin pendientes, hallazgo ajeno y prosa fallan cerrados por su causa", () => {
  const dos = ["a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4a1b2c3d4", "a1b2c3d4ffffffffffffffffffffffffffffffff"];
  assert.match(verificarDictamenAgente("COMMIT a1b2c3d revisado\nVEREDICTO: P1=0 P2=0 P3=0", { pendientes: pend(dos) }).motivo, /ambiguo/);
  assert.match(verificarDictamenAgente(dictamenAgente(), { pendientes: [] }).motivo, /nada pendiente/);
  assert.match(verificarDictamenAgente(dictamenAgente({ hallazgo: "- P2 | c3d4e5f | src/x.ts:3 | algo" }), { pendientes: pend(H) }).motivo,
    /hallazgo de un commit fuera del tramo/);
  assert.match(verificarDictamenAgente(dictamenAgente({ hallazgo: "prosa libre" }), { pendientes: pend(H) }).motivo, /línea no admitida/);
});

test("dictamen del agente: el nombre versionado lleva marca, final y huella corta del texto", () => {
  const n = nombreDictamenAgente({ fecha: "20261219", desde: "d".repeat(40), hasta: H[1], sha256Texto: "0123456789abcdef".repeat(4) });
  assert.equal(n, `20261219-diaria-${"d".repeat(7)}-${H[1].slice(0, 7)}-0123456-nj-auditoria.md`);
});

test("dictamen del agente: los metadatos casan con la huella, anotan su origen y empiezan sin incidencias", () => {
  const meta = metaDictamenAgente({ desde: "d".repeat(40), head: H[2], commits: H.slice(0, 2), sha256Texto: "abc" });
  assert.deepEqual(meta, { version: 1, origen: "nj-auditoria", desde: "d".repeat(40), hasta: H[1], head: H[2], commits: H.slice(0, 2),
    arreglos: [], noLeidos: {}, modelUsage: null, sha256Texto: "abc", motivo: null, registradas: [] });
});

test("tramo: la lista numerada, su encabezado y el recuento tienen su forma exacta", () => {
  const doc = documentoTramo({ repo: "/r", desde: "d".repeat(40), hasta: H[1], commits: [H[0], H[1]], anexos: ["a.patch", "b.patch"] });
  assert.ok(doc.includes(`# Tramo D33 pendiente: ddddddd..${H[1].slice(0, 7)} (2 commits)\n\nCommits, en orden (el dictamen debe cubrirlos todos, sin huecos):\n`
    + `1. ${H[0]} → a.patch\n2. ${H[1]} → b.patch\n\nEres el auditor D33`));
});

test("dictamen del agente: el final es el último de tres, y los metadatos también", () => {
  const v = verificarDictamenAgente(dictamenAgente({ comm: H }), { pendientes: pend(H) });
  assert.equal(v.hasta, H[2]);
  assert.deepEqual(v.commits, H);
  assert.equal(metaDictamenAgente({ desde: "d", head: "h", commits: H, sha256Texto: "x" }).hasta, H[2]);
});

test("dictamen del agente: sin separador vale, con sangría vale y un COMMIT bajo el separador no cuenta", () => {
  const sin = "COMMIT a1b2c3d revisado\nCOMMIT b2c3d4e revisado\nVEREDICTO: P1=0 P2=0 P3=0";
  assert.equal(verificarDictamenAgente(sin, { pendientes: pend(H) }).valido, true);
  assert.equal(verificarDictamenAgente(`  COMMIT a1b2c3d revisado  \nVEREDICTO: P1=0 P2=0 P3=0`, { pendientes: pend(H) }).valido, true);
  const bajo = `${dictamenAgente()}\nCOMMIT c3d4e5f revisado`;
  const v = verificarDictamenAgente(bajo, { pendientes: pend(H) });
  assert.equal(v.valido, true);
  assert.deepEqual(v.commits, H.slice(0, 2));
});

test("dictamen del agente: un fallo devuelve la forma completa y el motivo nombra los primeros pendientes", () => {
  const v = verificarDictamenAgente(dictamenAgente({ comm: [H[1], H[0]] }), { pendientes: pend(H) });
  assert.deepEqual(v, { valido: false, commits: [], hasta: null, hallazgos: [],
    motivo: `el dictamen no cubre exactamente los primeros pendientes (${H[0].slice(0, 7)}, ${H[1].slice(0, 7)})` });
});
