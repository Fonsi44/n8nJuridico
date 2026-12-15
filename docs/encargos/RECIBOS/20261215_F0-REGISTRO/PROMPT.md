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

# F0-REGISTRO · Mantener el error fijo si falla su registro
Complejidad: baja
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0189 (P3). Rama nueva desde main por coordinación. F0-ERRORES fija «Error interno del pipeline» y limita el evento de diagnóstico. Lee src/server/chat.ts como antecedente de aislamiento de la escritura.

## Lo que hay que hacer

1. En abstainOnError, aísla solo el intento de registrar un fallo inesperado. Intenta emitir el evento estructurado existente una vez. Aunque falle el registro, conserva el Error nuevo con el texto fijo, sin causa ni datos de ninguno de los dos fallos. Mantén las abstenciones tipadas, los errores de orden de artículos y el registro en la ruta normal. El registrador compartido queda fuera del encargo.
2. En ambas entradas públicas, runQuestion y createRunQuestion, cruza fallos inesperados de progreso y del modelo con escritura normal o stderr.write que lanza. Reproduce primero el fallo de planning con stderr defectuoso. Cada caso debe comprobar el Error fijo, ausencia de causa y de mensajes, pregunta y datos de ambos fallos en salida y pila, un único intento de escritura con campos permitidos, y que la ruta de progreso se detiene antes del modelo. Conserva un control tipado que atraviese la misma entrada sin convertirse en error interno. Restaura el espía siempre. Usa proveedor inventado y datos sintéticos.

## Comprobación previa

La incidencia #0189 se reproduce con runQuestion, emit que lanza durante planning y stderr.write que lanza al registrar. Sale el mensaje de stderr y puede acabar como motivo en el informe. Obtén rojo con la aserción del Error fijo antes de editar el producto.

## Archivos que puedes tocar

- `src/pipeline/run.ts`
- `tests/pipeline/run.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. El envoltorio de producto usa Postgres efímero en las verificaciones que lo requieren.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/pipeline/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/run.ts
git diff --check
git diff --cached --check
```

## Aceptación

Rojo inicial y verde posterior en ambas entradas, con el mismo error fijo si falla el registro. Conserva el diagnóstico permitido y los controles previos. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
