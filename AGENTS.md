# AGENTS.md

Chat jurídico español verificable (TypeScript + Next.js). Diseño: `docs/superpowers/specs/`;
plan: `docs/superpowers/plans/`. Mapa de la documentación: `docs/README.md`.

## Si eres Codex ejecutando un encargo

- Trabajas en un worktree propio. Las reglas del encargo (cabecera de tu prompt) mandan:
  sin commits, solo los archivos permitidos, TDD, nada de más de 5 minutos, sin parar a preguntar.
- Lee las páginas de `docs/conocimiento/paginas/` que cite el encargo; no las reescribas salvo que el encargo lo pida.
- Resultado en `tmp_codex/RESULTADO.md` con los apartados Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas.
- Fuentes web: robots.txt y límites de uso; nunca saltes un 403 ni un CAPTCHA. Nada de APIs de pago.
- Escribe en español.

## projectmem por CLI (D22)

- Sin MCP. Memoria del proyecto, solo lectura y desde el repo principal (el worktree no tiene los eventos):
  `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `pjm search "<tema>"`, `pjm precheck <archivo>`.
- Lo que encuentres o decidas va a `tmp_codex/RESULTADO.md`; el coordinador lo registra.
- Salidas grandes a `tmp_codex/salidas/` y se leen con grep, head o tail.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
