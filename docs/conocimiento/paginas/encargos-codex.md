---
titulo: Encargos a Codex (ciclo completo)
fuentes: [AGENTS.md, herramientas/codex.mjs, .codex/config.toml, docs/encargos/PLANTILLA_ENCARGO.md, /Users/fonsi/Documents/corpushonduras/09_HERRAMIENTAS/encargar_codex_aux/plantilla_encargo.md]
actualizado: 2026-12-11
---

Codex implementa; Claude prepara, audita e integra (D7). Codex no consulta a Claude (D11).
Skills del ciclo: `encargo-codex` e `integrar-encargo` (`.agents/skills/`). Codex usa las skills
aplicables y las lista en «## Skills usadas» de RESULTADO.md (D23). Comprobado en T02: ve las de
`.agents/skills`, arranca sin MCP y `pjm brief` le funciona desde el sandbox apuntando al repo principal.
- Auditoría de los tests con Stryker (`pnpm mutar`, dentro de `pnpm verificar`; ver [[calidad]]). Las 7 mutaciones
  a mano de T02 dejaron pasar 17 mutantes que Stryker sí encontró.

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
   Modelo siempre `gpt-6.2-sol` (D24). El esfuerzo sale de la línea `Complejidad:` del ENCARGO, que «comprobar»
   exige: baja→low (un archivo, sin diseño), media→medium (varios archivos, interfaces dadas),
   alta→high (diseño o integración con efectos), muy alta→xhigh (núcleo crítico o mucha incertidumbre).
   Sin MCP (D22): `.codex/config.toml` del repo los apaga todos (exige proyecto de confianza; un servidor
   de plugin se apaga con su `[plugins."…"]`) y `lanzar` se niega si `codex mcp list --json` muestra alguno.
   Codex consulta projectmem con `pjm` desde el repo principal y manda las salidas grandes a `tmp_codex/salidas/`.
5. **Auditar** (Claude): leer RESULTADO y diff, ejecutar los tests en el worktree, revisar contra plan
   y spec. Escribir `REVISION.md` con veredicto `integrar la rama: SÍ|NO`, hallazgos P1/P2/P3 y la línea
   `Aprendido: [[página]] | Dnn | nada nuevo`: lo aprendido se pasa antes a su página o a DECISIONES.
   El lint rechaza un recibo con otros archivos (scripts incluidos) o sin esa línea.
   Si NO: `preparar <TARJETA>B <mismo-slug>` reutiliza worktree y rama; el ENCARGO lleva los hallazgos.
6. **Integrar**: commit en la rama `codex/<slug>` con el trailer `Autor-codigo: codex` al final del mensaje.
   `git -C <worktree> rebase main` (main avanza con
   docs y recibos mientras Codex trabaja); tests otra vez; `git merge --ff-only codex/<slug>` en `main`.
7. **Cerrar**: `node herramientas/codex.mjs cerrar T01-ESQUELETO` (se niega si la rama no está en main; descarta
   antes el `.projectmem/summary.md` regenerado en el worktree, que si no impide borrarlo).

Pararlo: `node <companion> cancel <id>` (ids con `node herramientas/codex.mjs estado`), no matar el Bash.
Error conocido: [[codex-broker-vivo]].

## Auditoría cruzada (D33)

- `node herramientas/codex.mjs auditar` inicializa `docs/encargos/AUDITADO_HASTA` con el commit raíz
  si falta. Si hay pendientes, prepara el siguiente `A<nn>-AUDITORIA` con el rango fijado a hashes,
  pide una auditoría de solo lectura y muestra la orden `lanzar`. Si ya está al día, imprime «nada que auditar».
- Se auditan los commits desde la marca hasta HEAD. Quedan fuera los marcados con el trailer
  `Autor-codigo: codex` y los que solo tocan memoria regenerada, entregas o revisiones de Codex,
  recibos de auditoría o la marca. Los cambios de `ENCARGO.md` de encargos ordinarios se auditan,
  igual que los commits que mezclan rutas excluidas con cambios auditables.
- El autor corrige y el auditor verifica el arreglo. Registra la confirmación en una línea
  `verificado: SÍ` en el `REVISION.md` del recibo de auditoría. Ejecuta
  `node herramientas/codex.mjs auditado <hash>` para avanzar la marca. El rango del `ENCARGO.md`
  del recibo debe incluir el destino y cubrir todos los pendientes hasta ese commit.
