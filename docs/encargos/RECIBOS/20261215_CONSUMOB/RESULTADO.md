# CONSUMOB — Consumo de Codex desde la hora solicitada

## Skills usadas

- `superpowers:test-driven-development` para reproducir #0176 con JSONL sintético y comprobar el rechazo de fechas con tipo incorrecto antes de corregir ambos casos.
- `superpowers:verification-before-completion` para cotejar los resultados de las pruebas, el lint y la mutación.
- `cierre-de-sesion` para comprobar la documentación y dejar este recibo al coordinador. Consulté `encargo-codex`, cuyo procedimiento corresponde al coordinador.

## Bloqueado

- La suite de herramientas y la ejecución estándar de Stryker con `GIT_DIR=/nonexistent` encontraron el mismo fallo ajeno al cambio en `herramientas/lib/codex.test.mjs:815`. Su `git init` hereda esa variable e intenta escribir en `/nonexistent`. El archivo queda fuera de este encargo.
- La vía habitual de `pnpm verificar --sin-mutantes` recibió «permission denied» al abrir el socket de Colima. La verificación se completó al crear y eliminar una base propia mediante `psql` en el puerto autorizado, pasando su URL por la vía que admite el verificador de CI.

## Cambiado

- `herramientas/consumo.mjs`: interpreta el corte en la zona local y lo pasa a la biblioteca sin descartar registros por su hora de modificación.
- `herramientas/lib/consumo.mjs`: separa acumulado previo y final para las tres cantidades de tokens, cuenta llamadas desde el corte inclusivo y conserva los metadatos de clasificación.
- `herramientas/lib/consumo.test.mjs`: añade regresiones de biblioteca y una prueba de CLI con un directorio temporal de sesiones sintéticas.
- `docs/conocimiento/paginas/herramientas-contexto.md`: documenta el alcance por fecha local, la base cero y el tratamiento de fechas ausentes o inválidas.
- `tmp_codex/RESULTADO.md`: registra alcance, decisiones y comprobaciones.

## Encontrado

- El CLI devuelve **1,0 M** de entrada, **0,2 M** de salida y **1.000 k por llamada** para la sesión que pasa de 9 M a 10 M. La biblioteca también acredita los **0,7 M** de entrada cacheada del intervalo.
- Si la primera muestra fechada disponible cae en el intervalo, la base es cero. El acumulado entero puede incluir consumo previo cuando la sesión ya existía. Con llamadas fechadas y sin muestra del intervalo se cuentan las llamadas y los tokens quedan a cero.
- La consulta sin hora conserva el último acumulado completo y cuenta también las llamadas de registros antiguos sin fecha. La prueba del CLI fijó `TZ=Europe/Madrid` y usó únicamente JSONL sintético.
- El lockfile del repositorio principal coincide con el del encargo. Se reutilizaron sus dependencias instaladas tras fallar las descargas por DNS y se mantuvo el ámbito de mutación en la biblioteca de consumo.

## Órdenes ejecutadas

| Orden | Salida y resultado |
|---|---|
| Lectura de `AGENTS.md`, `docs/README.md`, página citada, skills, fuentes y configuración de pruebas | 0. |
| `pjm search 'consumo --desde'` desde el repo principal | 0. Confirma #0176. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` antes del cambio | 1. Tres regresiones en rojo. Fallaban las cantidades y llamadas del intervalo, la exclusión de una sesión anterior y la selección por fecha en el CLI. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` con el caso sintético de fecha numérica | 1 antes de la validación del tipo. 0 al verificar el resultado final, 6 de 6. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1. Primer intento sin dependencias, 336 de 339. Con dependencias, 361 de 362 y el fallo de `git init` registrado arriba. |
| `node herramientas/saber.mjs lint` | 0. 28 páginas. Avisos de topes para `CLAUDE.md` y `docs/DECISIONES.md`. |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` y reintento en línea con almacén temporal | 1 y 1. Faltaba un paquete en el almacén y el registro npm no resolvía por DNS. |
| Comparación del lockfile con `shasum` y copia de dependencias con `cp -cR` | 0. Lockfiles idénticos y copia local operativa. |
| `docker ps` y `pg_isready -h 127.0.0.1 -p 5433` | 1 y 0. Socket de Docker denegado y puerto Postgres disponible. |
| `pnpm verificar --sin-mutantes` | 1 en la ejecución habitual por el socket de Docker, tras intentos que dispararon la reinstalación de pnpm. Los dos primeros reintentos con base propia dieron 1 por dependencias incompletas y por el formato del nombre temporal. La ejecución final dio 0 con una base temporal propia con el patrón del verificador en `127.0.0.1:5433`: tipos, ESLint, cobertura y duplicados, con 88 archivos de prueba, 2168 pruebas aprobadas y 3 omitidas. La base temporal se eliminó. |
| `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs` | 1. Tras resolver la instalación, la ejecución inicial de Stryker obtuvo 361 de 362 y se detuvo por el fallo de `git init`. |
| `GIT_DIR=/nonexistent stryker run tmp_codex/stryker-consumo.json` con el binario instalado del proyecto | 0. Configuración derivada de la del repositorio con umbral del 85 % y runner limitado a `consumo.test.mjs`. Resultado final **92,93 %**, 92 mutantes eliminados de 99. |
| `git diff --check` | 0. |

Siguiente paso: auditar CONSUMOB y registrar el fallo de aislamiento de la prueba de Codex por separado.
