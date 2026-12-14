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

# F0-ANIOSD · Exigir indicio de cantidad y reconocer millares en la alternativa
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0172. Cierre acotado de la ampliación de tmp_codex/mesa/coordinador/regla-anios.md y regla-anios.cjs. Parte del diff acumulado de F0-ANIOSC en el índice del worktree. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F0-ANIOSC/RESULTADO.md para repetir la verificación por tramos.

## Lo que hay que hacer

1. En src/pipeline/plan.ts, al clasificar dos alternativas con unidad compartida, exige un indicio cuantitativo positivo. Reconoce los sustantivos de importe o magnitud que rigen «de» o «del» conforme a la regla (multa, recargo, SMI, alquiler, importe, salario, cuantía, precio, tipo) y los límites cuantitativos ya reconocidos. Con «de/del» sin ese indicio, conserva la ambigüedad. Aplica la regla por presencia del indicio cuantitativo, sin enumerar locuciones temporales. «SMI a partir de 2018 o 900 euros» bloquea la propuesta 2018-01-01. Conserva los contextos inequívocos del acumulado.
2. En la segunda cantidad del grupo, admite las cifras sin agrupar que ya reconoce C y la notación de millares con grupos completos de tres cifras, separados por punto, espacio normal, fino, inseparable o inseparable estrecho. Conserva la coma decimal y la unidad por período opcional. Consume la cantidad entera sin tomar una fecha completa ni su prefijo como importe. «multa de 2018 o 1.500 euros en 2015» conserva 2015-07-12 y rechaza 2018-01-01. Sin año independiente devuelve hoy. Limita la edición a estas dos familias. Mantén parsePlan, el reconocimiento de fechas completas, los artículos y el historial.
3. En tests/pipeline/plan.test.ts fija hoy = 2026-12-14 para las dos regresiones. Extiende las propiedades con contexto cuantitativo positivo, preposición sin ese indicio, notación agrupada y sin agrupar, decimal, unidad por período y fecha independiente. Cubre los cinco separadores, cantidades con dos o más grupos y controles negativos con fechas completas numéricas y artículos. Mantén los casos y propiedades de A a C. Comprueba el oráculo ampliado sin depender del reloj ni de un modelo.

## Comprobación previa

Coordinación confirmó ambas regresiones sobre C. El oráculo ampliado ejecutó 2408 comprobaciones con 272 discrepancias. Ejecuta las propiedades nuevas primero sobre el acumulado y registra el rojo.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Pruebas focales del clasificador puro. La verificación completa utiliza Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Empieza la mutación directamente por los seis tramos completos de C (1–50, 51, 52–58, 59–91, 92–101 y 102–115), ajustados a los límites de D. Reutiliza tmp_codex/focal.json y el cotejador del acumulado. Por tramo ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`, con los números de línea correspondientes. Coteja por multiplicidad contra la instrumentación completa, incluidos mutantes multilínea. Excluye ejecuciones parciales.

## Aceptación

El indicio cuantitativo permite consumir la alternativa con millares sin ocultar la fecha independiente. Ante contexto ambiguo se pide precisión. Pasan el oráculo ampliado, las propiedades y los controles anteriores. Mutación ≥ 85 % en plan.ts sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
