# projectmem - n8nJuridico

_Last updated: 2026-12-11_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- No issues logged yet.

## Decisions
- Orquestación B: todo en TypeScript + Next.js (sin n8n, por la licencia y la testeabilidad). v1 en local, Haiku con tope de 5 €, DGT vía HTML con art. 8 Ley 37/2007, TC vía BOE. Spec: docs/superpowers/specs/2026-12-11-chat-juridico-design.md
- Producción: Haiku 5.5 redacta con Sonnet 5.5 como advisor (beta advisor-tool-2026-03-01, max_uses acotado, contado en llm_spend). Se usan prompt caching (prefijo estable ≥512 tok), Batches (-50%) solo para evaluador y pre-calentado, structured outputs para el plan; Workbench solo para afinar... [src/llm/]
- Documentación en docs/ (README mapa, DECISIONES.md, GLOSARIO, conocimiento/paginas con frontmatter y lint) y encargos a Codex con herramientas/codex.mjs (plugin oficial, worktree por tarjeta, recibo en docs/encargos/RECIBOS, broker apagado). Herramientas en .mjs sin dependencias. [docs/, herramientas/]
- D14/D15: context-mode 2.2.12 y graphify 0.9.114 configurados (.graphifyrc presupuesto 800/2, .graphifyignore; graphify solo para callers). Ganchos .githooks (core.hooksPath): pre-commit tests+lint docs, post-commit/merge regeneran grafo. [.githooks/, .graphifyrc]
- D6: el Plan 1 cubre solo el BOE de punta a punta; EUR-Lex, DGT y TC van al Plan 2 (propietario, 2026-12-11).
- D10: docs/ es solo memoria del desarrollo; el chat nunca responde desde ella, solo con evidencia oficial verificada en el momento (propietario).
- D16: repositorio privado en GitHub como copia remota y CI; la CI ejecuta la misma verificación que el pre-push (propietario).
- D17: los encargos a Codex usan un perfil que solo carga los MCP context-mode y projectmem (propietario). [herramientas/codex.mjs]
- D18: .claude/settings.json del proyecto deniega git reset --hard, git push --force y --no-verify (propietario). [.claude/settings.json]

## Notes
- docs: diseño aprobado del chat jurídico v1
- gotcha: el companion de Codex (task --write) no permite desactivar los MCP de ~/.codex/config.toml (computer-use, chrome, higgsfield…); corpushonduras solo los anula por codex exec con -c. Pendiente si molesta. [herramientas/codex.mjs]

## Key files
- `herramientas/codex.mjs`
- `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`
- `PROMPT_inicio.md`
- `Next.js`
- `src/llm/`
- `DECISIONES.md`
- `docs/, herramientas/`
- `/.codex/config.toml`
- `herramientas/lib/codex.test.mjs`
- `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`
- `herramientas/lib/codex.mjs`
- `docs/conocimiento/paginas/encargos-codex.md`
- `docs/conocimiento/paginas/errores/codex-broker-vivo.md`
- `.githooks/, .graphifyrc`
- `.claude/settings.json`

## Open questions
- None logged yet.
