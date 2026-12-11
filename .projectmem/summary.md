# projectmem - n8nJuridico

_Last updated: 2026-12-11_

## Project purpose
Replace this placeholder with a concise description of what this project does, who it serves, and the main technologies or runtime assumptions.

## Recent issues
- [DONE] #0003 gancho bash: una asignación de entorno delante (VAR=x pnpm exec vitest) salta las reglas de la cola y de salidas grandes [herramientas/lib/normas.mjs] (fixed)
- [DONE] #0002 gancho bash: la regla LEFTHOOK bloquea el texto de un heredoc que la menciona; debe contar solo como prefijo de orden [herramientas/lib/ganchos.mjs] (fixed)
- [DONE] #0001 CI: saber lint falla con FUENTE_NO_EXISTE en rutas absolutas de otros proyectos locales (corpushonduras), que no existen en el runner [herramientas/lib/saber.mjs] (fixed)

## Decisions
- ...5 earlier decisions not shown (`pjm search`, or `search_events(query)` via MCP)
- D16: repositorio privado en GitHub como copia remota y CI; la CI ejecuta la misma verificación que el pre-push (propietario).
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

## Notes
- gotcha: el companion de Codex (task --write) no permite desactivar los MCP de ~/.codex/config.toml (computer-use, chrome, higgsfield…); corpushonduras solo los anula por codex exec con -c. Pendiente si molesta. [herramientas/codex.mjs]
- gotcha: Codex project .codex/config.toml: un [mcp_servers.X] enabled=false para un servidor que viene de un plugin (p. ej. cua_repl) rompe la carga con «invalid transport»; hay que desactivar el plugin con [plugins."..."] enabled=false. [.codex/config.toml]
- T01-ESQUELETO integrada (cce19aa) y CI en verde con pnpm verificar (462fdd0). Desviaciones: sdk 1.19.0 y @types/node 26.6.11 por la antigüedad mínima de pnpm 12; TS 6.0.3 por typescript-eslint. Ver docs/conocimiento/paginas/dependencias-js.md. [package.json]
- T02-VIGENCIA integrada (a4f2a32), CI verde. Comprobado: Codex sin MCP, ve .agents/skills y pjm brief funciona en su sandbox. Sin mutator: mutaciones a mano; sobrevivió «(Derogada)» y se añadió el caso. [src/core/vigencia.ts]
- Merge: T04-AUDITORIA: auditDraft, auditoría del borrador línea a línea con abstención
- gotcha: mientras un subagente o Codex trabaja, git add con rutas exactas; un 'git add docs' arrastró ediciones ajenas y un log en curso (corregido con --amend antes del push).
- Merge: feat(pesado): cola de trabajos pesados con el máximo de potencia y un 15 % libre (H01-PESADO)
- Merge: test(boe): casos que señaló Stryker en el conector
- Merge: test(core): propiedades con fast-check y los dos fallos que encontraron (H02-PROPIEDADES)
- Merge: T06-CACHE: caché en Postgres para las fuentes, con migraciones idempotentes

## Key files
- `herramientas/codex.mjs`
- `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`
- `CLAUDE.md`
- `PROMPT_inicio.md`
- `docs/conocimiento/paginas/encargos-codex.md`
- `herramientas/lib/saber.mjs`
- `Next.js`
- `src/llm/`
- `DECISIONES.md`
- `docs/, herramientas/`
- `/.codex/config.toml`
- `docs/superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`
- `docs/conocimiento/paginas/errores/codex-broker-vivo.md`
- `herramientas/lib/codex.test.mjs`
- `herramientas/lib/codex.mjs`
- `.githooks/, .graphifyrc`
- `.claude/settings.json`
- `herramientas/`
- `herramientas/verificar.mjs`
- `docs/superpowers/`

## Open questions
- None logged yet.
