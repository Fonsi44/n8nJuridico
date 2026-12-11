import { test } from "node:test";
import assert from "node:assert/strict";
import { problemaMensaje, archivosGrandes, motivoGitPeligroso, faltaDocumentacion, motivoCierre, regeneraIndice, respuestaInicio } from "./ganchos.mjs";

test("acepta los formatos reales del repo y del plan", () => {
  for (const m of ["fix(codex): lanzar recoge el diff", "docs: segundo cerebro", "feat(llm): proveedores",
    "feat(eval): abogado determinista", "T01-ESQUELETO: esqueleto Next.js", "T01-ESQUELETOB: arreglos",
    "chore: esqueleto Next.js + tipos del dominio\n\nPor qué: …\n# comentario de git"]) {
    assert.equal(problemaMensaje(m), null, m);
  }
});

test("rechaza un asunto sin prefijo, con tipo desconocido o sin resumen", () => {
  for (const m of ["arreglos varios", "wip: cosas", "feat:", "feat:sin espacio", "t01-esqueleto: minúsculas", "", "# solo comentario"]) {
    assert.match(problemaMensaje(m) ?? "", /<TARJETA\|tipo>/, JSON.stringify(m));
  }
});

test("señala los archivos de más de 1 MiB", () => {
  const MiB = 1024 * 1024;
  assert.deepEqual(archivosGrandes([{ ruta: "a", bytes: MiB }, { ruta: "b", bytes: MiB + 1 }], MiB), ["b (1.0 MiB)"]);
});

test("bloquea reset --hard, push forzado y saltarse los ganchos, con el flag donde esté", () => {
  for (const c of ["git reset --hard", "git reset --hard HEAD~1", "git -C ../wt reset --hard main",
    "git push --force", "git push origin main -f", "git push --force-with-lease origin x", "git push -uf origin x",
    "git commit -m x --no-verify", "git commit -n -m x", "git commit -anm x", "git push --no-verify",
    "cd x && git reset --hard", "git status; git commit --no-verify -m y", "git merge --no-verify codex/x"]) {
    assert.ok(motivoGitPeligroso(c), c);
  }
});

test("deja pasar el uso normal, aunque el mensaje mencione los flags", () => {
  for (const c of ["git reset --soft HEAD~1", "git push origin main", "git push -u origin main",
    "git commit -m \"nunca --no-verify ni -n\"", "git log --oneline -n 5", "git status",
    "echo git reset --hard", "git merge --ff-only codex/x", "git commit -m 'reset --hard prohibido'"]) {
    assert.equal(motivoGitPeligroso(c), null, c);
  }
});

test("D21: tocar una herramienta, un gancho o la config de agentes exige tocar su documentación", () => {
  assert.equal(faltaDocumentacion(["herramientas/codex.mjs"]), true);
  assert.equal(faltaDocumentacion([".githooks/pre-commit", ".claude/settings.json"]), true);
  assert.equal(faltaDocumentacion(["herramientas/codex.mjs", "docs/conocimiento/paginas/encargos-codex.md"]), false);
  assert.equal(faltaDocumentacion(["herramientas/lib/codex.test.mjs"]), false);   // solo tests: no cambia el uso
  assert.equal(faltaDocumentacion(["src/domain/types.ts", "package.json"]), false);
  assert.equal(faltaDocumentacion([".agents/skills/x/SKILL.md"]), true);
  assert.equal(faltaDocumentacion([]), false);
});

test("D21: el cierre se bloquea por cambios sin documentar o lint roto, una sola vez", () => {
  assert.equal(motivoCierre({ rutas: [], lintOk: true, yaBloqueado: false }), null);
  assert.match(motivoCierre({ rutas: [".codex/config.toml"], lintOk: true, yaBloqueado: false }), /documentación/);
  assert.match(motivoCierre({ rutas: [], lintOk: false, yaBloqueado: false }), /saber\.mjs lint/);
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
