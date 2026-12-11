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
- ...12 earlier decisions not shown (`pjm search`, or `search_events(query)` via MCP)
- D25: los documentos y el código dicen solo lo vigente; se reescribe en su sitio, sin tachados ni «sustituye a»; el porqué va en el commit. saber lint lo comprueba en docs/ (salvo los recibos) y en CLAUDE.md. Fuera DECISIONES-HISTORICO.md. [docs/]
- D22: CLI antes que MCP. Codex sin MCP; Claude usa projectmem por pjm (el gancho de inicio inyecta pjm brief). context-mode no tiene CLI de trabajo: Claude lo usa como plugin; Codex manda salidas grandes a archivo.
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

## Notes
- gotcha: tras T16 el gancho D33 cuenta 121 commits pendientes porque T16 no es un recibo A<nn>. No relanzar una auditoría completa: cuando terminen T18-T21, generar A01 con codex.mjs auditar y acotar su encargo a verificar los arreglos de T16 y auditar desde 1eaaa4e (T16 es la línea de base); así...
- lesson: al escribir la lista de archivos de un encargo, incluir los tests existentes que el cambio rompe (T20 añadió una migración y no podía tocar tests/cache/migrate.test.ts). Además, el sandbox de Codex no puede escribir la cola en ~/.cache (EPERM): el coordinador repite pnpm verificar.
- result: con el juez anterior a v2, redactor high frente a medium (3+3 ejecuciones): peor tasa de citas 98,9 % frente a 92,7 %, P0 6,33 frente a 4,33; la regla prerregistrada mantiene medium. Repetir con el juez v2.
- Merge: fix(pipeline): fecha, derogación sin fecha, caché, selección y recuperación (T19-PIPELINE)
- Merge: fix(citas): extracción común de citas y auditor por marca, versión e identidad (T18-CITAS)
- gotcha: mutmut es solo para Python; en este repo las mutaciones son de Stryker (src/ y eval/). Hueco: herramientas/*.mjs sin mutaciones; cubrir con el command runner de Stryker (node --test) tras T21.
- gotcha: mutahunter (codeintegrity-ai) es Python, AGPL-3.0 y hace llamadas a un LLM; no compensa frente a Stryker. Propuesta: herramientas/mutantes.mjs que lea el informe JSON de Stryker y genere el encargo de supervivientes.
- Merge: fix(frontera): límite del cuerpo, localhost, ganchos sobre lo preparado, cola de pnpm test y recibos (T21-FRONTERA)
- Merge: fix(ganchos): el cierre no bloquea por D33 mientras haya encargos en curso (T22-GANCHO)
- lesson: como Codex no puede ejecutar pnpm verificar (EPERM en la cola), los encargos deben pedir pnpm test:cobertura sin DATABASE_URL; los tests que dependen de Postgres se saltan en verificar y dejan sin cobertura el código de BD (T20: budget.ts al 61 %). Cubrirlo siempre con dobles además de...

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
- `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`
- `docs/conocimiento/paginas/encargos-codex.md`
- `herramientas/lib/saber.mjs`
- `herramientas/lib/ganchos.mjs`
- `herramientas/lib/normas.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tests/pipeline/run.test.ts`
- `tests/server/deps.test.ts`
- `vitest.config.ts`
- `codex.mjs`
- `Next.js`

## Open questions
- None logged yet.
