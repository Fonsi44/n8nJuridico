---
titulo: Encargos a Codex (ciclo completo)
fuentes: [AGENTS.md, herramientas/codex.mjs, .codex/config.toml, docs/encargos/PLANTILLA_ENCARGO.md, /Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/encargar_codex_aux/plantilla_encargo.md]
actualizado: 2026-12-12
---

Codex implementa; Claude prepara, audita e integra (D7). Codex no consulta a Claude (D11).
Skills del ciclo: `encargo-codex` e `integrar-encargo` (`.agents/skills/`). Codex usa las skills
aplicables y las lista en «## Skills usadas» de RESULTADO.md (D23). Comprobado en T02: ve las de
`.agents/skills`, arranca sin MCP y `pjm brief` le funciona desde el sandbox apuntando al repo principal.
- Codex ejecuta Stryker solo sobre los archivos del encargo, con `pnpm mutar --mutate <rutas>`, y verifica
  con `pnpm verificar --sin-mutantes`. Ambas órdenes pasan por la cola de recursos.
  La CI semanal ejecuta Stryker global (ver [[calidad]]). El pre-push verifica el producto con Stryker global
  por cada huella de árbol fuera de `docs/`. Cuando ya hay una verificación completa de esa huella,
  indica el OID verificado y vuelve a ejecutar las comprobaciones del repositorio.
  `codex.mjs integrar` guarda las puntuaciones de Stryker por archivo con esa huella y las reutiliza; si faltan, verifica
  con `--forzar-producto`. Su puerta de main limpio no cuenta los recibos de `docs/encargos/RECIBOS/`.
- **Recursos de la cola.** Suite, Stryker y `verificar` comparten la cola por defecto. `--exclusivo` da un turno en solitario.
  Se admiten trabajos con al menos un 15 % libre de CPU y memoria y cupo para un proceso. Se asigna el menor
  de tres límites: el 85 % de los núcleos redondeado hacia abajo menos los procesos ya reservados, los núcleos
  que permite la CPU libre por encima del 15 % redondeados hacia abajo y los procesos que caben dejando
  un 15 % de la memoria total libre (1024 MB por proceso). Los hijos reutilizan el cupo publicado por el titular.
- En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca.

1. **Preparar**: `node herramientas/codex.mjs preparar T01-ESQUELETO esqueleto` crea el worktree
   `../n8nJuridico-wt-esqueleto` (rama `codex/esqueleto`) y el recibo con `ENCARGO.md` desde la plantilla.
   Comitea antes: el worktree parte de HEAD.
2. **Rellenar** el ENCARGO: antecedentes con su búsqueda, pasos del plan, archivos permitidos,
   tests con órdenes exactas, aceptación. Preflight: criterios sin contradicciones, ninguna
   orden de más de 5 min, datos de ejemplo de menos de 25 KB, rutas fuera del worktree absolutas.
3. **Comprobar**: `node herramientas/codex.mjs comprobar T01-ESQUELETO`.
4. **Lanzar** en segundo plano (Bash `run_in_background`): `node herramientas/codex.mjs lanzar T01-ESQUELETO`.
   Antepone las reglas (`REGLAS` en `herramientas/lib/codex.mjs`), usa el plugin oficial
   (`codex-companion.mjs task --write --cwd <worktree> --prompt-file PROMPT.md`), apaga el broker
   al terminar y deja en el recibo `PROMPT.md`, `codex_salida.log`, `RESULTADO.md`, `codex.diff` y `META.json`.
   Antes de lanzar borra el resultado anterior. El recibo solo copia y acredita un archivo escrito desde el inicio de la ejecución.
   Modelo siempre `gpt-6.3-astra` (D24). El esfuerzo sale de la línea `Complejidad:` del ENCARGO, que «comprobar»
   exige: baja→low (un archivo, sin diseño), media→medium (varios archivos, interfaces dadas),
   alta→high (diseño o integración con efectos), muy alta→xhigh (núcleo crítico o mucha incertidumbre).
   Sin MCP (D22): `.codex/config.toml` del repo los apaga todos (exige proyecto de confianza; un servidor de plugin
   se apaga con su `[plugins."…"]`; un MCP global nuevo pide aquí `enabled = false`, también en worktrees ya creados) y `lanzar` se niega si `codex mcp list --json` muestra alguno.
   Codex consulta projectmem con `pjm` desde el repo principal y manda las salidas grandes a `tmp_codex/salidas/`.
5. **Auditar** (Claude): leer RESULTADO y diff, ejecutar los tests en el worktree, revisar contra plan
   y spec. Escribir `REVISION.md` con veredicto `integrar la rama: SÍ|NO`, hallazgos P1/P2/P3 y la línea
   `Aprendido: [[página]] | Dnn | nada nuevo`, y un bloque `## Commit` (asunto y cuerpo). Lo aprendido se escribe en su
   página o en DECISIONES **después** de integrar: `integrar` exige main limpio.
   El lint rechaza un recibo con otros archivos (scripts incluidos) o sin esa línea.
   Si NO: `preparar <TARJETA>B <mismo-slug>` reutiliza worktree y rama (se niega si son de otra tarjeta o hay cambios fuera de `tmp_codex/`, T59); el ENCARGO lleva los hallazgos.
6. **Integrar**: `node herramientas/codex.mjs integrar <TARJETA>… [--autor-claude <rutas>]` comitea cada tarjeta con
   su trailer, rebasa en cadena, verifica una vez la punta, exige el 85 % por archivo, avanza `main` y cierra. A mano solo tras un fallo de git o de D21
   (nunca de la puerta por archivo), y también con el 85 % de cada archivo antes de `merge --ff-only` y `cerrar`.
   `.projectmem/summary.md` no se versiona: projectmem lo reescribe tras cada commit y no bloquea rebases ni cierres.

Pararlo: `node <companion> cancel <id>` (ids con `node herramientas/codex.mjs estado`), no matar el Bash.
Error conocido: [[codex-broker-vivo]].

Auditoría cruzada (D33): [[auditoria-cruzada]].

Trampas comprobadas al integrar: [[trampas-encargos]].
