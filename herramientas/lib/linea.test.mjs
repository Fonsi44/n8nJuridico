import { test } from "node:test";
import assert from "node:assert/strict";
import { lineaEstado, ramaDeGit } from "./linea.mjs";

const sinColor = (t) => t.replace(/\x1b\[[0-9;]*m/g, "");
const ventana = { total_input_tokens: 118000, used_percentage: 11.8, context_window_size: 1000000,
  current_usage: { input_tokens: 2000, cache_creation_input_tokens: 6000, cache_read_input_tokens: 110000 } };

test("modelo, rama, commits sin subir, contexto y caché en una línea", () => {
  const t = sinColor(lineaEstado({ modelo: "Opus 5.5", rama: "main", adelante: 2, ventana }));
  assert.equal(t, "Opus 5.5 · main · 2 sin push · contexto 118k (12 % hasta compactar) · caché 93 % leída (110k leída, 6k escrita, 2k nueva)");
});

test("sin commits pendientes no se menciona el push; al 80 % avisa de la compactación", () => {
  const t = sinColor(lineaEstado({ modelo: "M", rama: "main", adelante: 0, ventana: { ...ventana, used_percentage: 85 } }));
  assert.doesNotMatch(t, /sin push/);
  assert.match(t, /85 % hasta compactar\) · compactación cerca/);
});

test("antes de la primera respuesta no hay datos de contexto ni de caché", () => {
  const t = sinColor(lineaEstado({ modelo: "M", rama: "main", adelante: 0, ventana: { total_input_tokens: 0, used_percentage: 0, current_usage: null } }));
  assert.equal(t, "M · main");
});

test("rama y commits por delante salen de git status --porcelain=v2 --branch", () => {
  assert.deepEqual(ramaDeGit("# branch.oid abc\n# branch.head main\n# branch.upstream origin/main\n# branch.ab +3 -0\n"), { rama: "main", adelante: 3 });
  assert.deepEqual(ramaDeGit("# branch.head codex/x\n"), { rama: "codex/x", adelante: 0 });
});
