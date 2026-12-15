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
