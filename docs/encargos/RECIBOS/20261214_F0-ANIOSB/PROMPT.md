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

# F0-ANIOSB · Clasificar alternativas y tarifas sin perder el año real
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0172. Primera devolución de coordinación, reproducida con hoy = 2026-12-14. Parte del diff de docs/encargos/RECIBOS/20261214_F0-ANIOS/codex.diff en el índice del mismo worktree. Lee /Users/fonsi/Documents/n8nJuridico/docs/encargos/RECIBOS/20261214_F0-ANIOS/RESULTADO.md. Conserva los 78 casos anteriores y mantén F4-FECHAS aparcada.

## Lo que hay que hacer

1. En fechasExplicitas, considerar juntas las cifras alternativas coordinadas con «o» o «u» cuando la última lleva unidad. Si el primer miembro admite lectura de año y el contexto no determina una cantidad, conserva la ambigüedad del grupo completo. «SMI 2018 o 2019 euros» devuelve null tanto con propuesta 2018-01-01 como con 2019-01-01. Si un contexto cuantitativo gobierna ambas cifras, clasifica ambas como importes. Conserva las alternativas bajo prefijo de artículo y la ambigüedad de dos años independientes sin unidad.
2. Reconocer una unidad monetaria seguida de barra y período («día», «semana», «mes» o «año», singular o plural), con decimales y espacios opcionales en la tarifa. Consume la tarifa como cantidad completa antes de examinar un año posterior. «Alquiler de 3000 €/mes en 2015», «3000€/año en 2015», «3000 euros/mes en 2015» y «3000,50 €/mes en 2015» admiten la propuesta 2015-07-12 y rechazan 2016-07-12. Una tarifa sola devuelve hoy. Limita la barra a unidades de período completas y conserva el reconocimiento de fechas numéricas con barras.
3. Distinguir el límite cuantitativo con unidad («multa de hasta 3000 euros») del marcador temporal sin unidad («hasta 2015»). Reconocer «hasta», «al menos», «como máximo» y «como mínimo» dentro del contexto cuantitativo. Sin una fecha independiente, la multa devuelve hoy. Con una fecha independiente, el límite no cambia la fecha. Conserva «en 2019 euros» como ambiguo, las fechas completas y las referencias inequívocas a artículos.
4. En tests/pipeline/plan.test.ts añade los ejemplos concretos y propiedades fast-check. Varía dos años distintos de cuatro cifras, conector, caja y espacios en alternativas. Varía importe, decimales, unidad, período y año independiente en tarifas. Varía límite cuantitativo, unidad y fecha independiente. Por cada familia comprueba propuesta coincidente y distinta cuando hay año, y ausencia de fecha cuando corresponda. Incluye controles con prefijo de artículo, fecha con barras e historial en turnos separados. No modifiques parsePlan ni su política de reintentos.

## Comprobación previa

Coordinación observó sobre el acumulado 2018-01-01 en la alternativa de SMI y null en la tarifa mensual con año independiente y en «multa de hasta 3000 euros». Ejecuta primero las regresiones sobre ese índice y deja constancia del rojo.

## Archivos que puedes tocar

- `src/pipeline/plan.ts`
- `tests/pipeline/plan.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Estas pruebas ejercitan el clasificador puro, sin dobles de base. La verificación completa utiliza Postgres efímero.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Para mutación reutiliza la configuración focal y el cotejador del worktree descritos en RESULTADO.md. En el acumulado terminaron los tramos 1–50, 51, 52–84, 85–94 y 95–108. Recalcula sus límites tras el cambio. Divide el tramo del clasificador si vuelve a acercarse al plazo. Por tramo ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts:INICIO-FIN tmp_codex/focal.json`, con los números de línea correspondientes. Coteja el multiconjunto completo de mutantes, incluidos los multilínea, y descarta las ejecuciones parciales.

## Aceptación

La alternativa de SMI exige precisión. La tarifa y el límite cuantitativo dejan intacto el año independiente. Pasan los controles de fecha, artículo e historial y las pruebas previas. Mutación ≥ 85 % en plan.ts sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
