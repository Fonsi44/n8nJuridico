#!/usr/bin/env node
// NUEVO-PORQUE: gancho PreToolUse de Claude Code (D18). Las reglas deny solo casan por prefijo;
// esto ve el flag en cualquier posición y deniega también en modo bypass.
import { motivoGitPeligroso } from "./lib/ganchos.mjs";

let entrada = "";
for await (const trozo of process.stdin) entrada += trozo;
const motivo = motivoGitPeligroso(JSON.parse(entrada).tool_input?.command ?? "");
if (motivo) {
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse",
    permissionDecision: "deny", permissionDecisionReason: `Bloqueado: ${motivo}.` } }));
}
