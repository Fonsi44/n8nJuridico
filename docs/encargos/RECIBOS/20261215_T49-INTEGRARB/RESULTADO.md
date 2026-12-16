# T49-INTEGRARB · #0165

## Skills usadas

- superpowers:test-driven-development para reproducir los rechazos ausentes y la pérdida del resumen local antes de corregirlos.
- superpowers:verification-before-completion para contrastar salidas y códigos del CLI, la suite, producto y documentación.
- cierre-de-sesion para documentar la entrega de Codex sin integrar ni registrar eventos.

## Bloqueado

El worktree carecía de las dependencias de desarrollo y la red impidió descargarlas. Se usaron copias temporales de los archivos de trabajo enumerados por Git, con dependencias del repositorio principal tras comprobar que package.json y pnpm-lock.yaml eran idénticos. No se modificó el repositorio principal.

## Cambiado

- herramientas/codex.mjs — valida el alcance de cada recibo al planificar el lote, sobre el índice preparado y en el diff real posterior al rebase, antes de las puertas y la publicación.
- herramientas/lib/codex.test.mjs — añade 12 casos de CLI con Git real, plazos propios y listas de rutas explícitas para las pruebas de integración, conflicto y mutación web.
- tmp_codex/RESULTADO.md — registra decisiones, incidencias y comprobaciones.

## Encontrado

- #0165 reproducido. El primer rojo dio 11 fallos y 1 éxito. En cinco casos el CLI devolvió 0 y cerró tarjetas que debía rechazar. En los demás faltaba el diagnóstico de alcance y se alcanzaban fases posteriores.
- El cotejo usa archivosDe y exige una sección única con rutas. La lectura NUL preserva espacios, distingue altas y retiradas y no interpreta patrones. Los vetos de Stryker preceden a la atribución. No se excluyen cambios ya confirmados de un reintento.
- Una prueba adicional en rojo mostró que restaurar el resumen antes del cotejo del índice perdía el contenido local en un rechazo tardío. Se aplazó la restauración local y se conserva una copia del índice para recuperar también preparaciones parciales y marcas de Git.
- El fixture tardío crea un archivo desde el doble de commitlint. El de rebase renombra en main el documento que modifica la tarjeta. El rechazo posterior deja el commit rebasado en su rama, el recibo y el worktree disponibles para revisión, sin avanzar main ni ejecutar las puertas.
- El ejecutable queda fuera del patrón de mutación de herramientas. No se ejecutó Stryker. Sin commits en el worktree del encargo.

## Órdenes ejecutadas

Órdenes agrupadas por tanda. Salidas en tmp_codex/salidas/. TMPDIR dentro de tmp_codex.

- 0 · ctx_resume, mkdir -p tmp_codex/salidas, git status --short, lectura y búsqueda local con grep, sed, head, tail, wc, ls y git diff. Consulta de #0165 con pjm search 'integrar hace git add' desde el repositorio principal. Ediciones con python3.
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern='alcance —' herramientas/lib/codex.test.mjs. Rojo en rojo.txt.
- 1 · GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs. Pasaron 91 y fallaron 3 por los datos compartidos de carriles y lanzar. Se eligió una ruta de documentación con carril y se repuso el encargo de lanzamiento.
- 0 · Misma orden tras ajustar los fixtures. 94 de 94 en cli2.txt.
- 1 · GIT_DIR=/nonexistent node --test --test-name-pattern='alcance — índice' herramientas/lib/codex.test.mjs. Resumen cambiado sustituido por el original en rojo-indice.txt.
- 0 · GIT_DIR=/nonexistent node --test --test-name-pattern='alcance — índice|integrar dos tarjetas — éxito' herramientas/lib/codex.test.mjs. 2 de 2 en verde-indice.txt.
- 0 · GIT_DIR=/nonexistent node --test herramientas/lib/codex.test.mjs. Verde final de 94 de 94 en cli-final.txt.
- 1 · GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs. 353 pasaron y dos archivos no cargaron fast-check en suite.txt.
- 1 · pnpm verificar --sin-mutantes. La conexión al registro npm devolvió EPERM.
- 1 · pnpm_config_verify_deps_before_run=false pnpm_config_offline=true pnpm verificar --sin-mutantes. Sin permiso para escribir en la cola compartida.
- 127 · Mismo intento con N8N_PESADO_DIR en tmp_codex. Faltaba tsc.
- 0 · cmp -s de package.json y pnpm-lock.yaml con el repositorio principal. Copias desechables mediante mktemp, git ls-files -z y tar. Dependencias locales mediante cp -cR para producto y enlace de solo lectura para la suite. Limpieza al salir.
- 0 · pnpm verificar --sin-mutantes en la copia de producto con las variables anteriores y Postgres temporal del verificador. Typecheck, lint, cobertura y duplicados pasaron. 88 archivos, 2168 pruebas aprobadas y 3 omitidas. Ver verificar-copia.txt.
- 0 · node herramientas/saber.mjs lint. 28 páginas, avisos de longitud de CLAUDE.md y docs/DECISIONES.md.
- 0 · git diff --check.
- 0 · GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs en la copia temporal con dependencias locales. 378 de 378, sin omisiones, en suite-copia.txt.

Siguiente paso: auditar el diff de T49-INTEGRARB y registrar el resultado de #0165 antes de integrar.
