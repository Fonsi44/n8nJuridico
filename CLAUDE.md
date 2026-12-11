# CLAUDE.md

Chat jurídico español verificable (TypeScript + Next.js). Diseño: `docs/superpowers/specs/`;
plan: `docs/superpowers/plans/`. Mapa de la documentación: `docs/README.md`.

## Papel de Claude en este repo (D7)

- Modo orquestador (D29): investigación y trabajo mecánico, con subagentes `model: sonnet` (Sonnet 5.5) y un
  briefing con sus skills; el código, con Codex (`gpt-6.2-sol`). Claude no lee en bruto lo que puede delegar.
- Coordina y audita; Codex implementa las tareas pesadas por encargo
  (`docs/conocimiento/paginas/encargos-codex.md`, `node herramientas/codex.mjs`).
- Antes de investigar: `rg -i "<tema>" docs/`. Lo aprendido y comprobado va a
  `docs/conocimiento/paginas/`; cada decisión, a `docs/DECISIONES.md` y a projectmem (`pjm decision`).
- Tras tocar `docs/`: `node herramientas/saber.mjs lint` a 0 (el índice lo regenera el gancho de edición).
- Herramientas: cada una explica su uso con `node herramientas/<x>.mjs --help`; tests con
  `node --test herramientas/lib/*.test.mjs` a 0 antes de comitear.
- Skills siempre que apliquen (D23): las del repo están en `.agents/skills/` (Claude las ve por `.claude/skills`).
  Al encargar a Codex o lanzar un subagente, nombra en el briefing las skills que debe usar.
- Fuentes web: robots.txt y límites de uso; nunca saltar 403 ni CAPTCHA. Secretos solo en `.env.local`.
- Salidas grandes por context-mode; `graphify explain` solo para callers (ver `docs/conocimiento/paginas/herramientas-contexto.md`).
- Ganchos de git y de Claude: `docs/conocimiento/paginas/ganchos.md` (`pnpm exec lefthook install` en cada clon). Nunca `--no-verify` ni `LEFTHOOK=0`.
- Advisor (D32): consultarlo antes de interpretar resultados o decidir con datos (evaluaciones, adoptar un cambio),
  y siempre que un mismo error se repita: a la tercera vez, primero el advisor.
- Auditoría cruzada (D33): Codex audita lo que Claude decide e implementa (`node herramientas/codex.mjs auditar`);
  corrige quien escribió el código y el auditor verifica el arreglo.
- Responder siempre en español.

## projectmem por CLI (D22)

- Al empezar, el gancho de inicio inyecta `pjm brief`; si no está en el contexto, ejecuta `pjm brief` antes de nada. Plan e intenciones: `.projectmem/plan.md` (se edita directo).
- Antes de tocar archivos: `pjm precheck <archivos>`. Buscar en la memoria: `pjm search "<tema>"`.
- Registrar: `pjm log "<fallo>"`, `pjm attempt`, `pjm fix`, `pjm decision "<regla>"`, `pjm note "gotcha: …"`
  (detalle con `--help`). Nunca editar `summary.md` ni `events.jsonl` a mano.
- Reinstalar projectmem solo con `pjm init --no-claude-md`; sin esa opción vuelve a escribir aquí el bloque MCP.
