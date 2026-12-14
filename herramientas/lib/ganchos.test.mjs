import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { archivosGrandes, motivoGitPeligroso, faltaDocumentacion, motivoCierre, ramasEnCurso, regeneraIndice, respuestaInicio, estadoTrabajo } from "./ganchos.mjs";

test("señala los archivos de más de 1 MiB", () => {
  const MiB = 1024 * 1024;
  assert.deepEqual(archivosGrandes([{ ruta: "a", bytes: MiB }, { ruta: "b", bytes: MiB + 1 }], MiB), ["b (1.0 MiB)"]);
});

test("bloquea reset --hard, push forzado y saltarse los ganchos, con el flag donde esté", () => {
  for (const c of ["git reset --hard", "git reset --hard HEAD~1", "git -C ../wt reset --hard main",
    "git push --force", "git push origin main -f", "git push --force-with-lease origin x", "git push -uf origin x",
    "git commit -m x --no-verify", "git commit -n -m x", "git commit -anm x", "git push --no-verify",
    "cd x && git reset --hard", "git status; git commit --no-verify -m y", "git merge --no-verify codex/x",
    "LEFTHOOK=0 git commit -m x", "LEFTHOOK=false git push", "env LEFTHOOK=0 git push", "export LEFTHOOK=0"]) {
    assert.ok(motivoGitPeligroso(c), c);
  }
});

test("D18 reconoce git tras asignaciones de entorno, env, envoltorios, rutas y subcapas (A16-03)", () => {
  for (const c of ["LANG=C git reset --hard", "LC_ALL=C GIT_PAGER=cat git commit --no-verify -m x",
    "env LANG=C git push --force", "env -i PATH=/usr/bin git reset --hard", "env -u HOME git commit -n -m x",
    "command git reset --hard", "exec git push -f", "nohup git push --force", "time git reset --hard",
    "/usr/bin/git reset --hard", "(git reset --hard)", "{ git push --force; }", "cd x && LANG=C git reset --hard",
    "A='con espacio' git reset --hard"]) {
    assert.ok(motivoGitPeligroso(c), c);
  }
  for (const c of ["LANG=C git status", "env -i PATH=/usr/bin git log -n 3", "command git push origin main",
    "(git status)", "LANG=C echo git reset --hard"]) {
    assert.equal(motivoGitPeligroso(c), null, c);
  }
});

test("deja pasar el uso normal, aunque el mensaje mencione los flags", () => {
  for (const c of ["git reset --soft HEAD~1", "git push origin main", "git push -u origin main",
    "git commit -m \"nunca --no-verify ni -n\"", "git log --oneline -n 5", "git status",
    "echo git reset --hard", "git merge --ff-only codex/x", "git commit -m 'reset --hard prohibido'",
    "cat > a.yml <<'EOF'\n# Nunca --no-verify ni LEFTHOOK=0 (D18).\nEOF", "echo usa LEFTHOOK=1 git commit"]) {
    assert.equal(motivoGitPeligroso(c), null, c);
  }
});

test("D21: tocar una herramienta, un gancho o la config de agentes exige tocar su documentación", () => {
  assert.equal(faltaDocumentacion(["herramientas/codex.mjs"]), true);
  assert.equal(faltaDocumentacion(["lefthook.yml", ".claude/settings.json"]), true);
  assert.equal(faltaDocumentacion(["herramientas/codex.mjs", "docs/conocimiento/paginas/encargos-codex.md"]), false);
  assert.equal(faltaDocumentacion(["herramientas/lib/codex.test.mjs"]), false);   // solo tests: no cambia el uso
  assert.equal(faltaDocumentacion(["src/domain/types.ts", "package.json"]), false);
  assert.equal(faltaDocumentacion([".agents/skills/x/SKILL.md"]), true);
  assert.equal(faltaDocumentacion([]), false);
});

test("D21: el cierre se bloquea por cambios sin documentar o lint roto, una sola vez", () => {
  assert.equal(motivoCierre({ rutas: [], lintOk: true, yaBloqueado: false }), null);
  assert.match(motivoCierre({ rutas: [".codex/config.toml"], lintOk: true, yaBloqueado: false }).reason, /documentación/);
  assert.match(motivoCierre({ rutas: [], lintOk: false, yaBloqueado: false }).reason, /saber\.mjs lint/);
  assert.equal(motivoCierre({ rutas: [".codex/config.toml"], lintOk: false, yaBloqueado: true }), null);
});

test("D21: editar una página del conocimiento regenera el índice", () => {
  assert.equal(regeneraIndice("/r/docs/conocimiento/paginas/boe-api.md", "/r"), true);
  assert.equal(regeneraIndice("/r/docs/conocimiento/paginas/errores/x.md", "/r"), true);
  assert.equal(regeneraIndice("/r/docs/DECISIONES.md", "/r"), false);
  assert.equal(regeneraIndice("/otro/docs/conocimiento/paginas/a.md", "/r"), false);
});

test("D22: el inicio inyecta pjm brief en el contexto y enseña al usuario solo los avisos", () => {
  const sano = respuestaInicio({ avisos: [], brief: "projectmem brief — x" });
  assert.equal(sano.systemMessage, undefined);
  assert.match(sano.hookSpecificOutput.additionalContext, /projectmem brief — x/);
  const malo = respuestaInicio({ avisos: ["context-mode: CLI vieja"], brief: null });
  assert.equal(malo.systemMessage, "context-mode: CLI vieja");
  assert.match(malo.hookSpecificOutput.additionalContext, /pjm brief no respondió/);
});


test("tras una compactación, el estado del trabajo sale del repo: encargos en curso, por auditar, commits y plan", () => {
  const texto = estadoTrabajo({
    worktrees: "worktree /r\nbranch refs/heads/main\n\nworktree /r-wt-juezc\nbranch refs/heads/codex/juezc\n",
    recibos: [
      { nombre: "20261211_T09-X", meta: true, revision: true },
      { nombre: "20261211_T12-JUEZC", meta: false, revision: false },
      { nombre: "20261211_T12-BATERIA", meta: true, revision: false },
    ],
    commits: "8c971bc docs: estado\n0e9e814 feat: cableado",
    planActivo: "### Plan 1 — Juez\n- [ ] T12-JUEZC (en curso)",
  });
  assert.match(texto, /En curso: codex\/juezc/);
  assert.match(texto, /Por auditar \(terminados sin REVISION\.md\): 20261211_T12-BATERIA/);
  assert.doesNotMatch(texto, /Por auditar.*T09/);
  assert.match(texto, /8c971bc docs: estado/);
  assert.match(texto, /Plan 1 — Juez: 1 pendiente/); // 14/12: el plan llega resumido
});

test("sin encargos ni pendientes lo dice en una línea", () => {
  const texto = estadoTrabajo({ worktrees: "worktree /r\nbranch refs/heads/main\n", recibos: [], commits: "", planActivo: "" });
  assert.match(texto, /En curso: ninguno/);
  assert.match(texto, /Por auditar \(terminados sin REVISION\.md\): ninguno/);
});

test("Stop guarda silencio en una tanda abierta hasta 50 pendientes, incluso sin encargos", () => {
  const estado = { rutas: [], lintOk: true, tandasSinCubrir: [] };
  for (const pendientes of [1, 50]) assert.equal(motivoCierre({ ...estado, pendientes }), null);
  assert.match(motivoCierre({ ...estado, pendientes: 51 }).reason, /codex.mjs auditar/);
});

test("D33 exige auditar al cerrar una tanda y respeta el bloqueo de integrar", () => {
  const estado = { rutas: [], lintOk: true, pendientes: 2, tandasSinCubrir: ["2"] };
  assert.match(motivoCierre(estado).reason, /codex.mjs auditar/);
  assert.equal(motivoCierre({ ...estado, pendientes: 0 }), null);
  assert.equal(motivoCierre({ ...estado, yaBloqueado: true }), null);
  fc.assert(fc.property(fc.integer({ min: 1 }), (pendientes) => {
    const integrando = { ...estado, pendientes, integrando: true };
    assert.equal(motivoCierre(integrando), null);
    assert.match(motivoCierre({ ...integrando, lintOk: false }).reason, /saber\.mjs lint/);
    assert.match(motivoCierre({ ...integrando, rutas: [".codex/config.toml"] }).reason, /documentación/);
  }));
});

test("el estado cuenta la auditoría activa y excluye el worktree de T16 revisado", () => {
  const worktrees = ["auditoria", "a01-auditoria", "gancho"].map((slug) =>
    `worktree /r-wt-${slug}\nbranch refs/heads/codex/${slug}\n`).join("\n");
  const recibos = [
    { nombre: "20261211_T16-AUDITORIA", rama: "codex/auditoria", meta: true, revision: true },
    { nombre: "20261211_A01-AUDITORIA", rama: "codex/a01-auditoria", meta: false, revision: false },
  ];
  assert.deepEqual(ramasEnCurso({ worktrees, recibos }), ["codex/a01-auditoria", "codex/gancho"]);
  assert.match(estadoTrabajo({ worktrees, recibos, commits: "", planActivo: "" }),
    /^En curso: codex\/a01-auditoria, codex\/gancho$/m);
});

test("un dictamen sin revisar no cubre la tanda ni cambia el límite de pendientes", () => {
  const estado = { rutas: [], lintOk: true, pendientes: 3, auditoriaAbierta: "20261213_A11-AUDITORIA" };
  assert.equal(motivoCierre(estado), null);
  assert.match(motivoCierre({ ...estado, tandasSinCubrir: ["1"] }).reason, /codex.mjs auditar/);
});

test("Codex recibe del brief solo avisos activos, incidencias abiertas y decisiones recientes (14/12)", async () => {
  const { briefCodex } = await import("./ganchos.mjs");
  const brief = [
    "projectmem brief — n8nJuridico", "────",
    "⚠ Active warnings", "   none — no failed attempts in 30 days",
    "⏳ Possibly stale", "   decision [evt_1] vieja", "   confirm, or retire",
    "📋 Open issues", "   #0121 A17-09 P3. Algo", "   #0122 P2. Otra",
    "🕑 Recent decisions", "   Propietario (14/12): una",
    "💡 Stack gotchas", "   openai:",
    "📈 Score  A (80/100)", "────",
  ].join("\n");
  const r = briefCodex(brief);
  assert.match(r, /#0121/);
  assert.match(r, /Propietario \(14\/12\): una/);
  assert.doesNotMatch(r, /Possibly stale|evt_1|Stack gotchas|Score|none — no failed/);
  assert.match(briefCodex(brief.replace("   none — no failed attempts in 30 days", "   fallo repetido en x")), /fallo repetido/);
  assert.equal(briefCodex(""), "");
});

test("Claude recibe al arrancar los planes resumidos: título, prioridad y tareas pendientes (14/12)", async () => {
  const { planResumido } = await import("./ganchos.mjs");
  const plan = [
    "### Plan 4 — Beta completa (propietario)", "", "«Quiero una beta…» texto largo", "- [ ] Segmento y marca",
    "- [x] hecha", "### Plan 2 — Corpus y chat", "**Prioridad única (propietario, 14/12):** demostrar el chat",
    "- [ ] #0009", "- [ ] P0 persistente", "**A. Cerrar**", "**G. Plan de empresa (en pausa por la prioridad única)**",
  ].join("\n");
  const r = planResumido(plan);
  assert.match(r, /Plan 4 — Beta completa.*1 pendiente/);
  assert.match(r, /Plan 2 — Corpus y chat.*2 pendientes/);
  assert.match(r, /Prioridad única \(propietario, 14\/12\)/);
  assert.doesNotMatch(r, /Quiero una beta|#0009|Cerrar|Plan de empresa/);
  assert.equal(planResumido(""), "");
});
