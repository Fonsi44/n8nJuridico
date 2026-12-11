---
titulo: Ganchos de git y de Claude Code
fuentes: [.githooks/pre-commit, .githooks/commit-msg, .githooks/pre-push, herramientas/verificar.mjs, herramientas/gancho.mjs, herramientas/lib/ganchos.mjs, .claude/settings.json, .github/workflows/verificar.yml]
actualizado: 2026-12-11
---

Lo que debe cumplirse siempre se comprueba aquí. Cada regla es una función pura con su test en
`herramientas/lib/` (`ganchos.mjs`, `salud.mjs`, `limites.mjs`).

## git (`core.hooksPath=.githooks`; nunca `--no-verify`)
- **pre-commit** → `verificar.mjs commit`. Ejecuta los tests de herramientas, `saber lint`, gitleaks sobre lo
  preparado y el tope de 1 MiB por archivo. Además, si el commit toca `herramientas/`, `.githooks/`, `.claude/`,
  `.codex/` o `.github/` (salvo tests), tiene que tocar `docs/` o CLAUDE.md (D21).
- **commit-msg** → asunto `<TARJETA|tipo>(ámbito opcional): resumen` (D19).
- **pre-push** y **CI** → `verificar.mjs todo`: gitleaks sobre toda la historia y `pnpm verificar`.
- **post-commit / post-merge** → regeneran el grafo de graphify.

## Claude Code (`.claude/settings.json` → `node herramientas/gancho.mjs <evento>`)
- **inicio** (SessionStart): salud y versión de context-mode (solo habla si algo falla; ver [[herramientas-contexto]])
  y `pjm brief` al contexto, en lugar de `start_session` del MCP (D22).
- **bash** (PreToolUse): deniega `reset --hard`, el push forzado, `--no-verify` y `commit -n`, aunque el flag
  esté en medio y en modo bypass (D18). Las reglas `deny` solo casan por prefijo; este gancho cubre el resto.
- **edicion** (PostToolUse Edit|Write): si cambia una página de `docs/conocimiento/paginas/`, regenera el índice.
- **cierre** (Stop): no deja cerrar si hay cambios sin comitear en lo acoplado sin su documentación, o si
  `saber lint` falla. Bloquea una sola vez (`stop_hook_active`) para no entrar en bucle.

Probar un gancho: `echo '<json>' | node herramientas/gancho.mjs <evento>`; después, un intento real.
