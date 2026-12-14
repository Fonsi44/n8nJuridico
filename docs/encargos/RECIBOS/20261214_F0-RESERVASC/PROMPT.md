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

# F0-RESERVASC · Conservar los cargos al proyectar la lista por índice
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

#0168. Después de la segunda devolución, coordinación fijó la regla general y el oráculo en tmp_codex/mesa/coordinador/regla-reservas.md y regla-reservas.cjs. Este encargo aplica esa regla sobre el diff de F0-RESERVASB que queda en el índice del mismo worktree. Conserva los cambios de A y B.

## Lo que hay que hacer

1. En settle, dentro de createPgSpendStore en src/llm/budget.ts, captura la longitud inicial de charges y recorre los índices desde 0 hasta longitud menos uno. Materializa un array ordinario nuevo de objetos propios que contengan provider, model, inTok, outTok y micros calculados con el redondeo actual. Conserva duplicados, orden y cardinalidad. Evita map, Array.from, spread y los iteradores sobre la lista original. Si no se puede proyectar un cargo válido, propaga el fallo antes de borrar la reserva o deja que la sentencia revierta íntegramente. Una lista realmente vacía conserva el comportamiento actual.
2. En tests/llm/reserva.test.ts traslada la propiedad delimitada por regla-reservas.cjs a las entradas públicas settle y reconcile. Comprueba en la frontera SQL del código real los cinco campos en orden, con duplicados y lista vacía. Genera casos ordinarios y listas con subclase, map reemplazado, especie manipulada, iterador redefinido y filas con toJSON o metadatos ajenos. El oráculo toma la lista ordinaria anterior a la modificación y redondea hacia arriba en micros.
3. En Postgres efímero comprueba ambas vías con 60 micros reservados, 45 acreditados y tope de 100. Usa listas alteradas, verifica el cargo completo, callback único de 45n, retirada de la reserva exacta y saldo de 55. Comprueba que, si no se puede obtener un cargo válido de la lista, la reserva exacta sigue disponible para liquidar de nuevo y no aparecen asientos ni callbacks parciales. Conserva la confirmación vacía real, la concurrencia y la reversión de A y B.
4. En la constante pruebaPg de línea 126 del acumulado exige DATABASE_URL y N8N_VERIFICAR === '1'. Aplica esa guarda a las siete pruebas de A y las dos de B, y reutilízala en las nuevas de C que usan Postgres. Mantén intactas las pruebas preexistentes y sus guardas.

## Comprobación previa

Coordinación reprodujo con el código real en la frontera SQL la pérdida de un cargo de 45 micros mediante una subclase, map reemplazado o una especie que altera la representación. Ejecuta las propiedades primero sobre el acumulado y registra el rojo.

## Archivos que puedes tocar

- `src/llm/budget.ts`
- `tests/llm/reserva.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Solo Postgres efímero del envoltorio. Registra el resultado focal en rojo y verde.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/reserva.test.ts tests/llm/budget.test.ts tests/llm/provider.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/budget.ts
git diff --check
git diff --cached --check
```

## Aceptación

El libro asienta cada cargo acreditado y conserva tanto el saldo como la notificación. Ante un fallo de lectura de la lista se conserva la reserva exacta. La propiedad preserva orden y cardinalidad y las pruebas con Postgres verifican ambas vías de liquidación. Mutación ≥ 85 % sin contar tiempos agotados como mutantes muertos. En tmp_codex/RESULTADO.md registra Bloqueado, Cambiado, Encontrado, Órdenes ejecutadas y Skills usadas con código de salida, duración y recuentos.

No hagas commit. No pares a preguntar. Si hay un bloqueo, documéntalo y continúa con las comprobaciones independientes.
