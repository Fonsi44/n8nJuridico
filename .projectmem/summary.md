# projectmem - n8nJuridico

_Last updated: 2026-12-11_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- [DONE] #0005 resolveVigencia no reconoce «(Suprimido)» (LSC art. 4 bis desde 2022-10-19): lo da por vigente [src/core/vigencia.ts] (fixed)
- [DONE] #0004 Primera prueba real: tras la búsqueda en el BOE, runQuestion acaba en abstención genérica llm_no_disponible [src/pipeline/run.ts] (fixed)
- [DONE] #0003 gancho bash: una asignación de entorno delante (VAR=x pnpm exec vitest) salta las reglas de la cola y de salidas grandes [herramientas/lib/normas.mjs] (fixed)
- [DONE] #0002 gancho bash: la regla LEFTHOOK bloquea el texto de un heredoc que la menciona; debe contar solo como prefijo de orden [herramientas/lib/ganchos.mjs] (fixed)
- [DONE] #0001 CI: saber lint falla con FUENTE_NO_EXISTE en rutas absolutas de otros proyectos locales (corpushonduras), que no existen en el runner [herramientas/lib/saber.mjs] (fixed)

## Decisions
- ...14 earlier decisions not shown (`pjm search`, or `search_events(query)` via MCP)
- D26: el primer nivel del repo es una lista cerrada en «## Estructura del repositorio» de docs/README.md; saber lint rechaza lo demás. PROMPT_inicio.md movido a docs/. [docs/README.md]
- D13: herramientas de desarrollo en Node sin dependencias con node --test; context-mode y graphify instalados y configurados (graphify solo para callers). Fusiona la antigua D14.
- D27: herramientas probadas antes que lo hecho a mano: Stryker, jscpd, complejidad ESLint + cobertura Vitest; actionlint, shellcheck, osv-scanner, lychee; lefthook + commitlint; knip bajo demanda.
- D28: toda norma con su hook: cada regla de CLAUDE.md o de uso de CLIs se impone o recomienda con un gancho (como cli_reglas.py de corpushonduras).
- D29: modo orquestador: subagentes con model sonnet (Sonnet 5.5) para investigar y lo mecánico; código con Codex gpt-6.2-sol; Claude coordina y audita.
- D9/D12: solo Claude Haiku 5.5 por la API en desarrollo y producción; sin LM Studio ni qwen; Sonnet advisor apagado por defecto (solo con decisión expresa y tope propio).
- D30: la evaluación pregunta cada caso con su fecha_referencia como hoy; un canario debe ser imposible de aprobar incluso respondiendo bien. La v1.0 queda como ejecución inválida y se corrige en la batería v1.1 con sello nuevo.
- D31: verificador activado por defecto (v1.1: P0 7→0, citas correctas 85,8→90,9 %); se calibra contra la sobreabstención y se exige una cita literal en cada línea con [E#] (T14).
- D32: consultar al advisor antes de interpretar resultados o decidir con datos, y a la tercera repetición de un mismo error, primero el advisor (propietario).
- D20 y D30 reescritas: cobertura ≥ 80 % (aprobados entre los casos con respuesta) añadida antes de medir la v1.2; afirmación final solo con una batería v1.2 nueva y sellada, medida una vez con 3 ejecuciones (propietario).
- D33: auditoría cruzada; Codex audita lo que Claude decide e implementa en cada tanda, antes de cerrarla; corrige el autor y el auditor verifica el arreglo (propietario).
- D3, D30 y D31 reescritas tras T16: reserva de gasto antes de cada llamada y tope solo ampliable con OK del propietario; juez v2 antes de sellar v1.2; comprobación de implicación con Haiku (cada frase se deduce de su cita).
- D27 ampliada: el código de BD se prueba contra Postgres real en pnpm verificar y en la CI, sin dobles que solo suban la cobertura (propietario: «Postgres real siempre»). T26 lo implementa; T20 se integra después.
- CI: en cada push, verificar.mjs ci (todo menos Stryker) con caché de pnpm; Stryker solo en el pre-push local y en una ejecución semanal de la CI (propietario: «deja Stryker semanal»). T30 lo implementa.
- Prueba de contradicciones prerregistrada (D31): 3 contradicciones por cada una de las 76 líneas de oro, dos mitades selladas, ≥90 % detección y ≤5 % falsas retiradas en cada una de 3 ejecuciones, y además cobertura ≥80 % con juez v2 para activar la implicación por defecto (propietario).

## Notes
- lesson: como Codex no puede ejecutar pnpm verificar (EPERM en la cola), los encargos deben pedir pnpm test:cobertura sin DATABASE_URL; los tests que dependen de Postgres se saltan en verificar y dejan sin cobertura el código de BD (T20: budget.ts al 61 %). Cubrirlo siempre con dobles además de...
- gotcha: desde T21 el pre-push rechaza el push si hay archivos sin comitear; con encargos de Codex en curso siempre hay recibos sin comitear, así que no se puede subir hasta integrarlos. Arreglo pendiente: verificar el árbol del OID en un worktree temporal.
- EUR-Lex: alta del servicio web SOAP aceptada el 2026-12-11; se implementa en el Plan 2 (D6). Credenciales solo en el Llavero y .env.local.
- Merge: fix(calidad): verificación y CI con Postgres real (T26-POSTGRES)
- Merge: feat(eval): juez v2, puerta con cobertura y peor de 3, informes únicos y coste previo (T24-JUEZV2)
- Merge: feat(pipeline): comprobación de implicación con Haiku, desactivada por defecto (T25-IMPLICACION)
- Merge: feat(herramientas): mutantes.mjs y las herramientas bajo Stryker (T23-MUTANTES)
- Merge: fix(ganchos): el pre-push no exige árbol limpio; verifica la copia de cada commit enviado (T28-PREPUSH)
- lesson: el pre-push verifica una copia del commit sin .git; integrar con 'pnpm verificar' en el worktree (con .git) no lo detecta. Integrar verificando con 'node herramientas/verificar.mjs push' (lo mismo que el pre-push). Reproducción rápida de dependencias de git: GIT_DIR=/nonexistent.
- Merge: fix(eval): la revisión de git se inyecta y no se mide con un árbol sucio (T29-REVISION)

## Key files
- `herramientas/codex.mjs`
- `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`
- `CLAUDE.md`
- `package.json`
- `src/core/vigencia.ts`
- `src/pipeline/run.ts`
- `src/server/deps.ts`
- `eval/cli.ts`
- `PROMPT_inicio.md`
- `docs/conocimiento/paginas/encargos-codex.md`
- `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`
- `herramientas/verificar.mjs`
- `.codex/config.toml`
- `herramientas/lib/saber.mjs`
- `herramientas/lib/ganchos.mjs`
- `herramientas/lib/normas.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tests/server/deps.test.ts`
- `tests/pipeline/run.test.ts`
- `vitest.config.ts`

## Open questions
- None logged yet.
