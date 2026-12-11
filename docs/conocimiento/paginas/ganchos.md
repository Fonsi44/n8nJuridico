---
titulo: Ganchos de git y de Claude Code
fuentes: [lefthook.yml, commitlint.config.mjs, herramientas/verificar.mjs, herramientas/gancho.mjs, herramientas/lib/ganchos.mjs, .claude/settings.json, .github/workflows/verificar.yml]
actualizado: 2026-12-11
---

Lo que debe cumplirse siempre se comprueba aquí. Cada regla es una función pura con su test en
`herramientas/lib/` (`ganchos.mjs`, `salud.mjs`, `limites.mjs`).

## git (lefthook, `lefthook.yml`; nunca `--no-verify` ni `LEFTHOOK=0`)
- Instalar en cada clon: `pnpm exec lefthook install`. El postinstall de lefthook está denegado en
  `pnpm-workspace.yaml` (`allowBuilds`) para que no toque los ganchos sin avisar.
- **pre-commit** → `verificar.mjs commit`:
  - tests de herramientas, `saber lint`, gitleaks sobre lo preparado y tope de 1 MiB;
  - documentación acoplada (D21): si el commit toca `herramientas/`, `lefthook.yml`, `commitlint.config.mjs`,
    `.claude/`, `.codex/`, `.github/` o `.agents/` (salvo tests), tiene que tocar `docs/` o CLAUDE.md;
  - sobre lo preparado que les toca: actionlint (workflows), lychee `--offline` (enlaces de los `.md`) y
    osv-scanner (si cambia `pnpm-lock.yaml`).
- **commit-msg** → commitlint (`config-conventional` con nuestros tipos; un asunto de tarjeta `T01-…: …` se acepta).
- **pre-push** y **CI** → `verificar.mjs todo`: lo mismo sobre todo el repo, gitleaks sobre toda la historia y
  `pnpm verificar` (ver [[calidad]]).
- **pre-commit**, además: `pjm precheck --level warn` (solo avisa de fallos ya vistos en esos archivos).
- **post-commit / post-merge** → captura de eventos de projectmem y grafo de graphify, en segundo plano.
  Los ganchos que instaló `pjm init` en `.git/hooks` nunca llegaron a ejecutarse (había `core.hooksPath`);
  ahora van en `lefthook.yml` y los `.old` se pueden borrar.

## Claude Code (`.claude/settings.json` → `node herramientas/gancho.mjs <evento>`)
- **inicio** (SessionStart): salud y versión de context-mode (solo habla si algo falla; ver [[herramientas-contexto]])
  y `pjm brief` al contexto, en lugar de `start_session` del MCP (D22).
- **bash** (PreToolUse): deniega `reset --hard`, el push forzado, `--no-verify` y `commit -n`, aunque el flag
  esté en medio y en modo bypass (D18). Las reglas `deny` solo casan por prefijo; este gancho cubre el resto.
- **edicion** (PostToolUse Edit|Write): si cambia una página de `docs/conocimiento/paginas/`, regenera el índice.
- **cierre** (Stop): no deja cerrar si hay cambios sin comitear en lo acoplado sin su documentación, o si
  `saber lint` falla. Bloquea una sola vez (`stop_hook_active`) para no entrar en bucle.

La CI descarga sus binarios en `$RUNNER_TEMP`: dentro del repo, la comprobación de estructura (D26) los rechaza.

Probar un gancho: `echo '<json>' | node herramientas/gancho.mjs <evento>`; después, un intento real.
