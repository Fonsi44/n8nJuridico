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

# CONSUMOB — Calcular consumo de Codex solo desde la hora solicitada

Complejidad: media (límites temporales y contadores acumulados)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0176 (`pjm search 'consumo --desde'`). El código nació en `709a59c`, sin ID de tarjeta en el historial del archivo. Se propone CONSUMOB como identificador de reparación. Lee la sección «Consumo de Codex» de `docs/conocimiento/paginas/herramientas-contexto.md`.

El CLI filtra por hora de modificación del archivo y `resumirSesion` devuelve el último acumulado completo. Una sesión que cruza el corte incluye consumo anterior a la hora solicitada.

## Lo que hay que hacer

1. Pasa el corte temporal del CLI al resumen de sesión. Con `--desde`, usa las fechas de los eventos. Emplea como base el último acumulado anterior al corte y réstalo del último acumulado del intervalo para entrada, entrada cacheada y salida. Las llamadas a herramientas del intervalo son las fechadas desde el corte inclusive. Conserva los metadatos de clasificación aunque sean anteriores al corte. Excluye del resumen del intervalo las sesiones sin actividad fechada en él. Trata fechas ausentes o inválidas como eventos sin información temporal para el corte. Sin `--desde`, conserva el total y la compatibilidad con los registros anteriores.
2. Mantén la fecha y la hora locales para interpretar los argumentos del CLI. La selección por hora de modificación puede usarse solo si no excluye por sí sola una sesión con eventos en el intervalo. Describe la semántica observada cuando la primera muestra acumulada disponible es posterior al corte. Una sesión que empieza en el intervalo tiene base cero.
3. Usa JSONL sintético para comprobar el caso de la incidencia, el corte exacto, sesiones a ambos lados, llamadas y tasas del intervalo, diferencias de cacheada y salida, metadatos anteriores y comportamiento sin corte. Incluye una comprobación del CLI con un origen temporal de datos sintéticos, sin abrir ni copiar sesiones reales. Actualiza la página de herramientas de contexto con el alcance del filtro.

## Comprobación previa

Sonda Node de solo lectura sobre `resumirSesion` real con dos eventos sintéticos, acumulados de 9 M a las 09:00 y 10 M a las 13:00. El corte local de las 12:00 devolvió 10 M de entrada frente a 1 M esperado. Postgres queda fuera porque se agregan registros JSONL locales.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `pnpm verificar --sin-mutantes`
- `node herramientas/saber.mjs lint`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs`

## Archivos que puedes tocar

- `herramientas/consumo.mjs`
- `herramientas/lib/consumo.mjs`
- `herramientas/lib/consumo.test.mjs`
- `docs/conocimiento/paginas/herramientas-contexto.md`
- `tmp_codex/RESULTADO.md`

## Aceptación

El informe del intervalo devuelve 1 M en el caso de la incidencia y basa todas sus métricas en el mismo corte. La consulta del día sin hora conserva el resumen actual. Registra el rojo, el verde y al menos el 85 % de mutación en la biblioteca. El ejecutable queda fuera del patrón de mutación y se comprueba desde CLI.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
