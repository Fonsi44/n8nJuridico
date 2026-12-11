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
- ...6 earlier decisions not shown (`pjm search`, or `search_events(query)` via MCP)
- D18: .claude/settings.json del proyecto deniega git reset --hard, git push --force y --no-verify (propietario). [.claude/settings.json]
- D19: guardas B1-B4 (topes CLAUDE.md 40 líneas propias y DECISIONES 30 filas con aviso al 80 %, recibos sin scripts con «Aprendido:», gitleaks + 1 MiB, asunto <TARJETA|tipo>: resumen, pre-push=CI=herramientas/verificar.mjs). [herramientas/]
- D20: criterios v1 prerregistrados: ≥95 % citas correctas en ≥100 casos y 0 vigencia_falsa (spec §9). Plan: ESLint sin excepciones + pnpm verificar (T1), modelos Anthropic en lista cerrada haiku/sonnet 5.5 (T7), test anti-fuga (T12). [docs/superpowers/]
- D21: ganchos: salud y versión de context-mode en SessionStart con autoUpdate; puerta de docs en Stop; índice regenerado al tocar docs/; un commit que toca herramientas o ganchos toca también su documentación.
- D23: carga progresiva: herramientas con --help y skills del proyecto (encargo-codex, integrar-encargo, cierre-de-sesion); usar siempre las skills aplicables, también en Codex y en los subagentes.
- D24: Codex usa siempre gpt-6.2-sol; el esfuerzo sale de la línea «Complejidad: baja|media|alta|muy alta» del ENCARGO (low/medium/high/xhigh), que comprobar exige. El companion no admite max/ultra. [herramientas/codex.mjs]
- D25: los documentos y el código dicen solo lo vigente; se reescribe en su sitio, sin tachados ni «sustituye a»; el porqué va en el commit. saber lint lo comprueba en docs/ (salvo los recibos) y en CLAUDE.md. Fuera DECISIONES-HISTORICO.md. [docs/]
- D22: CLI antes que MCP. Codex sin MCP; Claude usa projectmem por pjm (el gancho de inicio inyecta pjm brief). context-mode no tiene CLI de trabajo: Claude lo usa como plugin; Codex manda salidas grandes a archivo.
- D26: el primer nivel del repo es una lista cerrada en «## Estructura del repositorio» de docs/README.md; saber lint rechaza lo demás. PROMPT_inicio.md movido a docs/. [docs/README.md]
- D13: herramientas de desarrollo en Node sin dependencias con node --test; context-mode y graphify instalados y configurados (graphify solo para callers). Fusiona la antigua D14.
- D27: herramientas probadas antes que lo hecho a mano: Stryker, jscpd, complejidad ESLint + cobertura Vitest; actionlint, shellcheck, osv-scanner, lychee; lefthook + commitlint; knip bajo demanda.
- D28: toda norma con su hook: cada regla de CLAUDE.md o de uso de CLIs se impone o recomienda con un gancho (como cli_reglas.py de corpushonduras).
- D29: modo orquestador: subagentes con model sonnet (Sonnet 5.5) para investigar y lo mecánico; código con Codex gpt-6.2-sol; Claude coordina y audita.
- D9/D12: solo Claude Haiku 5.5 por la API en desarrollo y producción; sin LM Studio ni qwen; Sonnet advisor apagado por defecto (solo con decisión expresa y tope propio).
- D30: la evaluación pregunta cada caso con su fecha_referencia como hoy; un canario debe ser imposible de aprobar incluso respondiendo bien. La v1.0 queda como ejecución inválida y se corrige en la batería v1.1 con sello nuevo.

## Notes
- Merge: refactor(ui): componentes y tests de interfaz en JSX (H03-JSX)
- La clave de Anthropic del proyecto vive en el Llavero (servicio anthropic-api-key-n8njuridico) y se copia a .env.local (chmod 600, ignorado por git). Precios de Haiku anotados con 1 USD = 1 EUR a propósito: sobreestima el gasto y el tope de 5 € salta antes.
- Merge: T09-ORQUESTADOR: runQuestion, el pipeline de 2 llamadas con abstención
- Merge: test(eval): ramas y mutantes del juez que faltaban (T12-JUEZB)
- New feature: feat(server): cableado del chat y primera respuesta real verificada [app/api/chat/route.ts]
- New feature: feat(ganchos): tras compactar, el estado del trabajo se recupera del repo [herramientas/gancho.mjs]
- Merge: test(eval): el juez al 97 % y el esquema al 100 % en Stryker (T12-JUEZC)
- Merge: T12-BATERIA: batería v1.0 de 100 casos de textos reales del BOE, sellada
- Merge: fix(eval): el juez vuelve a auditar la respuesta y detecta normas extranjeras (T12-JUEZD)
- New feature: feat(eval): pnpm eval con Haiku real y fixtures del BOE [eval/cli.ts]

## Key files
- `herramientas/codex.mjs`
- `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`
- `CLAUDE.md`
- `package.json`
- `src/core/vigencia.ts`
- `PROMPT_inicio.md`
- `docs/conocimiento/paginas/encargos-codex.md`
- `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`
- `herramientas/lib/saber.mjs`
- `herramientas/lib/ganchos.mjs`
- `herramientas/lib/normas.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `src/pipeline/run.ts`
- `src/server/deps.ts`
- `vitest.config.ts`
- `Next.js`
- `src/llm/`
- `docs/, herramientas/`
- `DECISIONES.md`
- `/.codex/config.toml`

## Open questions
- None logged yet.
