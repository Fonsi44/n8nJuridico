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

# F0-CUERPOF · Exigir una reserva por envío y acotar el diagnóstico de gasto
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-CUERPOE.resultado.md y F0-CUERPOE.d32.md, además de las reglas y oráculos de la tarjeta.

Sobre el índice acumulado de F0-CUERPOE. Cierra #0222 y #0223, P2 y P3 de F0-CUERPOE.d32.md. Aplica la sección «Regla por envío y diagnóstico cerrado (revisión E)» de regla-cuerpo.md y el oráculo regla-envios.cjs. Lee el RESULTADO de E.

## Lo que hay que hacer

1. Desactiva los reintentos internos por petición con `{ maxRetries: 0 }` en `client.messages.create` y `client.beta.messages.create`, incluso si el cliente inyectado configura reintentos. Conserva la APIPromise original y `asResponse()`. Cada envío debe empezar solo después de obtener su propia reserva. Conserva el reintento de la aplicación, la retención por conexión, la liberación por HTTP explícito anterior a la frontera y la liquidación única de un éxito. Después de resolver `asResponse()` conserva toda reserva aún no liquidada si la operación falla. Preserva el tratamiento interno y las garantías #0217, #0188 y #0193.
2. Acota la clase que aparece en stderr y en la causa de gasto a constantes fijas. Conserva `DatabaseError` para el error auténtico de Postgres y el diagnóstico vigente de registro bloqueado. Para errores contables desconocidos usa la clase fija `Error`, sin consultar `constructor` ni `name`. Mantén las transiciones de bloqueo de E y sus efectos en saldo. El mensaje, clase privada y propiedades ajenas no salen.
3. En TDD usa SDK real con cliente `maxRetries: 2` y `fetch` simulado, en normal y beta. Cruza primer error de conexión, 429 y 500 con presupuesto para uno y dos intentos y un segundo envío exitoso cuando proceda. Comprueba orden de reservas, envíos y liberaciones. Con un solo importe disponible, una conexión retiene la reserva y el segundo envío se deniega. Un HTTP explícito libera y el reintento obtiene otra reserva aun si reutiliza el saldo liberado. Con saldo suficiente tras conexión, conserva la primera reserva y liquida una vez la segunda. Conserva los controles de timeout, agotamiento, fallo de lectura y fallos internos posteriores a `asResponse()`.
4. Prueba subclase privada y accesores de `name` o `constructor` que lanzarían al leerse en reserva, liberación y cálculo o liquidación. En beta fuerza un fallo al leer `iteration.type` después de obtener el array. Afirma causa y stderr con clase cerrada y sin centinelas, ninguna lectura de esos accesores, resultado contable y bloqueo donde corresponda. Conserva los controles con `DatabaseError` real.

## Comprobación previa

Reproducido con tsx sobre el proveedor de E y transporte sin red. Con `maxRetries: 2`, conexión seguida de éxito produce `reservar, pedir, pedir, liquidar`. Una respuesta beta cuyo getter `iteration.type` lanza una subclase sintética muestra esa clase en la causa y en stderr. Oráculo regla-envios.cjs ejecutado en mesa, 12 casos en verde.

## Archivos que puedes tocar

- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`

## Tests

Conserva las pruebas de E y los tres oráculos previos. Añade controles de saldo y liquidación en Postgres efímero con el envoltorio. Toda prueba nueva que abra Pg exige a la vez `N8N_VERIFICAR=1` y `DATABASE_URL`. Comprueba la guarda con una URL de prueba inaccesible sin la marca. Transporte simulado en todas las pruebas, sin API real.

Una orden cada vez, hasta cinco minutos. Usa el gestor normal con su configuración intacta. No definas ni cambies `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR`, `N8N_PESADO_PROCESOS` ni ninguna variable de la cola, aunque aparezca EPERM. Si impide verificar, comunícalo en RESULTADO y conserva la evidencia obtenida.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-envios.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-frontera.cjs
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Usa el focal acumulado y tramos completos desde el inicio. Parte de 1–77, 78–135, 136–191 y 192–231 de E, ajustados al archivo final. Ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Coteja todos los informes con el inventario del instrumentador de la fuente íntegra usando los mismos ajustes. Compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad, incluidos los mutantes multilínea.

## Aceptación

Las dos regresiones dan rojo en E y verde en F. Toda petición del SDK va precedida de reserva propia y el diagnóstico contable usa valores cerrados. Pasan los oráculos y los controles HTTP, SDK y Postgres. Mutación ≥ 85 % de muertos sobre puntuables. Los tiempos agotados se incluyen en el denominador y no acreditan muertes. Entrega RESULTADO con órdenes, estados, recuentos y cualquier bloqueo. Solo los dos archivos permitidos, sin datos ni gasto real.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
