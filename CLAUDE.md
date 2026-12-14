# CLAUDE.md

Chat jurídico español verificable (TypeScript + Next.js). Diseño: `docs/superpowers/specs/`;
plan: `docs/superpowers/plans/`. Mapa de la documentación: `docs/README.md`.

## Papel de Claude en este repo (D7)

- Modo orquestador (D29): investigación y trabajo mecánico, con subagentes `model: sonnet` (Sonnet 5.5) y un
  briefing con sus skills; el código, con Codex (modelo por complejidad, D24). Claude no lee en bruto lo que puede delegar.
- Coordina y audita; Codex implementa por encargo (`docs/conocimiento/paginas/encargos-codex.md`). Encargos en
  paralelo solo con listas de archivos disjuntas, y `comprobar` a «listo» antes de `lanzar`, nunca en la misma tanda.
- Antes de investigar: `rg -i "<tema>" docs/`. Lo aprendido y comprobado va a
  `docs/conocimiento/paginas/`; cada decisión, a `docs/DECISIONES.md` y a projectmem (`pjm decision`).
- Tras tocar `docs/`: `node herramientas/saber.mjs lint` a 0. Herramientas: `node herramientas/<x>.mjs --help`;
  tests con `node --test herramientas/lib/*.test.mjs` a 0 antes de comitear. `git add` solo con rutas exactas.
- Skills siempre que apliquen (D23): las del repo están en `.agents/skills/` (Claude las ve por `.claude/skills`).
  Al encargar a Codex o lanzar un subagente, nombra en el briefing las skills que debe usar.
- Fuentes web: robots.txt y límites de uso; nunca saltar 403 ni CAPTCHA. Secretos solo en `.env.local`.
- context-mode obligatorio para todos (D22): agrupar órdenes y filtrar en el código; `graphify explain` solo para callers (`docs/conocimiento/paginas/herramientas-contexto.md`).
- Las normas con gancho están en `docs/conocimiento/paginas/ganchos.md` (`pnpm exec lefthook install` en cada clon).
  Nunca `--no-verify` ni `LEFTHOOK=0`.
- Advisor (D32): consultarlo antes de interpretar resultados o decidir con datos, y a la tercera repetición de un error.
- Auditoría cruzada (D33): Codex audita lo que Claude decide e implementa (`node herramientas/codex.mjs auditar`);
  corrige quien escribió el código y el auditor verifica el arreglo.
- Responder siempre en español.

## Medir y afirmar (`docs/conocimiento/paginas/metodo-evaluacion.md`)

- No decir «aprueba», «funciona» ni «mejora» sin una prueba reproducible citada. Con modelos, nunca una sola
  ejecución: la regla de decisión se comitea antes de leer resultados y cuenta lo peor de 3.
- El juez y las baterías no se cambian para aprobar: solo como versión nueva en `eval/PRERREGISTRO.md`, antes de sellar.
- La precisión de citas nunca va sola: junto a la cobertura, las abstenciones indebidas y los errores técnicos.
- Gasto de API: estimar antes de lanzar; si no cabe en el tope, preguntar al propietario (D3). Nada a medias.
- Un error propio se corrige en el documento donde se escribió, diciendo que estaba mal.

## projectmem por CLI (D22)

- El gancho de inicio inyecta `pjm brief` (si falta, ejecútalo). Plan: `.projectmem/plan.md` (se edita directo).
- Antes de tocar archivos: `pjm precheck <archivos>`; registrar con `pjm log|attempt|fix|decision|note` (`--help`).
  Nunca editar `summary.md` ni `events.jsonl` a mano; reinstalar solo con `pjm init --no-claude-md`.
