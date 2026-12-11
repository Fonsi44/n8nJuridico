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
