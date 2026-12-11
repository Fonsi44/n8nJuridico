import { test } from "node:test";
import assert from "node:assert/strict";
import { problemaMensaje, archivosGrandes, motivoGitPeligroso } from "./ganchos.mjs";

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
