// NUEVO-PORQUE: comprobar la selección y el aviso por sesión sin consultar projectmem real.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const codex = ["herramientas/codex.mjs", "herramientas/lib/codex.mjs"];
const nota = (id, location = codex[0]) => ({
  id, location, type: "note", summary: "Regenerar la tabla", timestamp: "2026-12-10",
});
const bash = (command) => ({ tool_name: "Bash", tool_input: { command } });

test("el aviso se comparte entre bash y herramienta y se renueva en otra sesión", (t) => {
  const base = path.resolve(import.meta.dirname, "../../tmp_codex/salidas");
  mkdirSync(base, { recursive: true });
  const dir = mkdtempSync(path.join(base, "lecciones-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const cli = path.join(dir, "herramientas");
  mkdirSync(cli);
  cpSync(path.join(import.meta.dirname, "../gancho.mjs"), path.join(cli, "gancho.mjs"));
  cpSync(import.meta.dirname, path.join(cli, "lib"), { recursive: true });
  const transcript_path = path.join(dir, "sesion.jsonl");
  writeFileSync(transcript_path, "");
  function ejecutar(accion, session_id) {
    const r = spawnSync(process.execPath, ["herramientas/gancho.mjs", accion], {
      env: { ...process.env, HOME: dir }, cwd: dir, encoding: "utf8",
      input: JSON.stringify({ ...bash("node herramientas/codex.mjs integrar X"), session_id, transcript_path }),
    });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : "";
  }
  assert.doesNotMatch(ejecutar("bash", "a"), /Lecciones/);
  mkdirSync(path.join(dir, ".projectmem"));
  writeFileSync(path.join(dir, ".projectmem/events.jsonl"), JSON.stringify(nota("uno")));
  assert.match(ejecutar("bash", "a"), /Lecciones de projectmem para herramientas\/codex\.mjs.*:[\s\S]*Regenerar la tabla/);
  assert.doesNotMatch(ejecutar("herramienta", "a"), /Regenerar/);
  assert.match(ejecutar("herramienta", "b"), /Regenerar/);
  const resumen = { type: "user", message: { content: "This session is being continued from a previous conversation…" } };
  writeFileSync(transcript_path, JSON.stringify(resumen));
  assert.match(ejecutar("herramienta", "a"), /Regenerar/);
  assert.doesNotMatch(ejecutar("bash", "a"), /Regenerar/);
  writeFileSync(transcript_path, [resumen, resumen].map(r => JSON.stringify(r)).join("\n"));
  assert.match(ejecutar("bash", "a"), /Regenerar/);
});

import { leccionesPara, rutasDeAccion } from "./lecciones.mjs";

test("filtra por ubicación, cierre, tipo y vistas y ordena por fecha", () => {
  const abierta = { ...nota("abierta"), type: "issue", issue_id: "0023", timestamp: "2026-12-11" };
  const filas = [
    nota("exacta"), { ...abierta, id: "cerrada", issue_id: "0020" },
    { type: "fix", issue_id: "0020" }, abierta, nota("vista"),
    { ...nota("linea", codex[1] + ":42"), timestamp: "2026-12-12" },
    { ...nota("otra"), type: "decision" }, nota("distinta", codex[0] + ".bak"),
  ].map(JSON.stringify);
  filas.push("{");
  assert.deepEqual(leccionesPara(filas, codex, { vistas: new Set(["vista"]) }), [
    { id: "linea", tipo: "note", texto: "Regenerar la tabla" },
    { id: "abierta", tipo: "issue", texto: "Regenerar la tabla" },
    { id: "exacta", tipo: "note", texto: "Regenerar la tabla" },
  ]);
  assert.deepEqual(leccionesPara(filas, ["otra"]), []);
});

test("aplica el límite después de quitar vistas y recorta sin partir caracteres", () => {
  const filas = Array.from({ length: 7 }, (_, i) =>
    JSON.stringify({ ...nota(String(i)), summary: "📌".repeat(241) }));
  const resultado = leccionesPara(filas, codex, { vistas: new Set(["0"]) });
  assert.equal(resultado.length, 5);
  assert.equal(resultado[0].texto, "📌".repeat(240));
  assert.equal(leccionesPara(filas, codex, { maximo: 2 }).length, 2);
});

test("ediciones relativas y absolutas dentro del repo", () => {
  for (const tool_name of ["Edit", "Write", "MultiEdit"]) {
    assert.deepEqual(rutasDeAccion({ tool_name, cwd: "/repo", tool_input: { file_path: "/repo/src/a.ts" } }), ["src/a.ts"]);
  }
  assert.deepEqual(rutasDeAccion({ tool_name: "NotebookEdit", tool_input: { notebook_path: "./a.ipynb" } }), ["a.ipynb"]);
  assert.deepEqual(rutasDeAccion({ tool_name: "Edit", tool_input: { file_path: "../otro" } }), []);
});

test("órdenes de Bash y ctx_execute en shell", () => {
  assert.deepEqual(rutasDeAccion(bash("node herramientas/codex.mjs integrar X")), codex);
  const auditoria = [...codex, "herramientas/lib/auditoria.mjs"];
  assert.deepEqual(rutasDeAccion(bash("node herramientas/codex.mjs auditado X")), auditoria);
  const code = "node herramientas/codex.mjs auditar";
  for (const tool_name of ["ctx_execute", "mcp__context_mode__ctx_execute"]) {
    assert.deepEqual(rutasDeAccion({ tool_name, tool_input: { language: "shell", code } }), auditoria);
    assert.deepEqual(rutasDeAccion({ tool_name, tool_input: { language: "javascript", code } }), []);
  }
  assert.deepEqual(rutasDeAccion(bash('git commit -m "cambio"')), ["commitlint.config.mjs"]);
  for (const cmd of ["git status", "echo git commit", "node herramientas/codex.mjs"]) {
    assert.deepEqual(rutasDeAccion(bash(cmd)), []);
  }
});
