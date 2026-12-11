# n8nJuridico — plan

> Editable **intent** file: ideas + plans — what we *mean to do*.
> This is NOT the event log. `events.jsonl` -> `summary.md` records what
> *happened*; this file records what we *intend*. The AI reads it at
> session start and edits it directly (like `PROJECT_MAP.md`): add ideas
> and plans, check items off, move done work down to Shipped. Plans are
> never logged as events.

## Ideas
_Loose thoughts, not yet committed to._

## Active plans
_What we're working toward now. Use `- [ ]` / `- [x]` checklists._

Mejoras antes de la Tarea 2 (aprobadas el 2026-12-11):
- [x] D21: ganchos de context-mode (salud y versión al empezar, autoUpdate), puerta de docs en Stop, índice automático, docs acopladas en el commit
- [x] D22: Codex sin MCP (pjm y CLI de context-mode); Claude usa projectmem por `pjm`
- [x] D23: `--help` en las herramientas; skills del proyecto (encargo-codex, integrar-encargo, cierre-de-sesion); regla de skills en Codex y en los subagentes
- [x] D25: docs en estado actual, comprobado por el lint
- [x] D26: estructura del repo documentada y comprobada por el lint
- [x] Línea de estado como en corpushonduras: modelo, rama, sin push, contexto/umbral, ccusage y caché de prompt
- [x] Rama respaldo-antes-noreply borrada

## Next
_Queued, but not started._

- [ ] Chat de pruebas como artefacto de claude.ai (solo hasta tener el producto): comprobar el CORS de la API del BOE
  desde el navegador y las capacidades del artefacto (describe_capabilities); el núcleo puro (vigencia, citas y
  auditoría) se empaqueta en la página; el LLM, con la cuenta de cada probador; el propietario comparte el enlace.

- [ ] Al retomar el plan: adaptar spec y plan a D9/D12 (solo Haiku; sin LM Studio ni qwen; advisor apagado por defecto):
  Global Constraints, .env.example (T1 ya integrada), T7 (proveedores), T12 (evaluación) y spec §5.4/§10.

- [ ] D28: toda norma con su hook (como cli_reglas.py de corpushonduras): inventario de reglas de CLAUDE.md y de las CLIs, y un gancho por regla.
- [ ] Cola de trabajos pesados con margen del 15 % de CPU y memoria (como `lx.py pesado` de corpushonduras), adaptada a este repo.

- [x] T02 (Tarea 2 del plan, a4f2a32). Comprobar en su recibo lo que solo un encargo real puede probar:
  Codex arranca con 0 MCP por el app-server (META y log), descubre `.agents/skills` (RESULTADO
  «## Skills usadas») y `pjm brief` le funciona desde el sandbox apuntando al repo principal.
- [x] D13 y D14 fusionadas (DECISIONES en 23/30).

## Someday / maybe

## Shipped
_Move completed plans here so the top stays about the future._

- [x] Fase A (D6, D10, D16-D18), fase B (D19, D20), D24 y Tarea 1 integrada (cce19aa) — 2026-12-11
