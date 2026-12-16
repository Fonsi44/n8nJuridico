# CONSUMOD — Ignorar líneas JSONL sin evento sin interrumpir el cálculo

Complejidad: media (entrada histórica, acumulados y contrato temporal)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

Desde la primera orden usa `export pnpm_config_offline=true pnpm_config_verify_deps_before_run=false`. Sin red. Solo dependencias locales con lockfile congelado. Si falta caché, deja constancia del bloqueo y no intentes descargar. Mantén la cola común de pesado, sin redefinir N8N_PESADO_DIR ni TMPDIR para crear otra cola.

## Antecedentes

Repara #0176 de 709a59c. Coordinación devolvió C el 16/12 a las 14:28 y aceptó la regla y el corpus a las 14:29. Lee ENCARGO.md, RESULTADO.md y el dictamen disponible en `docs/encargos/RECIBOS/20261216_CONSUMOC/`, la sección de consumo de `docs/conocimiento/paginas/herramientas-contexto.md` y D21 y D24. La página sigue ocupada. Coordinación asume D21.

## Lo que hay que hacer

1. En tu árbol nuevo comprueba `shasum -a 256 docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff` contra `5261c0421496efea1364a9bffb907d355035ce1cd619804b569f6290ec990536`. Ejecuta `git apply --check docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff` y luego `git apply docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff`. Ante divergencia registra el bloqueo sin forzar. Entrega el acumulado con todas las pruebas de C. No edites sus recibos ni su árbol.
2. En resumirSesion de herramientas/lib/consumo.mjs, después de JSON.parse y antes de acceder a payload, procesa solo objetos no nulos que no sean arrays. Omite las demás líneas y continúa por la siguiente. Aplica en ambos modos. No descartes un archivo entero por una línea ni silencies errores de lectura. Mantén el esquema interno de eventos, la clasificación y la semántica temporal de C.
3. En JSDoc y en Encontrado de RESULTADO precisa la diferencia entre fecha civil de --dia y timestamp del evento. Con --desde solo se atribuye consumo o llamada si el timestamp es texto y Date.parse no devuelve NaN, dentro del intervalo correspondiente. Date.parse admite normalizaciones. Conserva los metadatos de contexto y la semántica sin corte. Incluye la sustitución completa de «Consumo de Codex» pendiente en C, con fuentes, fecha, ejemplo histórico, alcance de lectura, empates, exclusión de la medianoche siguiente y posible sobreestimación por base cero. Deja página e índice intactos.

## Comprobación previa

El parche de C aplica limpio en fbab5e93. Cotejé los blobs bca3110c y 48f770a8 del CLI y la biblioteca. Con Node v24.22.2, HOME virtual y archivos sintéticos, el CLI de C falla al acceder a payload de null en un registro del 29/11 al consultar el 15/12 desde 00:00. Coordinación lo reprodujo con directorios temporales. En UTC y Europe/Madrid se cuenta el 2 de marzo la llamada del 30 de febrero normalizado. En ambas zonas el 31/12/9999 desde 00:00 se cuenta la última llamada del día y se excluye la de medianoche siguiente. El supuesto fallo de año expandido queda descartado. No cambies el calendario por esa hipótesis. No interviene Postgres.

## Archivos que puedes tocar

- `herramientas/consumo.mjs`
- `herramientas/lib/consumo.mjs`
- `herramientas/lib/consumo.test.mjs`
- `tmp_codex/RESULTADO.md`

## Tests

Usa solo datos sintéticos. Extiende escenarioCli de C con HOME temporal y zona parametrizable por proceso hijo. Nunca abras sesiones reales.

- Reproduce el rojo con null literal en un archivo del 2026-11-29 y una llamada válida en otro del 2026-12-15. Con --dia 2026-12-15 --desde 00:00 exige salida 0, una sesión y una llamada. Repite con ruido dentro del archivo vigente y una muestra válida también sin corte.
- En la biblioteca compara el resultado completo de una secuencia válida con el de la misma secuencia intercalando al inicio, en medio y al final JSON roto, null, números, cadenas, booleanos y arrays incluso con objetos dentro. Incluye contexto, muestra base, muestra final y llamada. Sin eventos válidos exige null en ambos modos. Mantén acumulados de entrada, caché y salida, sesiones de solo llamadas y metadatos originales.
- Contrasta --dia 2026-02-30 rechazado con una llamada fechada 2026-02-30T12:00:00Z que sí cuenta el 2 de marzo. Cubre timestamps ausentes, no textuales y no interpretables. Conserva las regresiones de C de orden, empates, enlaces, cruce de día y horario de verano.
- Para UTC y Europe/Madrid ejecuta el CLI con --dia 9999-12-31 --desde 00:00 y horas locales sin sufijo en el archivo del día. Prueba 9999-12-31T23:59:59 y +010000-01-01T00:00:00 por separado y juntas. Exige una llamada, cero sesiones y una llamada respectivamente.

Ejecuta desde la raíz con cola común también en reintentos, máximo cinco minutos por orden.

- `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`
- `env -u GIT_DIR node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs`

## Aceptación

El ruido no altera resultados ni aborta el recorrido. El CLI y el texto documental concuerdan sobre los límites y la normalización. Registra rojo y verde, órdenes y diferencias de entorno. Exige al menos 85 % de mutación por fuente incluida sin computar agotados como eliminados. Documenta cualquier bloqueo de Seatbelt sin alterar controles ni dar por verde una orden pendiente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
