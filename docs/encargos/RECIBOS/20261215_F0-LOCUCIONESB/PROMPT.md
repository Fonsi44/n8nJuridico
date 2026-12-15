# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# F0-LOCUCIONESB · Conservar la ambigüedad ante barras tras porcentaje
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-LOCUCIONES.resultado.md y F0-LOCUCIONES.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-LOCUCIONES. Repara #0186 según el P2 de F0-LOCUCIONES.d32.md y conserva el cierre de #0206. Lee el RESULTADO de LOCUCIONES y regla-anios que facilite coordinación.

## Lo que hay que hacer

1. Reconoce % como unidad aun cuando le siga una barra, pegada o separada. Una barra después de % carece de período válido para esa unidad con cualquier sufijo, incluso «mes» o vacío. Para un posible año con unidad ambigua preserva la duda igual que con una unidad monetaria seguida de barra sin período válido. La proximidad de la barra no debe convertir el posible año en una fecha inequívoca ni descartarlo como cantidad. Conserva los indicios cuantitativos independientes, alternativas, decimales, artículos, fechas y la regla de locuciones de #0206. Mantén el vocabulario y `parsePlan`.
2. En TDD fija hoy = 2026-12-14. Exige null para «3000 %/mensual» y «3000 % /mensual», tanto con fecha propuesta 3000-01-01 como con otra fecha. Cruza todas las unidades vigentes con barras pegadas o separadas a ambos lados, períodos válidos para moneda, prefijos de período que continúan en otra palabra, sufijos arbitrarios y sufijo vacío. Para % incluye «mes», «año» y otras formas admitidas en moneda, que no acreditan un período porcentual. Contrasta % sin barra, magnitudes inequívocas, alternativas, decimales, locuciones temporales, artículos y fechas completas con barra. Mantén las propiedades del acumulado.

## Comprobación previa

Reproducido en mesa con la función pura del blob 3015ecf del recibo. Con propuesta 3000-01-01, «3000 %/mensual» la acepta, «3000 % /mensual» da hoy, y «3000 %/mes» vuelve a aceptar 3000-01-01. «3000 € /mes» sigue dando hoy y «3000 € /mensual» da null. D32 confirma la asimetría y el cotejo anterior.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Prueba focal pura y verificación de producto con Postgres efímero. Usa el gestor de turnos normal, sin definir N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Reutiliza la configuración focal final del acumulado y su `tmp_codex/vitest.focal.mts`, que selecciona exclusivamente `tests/pipeline/plan.test.ts` en Vitest. Mantén `pool: "vmThreads"` y `related: false`, sin definir `testFiles` en Stryker porque activa tarde los mutantes estáticos. Antes de puntuar, ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --dryRunOnly --mutate src/pipeline/plan.ts tmp_codex/focal.json`. Coteja su recuento con la prueba focal normal de esta entrega, incluidas las pruebas nuevas. Si el recuento difiere, corrige el focal antes de aceptar informes.

Desde el inicio ejecuta los seis tramos completos de LOCUCIONES ajustados a la fuente final con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`. Obtén el inventario íntegro de `Instrumenter.instrument()` con la fuente final y la configuración focal. Coteja todos los tramos por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Puntúa solo tramos completos y cotejados.

## Aceptación

Ambas formas de #0186 en rojo antes y verde después, propiedades y controles acumulados en verde, incluidos los 2408 de regla-anios. El recuento de la ejecución en seco coincide con el focal de esta entrega. Mutación ≥ 85 % de muertos sobre puntuables. Registra órdenes, tiempos, recuentos y skills usadas en RESULTADO.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
