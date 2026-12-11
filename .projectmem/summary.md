# projectmem - n8nJuridico

_Last updated: 2026-12-11_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- No issues logged yet.

## Decisions
- Orquestación B: todo en TypeScript + Next.js (sin n8n, por la licencia y la testeabilidad). v1 en local, Haiku con tope de 5 €, DGT vía HTML con art. 8 Ley 37/2007, TC vía BOE. Spec: docs/superpowers/specs/2026-12-11-chat-juridico-design.md
- Producción: Haiku 5.5 redacta con Sonnet 5.5 como advisor (beta advisor-tool-2026-03-01, max_uses acotado, contado en llm_spend). Se usan prompt caching (prefijo estable ≥512 tok), Batches (-50%) solo para evaluador y pre-calentado, structured outputs para el plan; Workbench solo para afinar... [src/llm/]

## Notes
- docs: diseño aprobado del chat jurídico v1

## Key files
- `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`
- `PROMPT_inicio.md`
- `Next.js`
- `src/llm/`

## Open questions
- None logged yet.
