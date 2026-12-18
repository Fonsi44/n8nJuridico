import { test } from "node:test";
import assert from "node:assert/strict";
import { commitsAuditables, leerVeredicto, instruccionRevisor, instruccionTanda } from "./auditar-claude.mjs";
import { elegirTramo, incidenciasPjm, instruccionDiaria, leerDictamen, MAX_ANEXO_DIARIA, MODELO as OPUS,
  opusAcreditado, verificarDictamen, documentoDictamen, cuerpoDictamen, opcionesTramo, decidirCopia,
  esNoLeido, pathspecLectura, componerAnexo, TOPE_BYTES_TRAMO } from "./auditar-claude.mjs";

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
  assert.match(i, /VEREDICTO: P1=<n> P2=<n> P3=<n>$/);
  // el ejemplo de la instrucción es un dictamen válido para su propio tramo
  const ejemplo = i.slice(i.indexOf("Ejemplo:\n") + 9, i.indexOf("\nSi un anexo empieza"));
  assert.equal(leerDictamen(ejemplo, ["1a2b3c4".padEnd(40, "0"), "5d6e7f8".padEnd(40, "0")]).valido, true);
});

test("diaria: el dictamen exige un COMMIT revisado por commit y un recuento que case con el VEREDICTO", () => {
  const revisados = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const bueno = leerDictamen(texto([...revisados, "- P2 | bbbbbbb | src/x.ts:3 | regla duplicada", "Explicación."],
    "P1=0 P2=1 P3=0"), [A, B]);
  assert.deepEqual(bueno, { valido: true, motivo: null, veredicto: { p1: 0, p2: 1, p3: 0, valido: true },
    hallazgos: [{ nivel: "P2", commit: B, ubicacion: "src/x.ts:3", resumen: "regla duplicada" }] });
  assert.match(leerDictamen(texto([revisados[0]], "P1=0 P2=0 P3=0"), [A, B]).motivo, /bbbbbbb/);
  assert.match(leerDictamen(texto(revisados, "P1=0 P2=1 P3=0"), [A, B]).motivo, /no casa/);
  // un P1 escrito en la forma de hallazgo cuenta aunque el VEREDICTO diga 0
  assert.match(leerDictamen(texto([...revisados, "- P1 | aaaaaaa | a.ts:1 | rompe"], "P1=0 P2=0 P3=0"), [A, B]).motivo, /no casa/);
  assert.match(leerDictamen(texto([...revisados, "- P3 sin barras"], "P1=0 P2=0 P3=1"), [A, B]).motivo, /mal formado/);
  assert.match(leerDictamen(texto([...revisados, "- P3 | ccccccc | c.ts:1 | ajeno"], "P1=0 P2=0 P3=1"), [A, B]).motivo, /fuera del tramo/);
  assert.equal(leerDictamen(revisados.join("\n"), [A, B]).motivo, "sin veredicto en la última línea");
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
    ":(exclude,glob)docs/encargos/RECIBOS/*/codex.diff", ":(exclude,glob)docs/encargos/RECIBOS/*/codex_salida.log"]);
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
  assert.match(con, /VEREDICTO: P1=<n> P2=<n> P3=<n>$/);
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
  assert.equal(valido(["Nota: COMMIT aaaaaaa revisado", rev[1]]).motivo, "sin «COMMIT … revisado» para aaaaaaa");
  assert.equal(valido(["COMMIT aaaaaaa revisado del todo", rev[1]]).motivo, "sin «COMMIT … revisado» para aaaaaaa");
  assert.equal(valido([]).motivo, "sin «COMMIT … revisado» para aaaaaaa, bbbbbbb");
  // un prefijo que casa con dos commits del tramo no acredita a ninguno
  const [A1, A2] = ["aaaaaaa1", "aaaaaaa2"].map((p) => p.padEnd(40, "0"));
  assert.equal(valido(["COMMIT aaaaaaa revisado"], undefined, [A1, A2]).motivo, "sin «COMMIT … revisado» para aaaaaaa, aaaaaaa");
  assert.equal(valido(["COMMIT aaaaaaa1 revisado", "COMMIT aaaaaaa2 revisado"], undefined, [A1, A2]).valido, true);
  // cualquier P<n> fuera de la forma exacta de hallazgo o del VEREDICTO falla cerrado (P1-1 de la revisora)
  assert.match(valido([...rev, "Esto no es - P1 | aaaaaaa | a.ts:1 | nada"]).motivo, /^hallazgo mal formado: Esto no es/);
  assert.match(valido([...rev, "-P1 | aaaaaaa | a.ts:1 | grave"]).motivo, /^hallazgo mal formado: -P1/);
  assert.equal(valido([...rev, `- P3 ${"x".repeat(200)}`], "P1=0 P2=0 P3=1").motivo, `hallazgo mal formado: - P3 ${"x".repeat(115)}`);
  // la ubicación y el resumen se recortan
  assert.deepEqual(valido([...rev, "- P2 | aaaaaaa | a.ts:1   | resumen"], "P1=0 P2=1 P3=0").hallazgos,
    [{ nivel: "P2", commit: A, ubicacion: "a.ts:1", resumen: "resumen" }]);
  // el recuento se compara nivel a nivel, también P3
  assert.equal(valido(rev, "P1=0 P2=0 P3=1").motivo,
    "el VEREDICTO (P1=0 P2=0 P3=1) no casa con los hallazgos (P1=0 P2=0 P3=0)");
  assert.deepEqual(valido(["no"], undefined), { valido: false, motivo: "sin «COMMIT … revisado» para aaaaaaa, bbbbbbb", hallazgos: [], veredicto: null });
});

test("diaria: un dictamen que no casa nunca es válido y no devuelve hallazgos", () => {
  const meta = { version: 1, desde: C, hasta: B, commits: [A, B], modelUsage: { [OPUS]: { outputTokens: 5 } }, sha256Texto: "h", motivo: null };
  const contexto = { marca: C, pendientes: [A, B], hastaEnHead: true, sha256Texto: "h" };
  assert.deepEqual(verificarDictamen(meta, "sin veredicto", contexto), { valido: false, motivo: "sin veredicto en la última línea", hallazgos: [] });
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

test("diaria: un P1 escrito de otra forma no deja pasar el dictamen (P1-1 de la revisora)", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  for (const linea of ["Hallazgo P1: aaaaaaa src/x.ts:3 filtra secretos", "**P1** | aaaaaaa | src/x.ts:3 | filtra secretos",
    "1. P1 | aaaaaaa | src/x.ts:3 | filtra secretos", "No hay ningún P2 en este tramo.", "Severidad (P3): menor"]) {
    const r = leerDictamen(texto([...rev, linea], "P1=0 P2=0 P3=0"), [A, B]);
    assert.equal(r.valido, false, linea);
    assert.equal(r.motivo, `hallazgo mal formado: ${linea}`);
  }
  // «P10» o «AP1» no son niveles
  assert.equal(leerDictamen(texto([...rev, "El apartado P10 y la clave AP1 no son hallazgos."], "P1=0 P2=0 P3=0"), [A, B]).valido, true);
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

test("diaria: la instrucción prohíbe escribir P1, P2 o P3 fuera de las líneas de hallazgo", () => {
  const i = instruccionDiaria({ repo: "/r", desde: A, hasta: B, anexos: ["anexos/a.patch"] });
  assert.match(i, /No escribas P1, P2\s+ni P3 en ninguna otra línea/);
  assert.match(i, /Cita cada\s+commit por su sha7 y, si un commit nombra niveles o tarjetas como «P2-1» o «P1-SSOC», descríbelos con palabras/);
});

test("diaria: un nivel escrito con minúscula, espacio, guion, ancho completo o letra cirílica también falla cerrado", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  for (const linea of ["hallazgo p1: aaaaaaa src/x.ts:3 filtra secretos", "Prioridad P 1: filtra secretos", "P-1: filtra secretos",
    "Ｐ1: filtra secretos", "Р1: filtra secretos", "Ρ2 (griega): menor"]) {
    const r = leerDictamen(texto([...rev, linea], "P1=0 P2=0 P3=0"), [A, B]);
    assert.equal(r.valido, false, linea);
    assert.equal(r.motivo, `hallazgo mal formado: ${linea}`);
  }
  // un nombre de archivo o una palabra con p y cifra pegadas no es un nivel
  assert.equal(leerDictamen(texto([...rev, "Revisé app1.ts y el paso p10 sin novedad."], "P1=0 P2=0 P3=0"), [A, B]).valido, true);
});

test("diaria: debe haber exactamente una línea VEREDICTO, la última", () => {
  const rev = ["COMMIT aaaaaaa revisado", "COMMIT bbbbbbb revisado"];
  const dos = leerDictamen(texto([...rev, "VEREDICTO: P1=1 P2=0 P3=0", "Explicación."], "P1=0 P2=0 P3=0"), [A, B]);
  assert.deepEqual([dos.valido, dos.motivo], [false, "hay más de una línea VEREDICTO"]);
  const malFormada = leerDictamen(texto([...rev, "veredicto: todo bien"], "P1=0 P2=0 P3=0"), [A, B]);
  assert.deepEqual([malFormada.valido, malFormada.motivo], [false, "hay más de una línea VEREDICTO"]);
  assert.equal(leerDictamen(texto(rev, "P1=0 P2=0 P3=0"), [A, B]).valido, true);
  // «veredicto» a mitad de una frase no es una línea VEREDICTO
  assert.equal(leerDictamen(texto([...rev, "Mi veredicto se apoya en los anexos."], "P1=0 P2=0 P3=0"), [A, B]).valido, true);
});
