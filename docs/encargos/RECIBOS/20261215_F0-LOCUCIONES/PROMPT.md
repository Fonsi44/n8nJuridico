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

# F0-LOCUCIONES · Conservar años con locuciones y barras ambiguas
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0206 (P2) y #0186 (P3). Rama nueva desde main con 1bbaf99 o posterior. Conserva F0-CONTEXTO y las reglas de F0-ANIOS a D. Lee la regla y el oráculo regla-anios y el RESULTADO de F0-CONTEXTO en tmp_codex/mesa/coordinador (regla-anios.md, regla-anios.cjs y F0-CONTEXTO.resultado.md).

## Lo que hay que hacer

1. Aplica la misma regla a «de» y «del» en toda locución temporal vigente cuya última palabra sea una de esas preposiciones. Reconoce la locución completa con los límites de palabra y espacios admitidos. Una locución temporal seguida de cuatro cifras con unidad ambigua debe conservar la ambigüedad, tanto sola como ante alternativa con unidad compartida. Conserva indicios cuantitativos positivos, fechas explícitas y marcadores vigentes. Mantén el vocabulario y `parsePlan`.
2. En la rama de un posible año con unidad seguida de barra, con o sin espacio a cada lado, exige un período válido completo antes de descartar el año como cantidad. Si falta o es inválido, no admitas la versión abreviada sin barra como cantidad inequívoca. Aplica el mismo criterio al período válido completo, incluyendo la frontera cuando empieza igual que uno válido. Conserva la distinción de fechas con barra, referencias de artículo, decimales, alternativas y tarifas válidas.
3. En TDD, cruza todas las locuciones ya reconocidas terminadas en «de» o «del» con ambas preposiciones, variantes de espacios y mayúsculas, y presencia o ausencia de alternativa con «o» o «u». Exige null para el ejemplo ambiguo, también con otra fecha independiente igual a la propuesta. Prueba los límites de palabra con falsos prefijos y años inequívocos sin unidad. Para barras, cruza €, EUR y euros con los períodos vigentes, otros inválidos (incluido «mensual»), vacío y palabras que solo empiezan por un período válido. Cubre barras pegadas o separadas y usa propuesta de otro año y propuesta del mismo año posible para distinguir ambigüedad de pérdida del indicio. Incluye controles de magnitud, límites, decimales, millares, tarifas válidas, fechas completas, artículos y turnos separados.

## Comprobación previa

Reproducido en main, con hoy 2026-12-14 y propuesta 2018-01-01. «a comienzos de» y «al cierre de» seguidos de «2018 euros» dan hoy, con «del» dan null. «a finales» y «a partir» muestran la asimetría inversa. Las variantes con «o 900 euros» dan null. «3000 €/mensual» da null con propuesta de hoy y admite 3000-01-01 con esa propuesta, mientras «3000 € /mensual» da hoy en ambos casos. «3000 €/mes» y «3000 € / mes» dan hoy. Pasaron los 2408 controles de regla-anios en la base.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Prueba focal pura y verificación de producto con Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node --import tsx tmp_codex/mesa/coordinador/regla-anios.cjs
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
node -e 'const fs = require("node:fs"); const c = JSON.parse(fs.readFileSync("stryker.config.json", "utf8")); c.testFiles = ["tests/pipeline/plan.test.ts"]; fs.writeFileSync("tmp_codex/focal.json", JSON.stringify(c));'
git diff --check
git diff --cached --check
```

Desde el inicio usa como base los seis tramos completos de F0-CONTEXTO ajustados a la fuente final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`. Obtén el inventario íntegro de `Instrumenter.instrument()` con la fuente final y la configuración focal. Coteja todos los tramos por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea. Puntúa solo tramos completos y cotejados.

## Aceptación

Ambas incidencias en rojo antes y verde después, propiedades y controles previos en verde, incluidos los 2408 de regla-anios. Mutación ≥ 85 % de muertos sobre puntuables. Registra órdenes, tiempos, recuentos y skills usadas en RESULTADO.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
