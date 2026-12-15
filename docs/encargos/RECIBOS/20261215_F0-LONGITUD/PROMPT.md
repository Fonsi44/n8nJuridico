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

# F0-LONGITUD · Rechazar longitudes imposibles antes de liquidar
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0190 (P3). Rama nueva desde main por coordinación. Aplica la frontera común de F0-RESERVASD, con tmp_codex/mesa/coordinador/regla-reservas.md como antecedente. El defecto se reprodujo en SQL con una colección manipulada desde JS.

## Lo que hay que hacer

1. En el settle común de createPgSpendStore, tras Array.isArray, lee length una sola vez. Exige un número entero entre 0 y 2³²−1 inclusive, sin coerción. Rechaza longitudes negativas, fraccionarias, no numéricas, no finitas o superiores al límite antes de leer índices, proyectar cargos, enviar SQL o avisar. La misma validación cubre settle directo y reconcile tras confirmar completed. Conserva el mensaje de entrada inválida vigente, la proyección explícita y la atomicidad. Un array vacío válido conserva la liquidación de coste cero. El máximo válido es un límite del tipo array de JS, sin introducir límites de negocio.
2. En la prueba focal usa un Proxy de un array real con cargo de 45 micros. Reproduce el NaN por reconcile antes de editar. Parametriza ambas vías y las clases de entrada inválida, incluidos NaN, ambas infinidades, negativos, fracciones, número entero superior a 2³²−1, cadena numérica, undefined, bigint y objeto con conversión observable. Comprueba lectura única de length, ausencia de coerción y de lectura de índices. Incluye una lectura alternante cuyo primer valor válido se respeta y controles de array vacío y no vacío válidos. Para el límite superior válido, usa un centinela al leer el primer índice y comprueba que alcanza la proyección sin recorrer el resto.
3. En Postgres efímero usa createPgSpendStore y la guarda existente pruebaPg, que exige DATABASE_URL y N8N_VERIFICAR=1. Para ambas vías y cada clase de rechazo comprueba en SQL que persiste la reserva exacta y que ni la tabla de cargos ni los avisos cambian. Corrige la entrada y reintenta con la misma identidad. Comprueba en micros que se asienta una única vez el cargo de 45, se retira la reserva correcta y se avisa una sola vez. Mantén controles anteriores de concurrencia, confirmación y proyección. Sin medición ni API real.

## Comprobación previa

Registra el rojo de #0190 con el almacén real. El Proxy pasa Array.isArray y NaN hace que el bucle recorra cero cargos. La liquidación de la colección vaciada consume la reserva en vez de rechazarla.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Usa el nombre «longitud de cargos en Postgres» para las pruebas nuevas con guarda.
```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/reserva.test.ts -t 'longitud de cargos en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check
git diff --cached --check
```

## Aceptación

Rojo inicial y verde posterior. Ningún rechazo modifica la reserva, gasto o avisos, y el reintento válido concilia exactamente. Pruebas nuevas omitidas con URL ficticia y sin la marca. Mutación ≥ 85 % de muertos sobre puntuables, sin atribuir muertes a tiempos agotados. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código, duración y recuentos.
No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
