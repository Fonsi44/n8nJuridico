import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { auditoriaAbierta, archivosGrandes, motivoGitPeligroso, faltaDocumentacion, motivoCierre, ramasEnCurso, regeneraIndice, respuestaInicio, estadoTrabajo } from "./ganchos.mjs";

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
    planActivo: "- [ ] T12-JUEZC (en curso)",
  });
  assert.match(texto, /En curso: codex\/juezc/);
  assert.match(texto, /Por auditar \(terminados sin REVISION\.md\): 20261211_T12-BATERIA/);
  assert.doesNotMatch(texto, /Por auditar.*T09/);
  assert.match(texto, /8c971bc docs: estado/);
  assert.match(texto, /T12-JUEZC \(en curso\)/);
});

test("sin encargos ni pendientes lo dice en una línea", () => {
  const texto = estadoTrabajo({ worktrees: "worktree /r\nbranch refs/heads/main\n", recibos: [], commits: "", planActivo: "" });
  assert.match(texto, /En curso: ninguno/);
  assert.match(texto, /Por auditar \(terminados sin REVISION\.md\): ninguno/);
});

test("Stop avisa de la auditoría D33 una sola vez", () => {
  const estado = { rutas: [], lintOk: true, pendientes: 2 };
  assert.match(motivoCierre({ ...estado, encargosEnCurso: 0 }).reason, /hay 2 commits de Claude sin auditar por Codex \(D33\): node herramientas\/codex.mjs auditar/);
  assert.equal(motivoCierre({ ...estado, yaBloqueado: true }), null);
  assert.equal(motivoCierre({ ...estado, pendientes: 0 }), null);
});

test("Stop informa de los commits pendientes si hay encargos y mantiene los otros bloqueos", () => {
  fc.assert(fc.property(fc.integer({ min: 1 }), fc.integer({ min: 1 }), (pendientes, encargosEnCurso) => {
    const estado = { rutas: [], lintOk: true, pendientes, encargosEnCurso };
    assert.deepEqual(motivoCierre(estado), {
      systemMessage: `Hay ${pendientes} commits de Claude sin auditar por Codex (D33) y ${encargosEnCurso} encargos en curso.`,
    });
    assert.match(motivoCierre({ ...estado, lintOk: false }).reason, /saber\.mjs lint/);
    assert.match(motivoCierre({ ...estado, rutas: [".codex/config.toml"] }).reason, /documentación/);
    assert.equal(motivoCierre({ ...estado, pendientes: 0 }), null);
    assert.equal(motivoCierre({ ...estado, yaBloqueado: true }), null);
  }));
});

test("el estado cuenta la auditoría activa y excluye el worktree de T16 revisado", () => {
  const worktrees = ["auditoria", "a01-auditoria", "gancho"].map((slug) =>
    `worktree /r-wt-${slug}\nbranch refs/heads/codex/${slug}\n`).join("\n");
  const recibos = [
    { nombre: "20261211_T16-AUDITORIA", rama: "codex/auditoria", meta: true, revision: true },
    { nombre: "20261211_A01-AUDITORIA", rama: "codex/a01-auditoria", meta: false, revision: false },
  ];
  assert.match(estadoTrabajo({ worktrees, recibos, commits: "", planActivo: "" }),
    /^En curso: codex\/a01-auditoria, codex\/gancho$/m);
});


test("Stop bloquea con auditoría pendiente si el encargo ya tiene META y espera revisión", () => {
  const encargosEnCurso = ramasEnCurso({
    worktrees: "branch refs/heads/codex/prueba\n",
    recibos: [{ rama: "codex/prueba", meta: true, revision: false }],
  }).length;
  assert.match(motivoCierre({ rutas: [], lintOk: true, pendientes: 1, encargosEnCurso }).reason ?? "",
    /sin auditar por Codex/);
});

test("D33 avisa del dictamen abierto sin pedir otra auditoría y conserva los bloqueos", () => {
  const estado = { rutas: [], lintOk: true, pendientes: 3, encargosEnCurso: 0, auditoriaAbierta: "20261213_A11-AUDITORIA" };
  assert.deepEqual(motivoCierre(estado), {
    systemMessage: "Hay 3 commits de Claude sin auditar por Codex (D33); la auditoría 20261213_A11-AUDITORIA tiene dictamen sin REVISION.md: revísala o reábrela antes de lanzar otra.",
  });
  assert.equal(motivoCierre({ ...estado, auditoriaAbierta: null }).decision, "block");
  assert.match(motivoCierre({ ...estado, lintOk: false }).reason, /saber\.mjs lint/);
  assert.match(motivoCierre({ ...estado, rutas: [".codex/config.toml"] }).reason, /documentación/);
  assert.equal(motivoCierre({ ...estado, pendientes: 0 }), null);
});

test("auditoriaAbierta elige por nombre el último dictamen D33 sin revisión", () => {
  const a10 = { nombre: "20261212_A10-AUDITORIA", meta: true, revision: true };
  const a11 = { nombre: "20261213_A11-AUDITORIA", meta: true, revision: false };
  assert.equal(auditoriaAbierta([a10, a11]), a11.nombre);
  assert.equal(auditoriaAbierta([a11, { ...a10, revision: false }]), a11.nombre);
  assert.equal(auditoriaAbierta([{ ...a10, nombre: a10.nombre + "-WEB", revision: false }]), null);
  assert.equal(auditoriaAbierta([{ ...a11, meta: false }]), null);
  assert.equal(auditoriaAbierta([a10, { ...a11, revision: true }]), null);
});
