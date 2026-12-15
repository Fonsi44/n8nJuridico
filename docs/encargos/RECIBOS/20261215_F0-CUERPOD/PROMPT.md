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

# F0-CUERPOD · Conservar la lectura y el resultado del SDK
Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee en tmp_codex/mesa/coordinador F0-CUERPOC.resultado.md y F0-CUERPOC.d32.md, además de las reglas y oráculos de la tarjeta.

Cierra #0188 y conserva el cierre de #0193 sobre el índice acumulado de F0-CUERPOC. Aplica la regla de equivalencia ampliada de regla-cuerpo.md y los dos oráculos facilitados por coordinación. Lee F0-CUERPOC.d32.md y el RESULTADO de C. Los tres P2 afectan a la ruta compartida normal y beta.

## Lo que hay que hacer

1. Mantén el APIPromise original y deja que el SDK determine cuándo lee json, incluidos getters propios y heredados. No leas el valor anticipadamente ni repitas el acceso. Respeta los descriptores, los objetos no extensibles y el receptor original. Invoca tanto método como getter con Reflect.apply, sin consultar su propiedad call. Ante una frontera que no permita observar, deja que el SDK lea normalmente. No toques prototipos ni instales dos observadores.
2. Restaura el descriptor o elimina la propiedad temporal cuando sea posible. Desactiva la captura siempre y suelta referencias a reservas y errores, incluso si json sella o congela la respuesta. Un fallo de restauración no puede sustituir la resolución o el rechazo exacto del SDK. El éxito válido liquida exactamente una vez, aunque json congele this y la propiedad ya no se pueda retirar. Conserva metadatos y receptor.
3. Mantén las reglas de C. APIConnectionError tiene prioridad, con su política de reintentos y reserva por intento. Conserva HTTP explícito. Solo un SyntaxError observado al ejecutar json y que escape idéntico acredita el diagnóstico de cuerpo. Un SyntaxError de éxito con lectura no observable se propaga intacto y retiene la reserva sin cargo ni diagnóstico de cuerpo. Los fallos posteriores observables conservan su tratamiento interno. Para #0193 usa clases fijas y causa segura sin nombre personalizable, cuerpo, mensaje ni cabeceras.
4. Antes de editar, obtén rojo para los tres P2 por la interfaz real. Compara con el SDK directo en normal y beta, usando transporte sintético. Cruza método y getter propios y heredados, descriptores alterables y fijos, receptor extensible o cerrado, getter que falla solo al primer acceso, getter y método con call propio nulo y json que sella o congela this. Comprueba orden y número de accesos y llamadas, receptor, metadatos, rechazo original, restauración posible y desactivación cuando sea imposible. Mantén JSON inválido, nulo, corte convertido en conexión, fallo posterior, reintentos, saldo y privacidad.
5. Con Postgres efímero y guarda DATABASE_URL y N8N_VERIFICAR = 1, amplía el grupo «cuerpo ilegible con reserva en Postgres» con el éxito cuyo json congela this. Exige cargo exacto acreditado y reserva liquidada una sola vez, sin reintento ni liberación indebida. Para lectura incierta conserva los controles de reserva retenida sin asiento y conciliación exacta con acreditación externa simulada. Sin API, gasto ni datos reales.

## Comprobación previa

D32 obtuvo los tres P2 con el APIPromise instalado. En mesa, `node tmp_codex/mesa/coordinador/regla-cuerpo.cjs` y `node tmp_codex/mesa/coordinador/regla-observador.cjs` pasaron 48 combinaciones sintéticas cada uno con el SDK directo. Ejecuta las copias facilitadas y contrástalas con las regresiones de ambas rutas del producto.

## Archivos que puedes tocar

- `src/llm/anthropic.ts`
- `tests/llm/anthropic-cuerpo.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Reutiliza el focal de C con anthropic-cuerpo.test.ts, provider.test.ts y reserva.test.ts.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-cuerpo.cjs
timeout -k 8 280 env GIT_DIR=/nonexistent node tmp_codex/mesa/coordinador/regla-observador.cjs
timeout -k 8 280 env -u N8N_VERIFICAR DATABASE_URL=postgres://test:test@127.0.0.1:1/test pnpm test tests/llm/anthropic-cuerpo.test.ts -t 'cuerpo ilegible con reserva en Postgres'
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/llm/anthropic-cuerpo.test.ts tests/llm/provider.test.ts tests/llm/reserva.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Ejecuta los tramos desde el inicio con `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/llm/anthropic.ts:INICIO-FIN tmp_codex/focal.json`. Usa los cinco tramos de C como referencia, ajustados a la fuente final. Coteja todos los informes completos con el inventario de Instrumenter.instrument() de la fuente íntegra con los mismos ajustes. Compara ruta, posiciones inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea.

## Aceptación

Los tres rojos pasan a verde, pasan ambos oráculos y los casos de C. La guarda Pg se demuestra y los asientos, reservas y diagnósticos cumplen las propiedades. Mutación ≥ 85 % de muertos sobre puntuables. Los tiempos agotados no acreditan muertes. Registra en RESULTADO códigos, tiempos, recuentos y skills usadas.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.
