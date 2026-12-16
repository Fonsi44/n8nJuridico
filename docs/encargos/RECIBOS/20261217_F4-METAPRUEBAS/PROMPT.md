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

# F4-METAPRUEBAS · Verificar la atribución en el pendiente y el definitivo

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Pedido 000444 del 17/12 por #0281, #0282 y #0283 de 235315. Fiabilidad de #0009 sobre 869257b9. Lee docs/encargos/RECIBOS/20261216_F4-METADATOS/REVISION.md y docs/conocimiento/paginas/trampas-encargos.md. Coordinación facilita tmp_codex/mesa/redactor/metadatos-rojo.cjs como referencia. No dependas de esa ruta en la suite.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

1. Añade en tests/eval/run.test.ts una prueba integrada con prepararEvaluacion(bateriaConcurrente(2)) y ejecutarReplicas(opciones, 3) en serie. Usa limitarModeloEval(createAnthropicProvider(...), ...) con cliente y almacén falsos, sin depositar manualmente. Crea una petición de verificador por caso. El cliente devuelve el mismo texto sintético ilegible y en orden max_tokens con output_tokens 37 y end_turn con 19. Conserva la causa real del rechazo del limitador en la abstención. Exige dos envíos, una liquidación correcta por envío y sin release. El almacén puede mutar el cargo después de comprobar el valor para demostrar que la captura es previa.

2. La primera réplica termina con código 2. Captura el pendiente real con datos justo antes de su borrado mediante el doble de rm ya existente en :27 y :975, delegando en la función original y restaurando en finally antes de limpiar. No dependas de una segunda réplica. Lee el definitivo desde disco. Exige identidad de lote, archivo y réplica. Para ambos usa comprobarDiagnostico y compara con toStrictEqual una lista esperada independiente y ordenada de dos filas disponibles json_ilegible con las parejas anteriores. Sin ordenar ni reconstruir la esperanza a partir del informe. Contrasta también orden de casos, los tres contadores, dos causas propias y ausencia de marca privada. No compares todo el resumen entre pendiente y definitivo porque cambia la etiqueta.

3. Mantén los casos anteriores, comprobación de historiales y límites. Sin editar fuentes, ganchos, configuraciones, dependencias, juez ni medición.

## Comprobación previa

Sonda local en memoria con node --import tsx sobre metadatos-rojo.cjs, dos casos y lectura antes de rm. En ambos archivos obtuve las dos parejas exactas en orden. Al pasar una copia de la petición al proveedor ambas filas pasan a no_disponible. Invertir las filas en una copia del definitivo o vaciar las del pendiente falla la comparación estricta. La inversión conserva conteos y tamaño. Sin concluir causa de fallos históricos.

## Archivos que puedes tocar

- tests/eval/run.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD mediante controles negativos en memoria con clon, inversión y vaciado solo del pendiente. Acredita que el oráculo falla por el motivo correcto en cada control y pasa en los dos archivos reales. No dejes mutaciones ni modifiques producción.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/run.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```


## Aceptación

Focal y verificación verdes. Sin fuente modificada. Incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas en tmp_codex/RESULTADO.md con tiempos, rc, rojo y verde y conciliación independiente de ambos archivos. No pares a preguntar.
