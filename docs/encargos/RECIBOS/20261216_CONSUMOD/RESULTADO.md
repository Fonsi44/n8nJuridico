# CONSUMOD · #0176

## Skills usadas

- `superpowers:test-driven-development` para aplicar C, reproducir el acceso a `payload` de `null` en la biblioteca y en el CLI, e introducir el filtro después del rojo.
- `superpowers:verification-before-completion` para cotejar el parche, los resultados y el alcance de las comprobaciones.

## Bloqueado

Las dos pasadas de la suite completa de herramientas y la pasada inicial de Stryker fallaron porque Seatbelt no pudo aplicar el perfil de la prueba de aislamiento (`sandbox_apply: Operation not permitted`). Los controles y la cola común se mantuvieron.

## Cambiado

- `herramientas/consumo.mjs` incorpora la validación civil y el recorrido temporal de C y precisa en JSDoc el contrato de los timestamps.
- `herramientas/lib/consumo.mjs` incorpora el cálculo temporal de C y omite las líneas cuyo JSON de nivel superior no es un objeto válido para el recorrido.
- `herramientas/lib/consumo.test.mjs` conserva la cobertura de C y añade ruido JSONL, normalización, timestamps descartados y el límite de año expandido con HOME sintético y TZ por hijo.
- `tmp_codex/RESULTADO.md` registra las pruebas y la sustitución documental para coordinación.

## Encontrado

- `--dia` exige una fecha civil real en formato `AAAA-MM-DD`. Con `--desde`, una muestra o llamada solo se atribuye al intervalo si su timestamp es texto, `Date.parse` devuelve un instante y este cae desde el corte inclusivo hasta la medianoche local siguiente exclusiva. Una muestra acumulada anterior con timestamp interpretable puede servir de base. `Date.parse` admite normalizaciones. En UTC y Europe/Madrid, `--dia 2026-02-30` sale con 2 y la llamada con timestamp `2026-02-30T12:00:00Z` cuenta el 2 de marzo. Las pruebas conservan la lectura de metadatos de contexto sin timestamp y la semántica sin corte.
- En ambas zonas, para el 31/12/9999 desde 00:00, el último segundo local solo da una sesión con una llamada. La medianoche del año siguiente sola da cero sesiones. Juntas dan una sesión con una llamada.
- El filtro va después de `JSON.parse` y antes de `payload`. Continúa por la línea siguiente en ambos modos. Los errores de lectura mantienen su tratamiento y los eventos objeto conservan el esquema y la clasificación de C.
- Coordinación asume D21. Pendiente en `docs/conocimiento/paginas/herramientas-contexto.md` sustituir estas claves del encabezado y la sección completa. La página y el índice quedan intactos.

  ```yaml
  fuentes: [herramientas/consumo.mjs, herramientas/linea.mjs, https://code.claude.com/docs/en/statusline, .graphifyrc, .graphifyignore, lefthook.yml, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md]
  actualizado: 2026-12-16
  ```

  > - **Consumo de Codex** con `node herramientas/consumo.mjs [--dia AAAA-MM-DD] [--desde HH:MM]`, por tipo de sesión.
  >   `--dia` exige una fecha civil válida y por defecto es hoy en la zona horaria local. Sin hora, el comando resume
  >   los JSONL completos del directorio del día. Con hora, lee una vez cada JSONL de los directorios de fecha de
  >   `~/.codex/sessions` sin seguir enlaces ni filtrar por fecha de modificación o inicio de sesión.
  >   En ambos modos omite las líneas con JSON roto o cuyo valor de nivel superior es nulo, un array o un valor primitivo.
  >   Con hora, atribuye muestras de consumo y llamadas desde el corte local inclusive hasta la medianoche local siguiente
  >   exclusiva, incluidos los días de cambio de hora. Para atribuir un evento, su timestamp debe ser texto, `Date.parse`
  >   debe devolver un instante y este debe caer en ese intervalo. `Date.parse` admite normalizaciones como interpretar
  >   `2026-02-30T12:00:00Z` como el 2 de marzo, aunque `--dia 2026-02-30` se rechaza.
  >   Para cada sesión, resta el último acumulado por instante anterior al corte del último acumulado por instante del
  >   intervalo, en entrada, entrada cacheada y salida. A igualdad de instante prevalece la última línea de cada grupo.
  >   Si falta una muestra anterior al corte, usa base cero y el resultado puede sobreestimar el consumo del intervalo.
  >   Entra en el informe cada sesión con una llamada o muestra acumulada en el intervalo. Una sesión con solo llamadas
  >   aporta cero tokens. Los metadatos de clasificación se conservan aunque no tengan un timestamp interpretable.
  >   El 14/12 se registraron 1.300 M de entrada, el 71 % del repo principal, con 121 k de contexto reenviado por llamada.

## Órdenes ejecutadas

Node v24.22.2, pnpm 12.8.1. pnpm offline y sin reverificación de dependencias antes de ejecutar. Dependencias ya disponibles con el lockfile existente. Los primeros cuatro intentos pesados desde context-mode recibieron EPERM al crear el ticket en la cola compartida. Los reintentos entraron en esa misma cola desde el ejecutor ordinario, con la salida en archivos y el resumen por context-mode. Datos sintéticos en `tmp_codex/`. Las comprobaciones pesadas usan la cola común y un límite de 285 s por intento, ampliado a 295 s en el tercer intento focal.

| Orden | Código y resultado |
| --- | --- |
| `pjm brief` y `pjm search '0176'` desde el repo principal | 0. Consulta de memoria, incluida la autorización para reparar #0176 sin rebajar controles. |
| `shasum -a 256 docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff` | 0. Coincide con `5261c0421496efea1364a9bffb907d355035ce1cd619804b569f6290ec990536`. |
| `git apply --check docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff` | 0 sobre `f9c77920`. |
| `git apply docs/encargos/RECIBOS/20261216_CONSUMOC/codex.diff` | 0. Solo los tres archivos de herramientas autorizados. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` en rojo | 1. 21/24. Los tres fallos esperados fueron `Cannot read properties of null (reading 'payload')`. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` en verde | 0. 24/24. |
| `node herramientas/saber.mjs lint` | 0. 29 páginas. Avisos de tamaño de `CLAUDE.md` y `docs/DECISIONES.md`. |
| `git diff --check` | 0. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- sh -c 'exec node --test herramientas/lib/*.test.mjs'` desde context-mode | 1. EPERM al abrir el archivo temporal de la cola. |
| `env -u GIT_DIR node herramientas/pesado.mjs ejecutar -- sh -c 'exec node --test herramientas/lib/*.test.mjs'` desde context-mode | 1. Mismo EPERM antes de las pruebas. |
| `pnpm verificar --sin-mutantes` desde context-mode | 1. Mismo EPERM antes de la verificación. |
| `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs` desde context-mode | 1. Mismo EPERM antes de Stryker. |
| `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs` | 1. 418/419. Único fallo por Seatbelt en `ctx-aislado.test.mjs:155`. |
| `env -u GIT_DIR node herramientas/pesado.mjs ejecutar -- node --test herramientas/lib/*.test.mjs` | 1. 418/419. Mismo fallo de Seatbelt. La prueba de inicialización de Git pasó en ambos entornos. |
| `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs` | 1. Instrumentó solo la biblioteca de consumo y la pasada inicial abortó con 418/419 por Seatbelt. |
| `psql` al Postgres local y `createdb` para la verificación de producto | 0 y 0. Base aislada en `127.0.0.1:5433`. |
| `pnpm verificar --sin-mutantes` con `DATABASE_URL` de la base aislada | 0. Tipos, ESLint, cobertura y duplicados. 92 archivos aprobados, 3015 pruebas aprobadas y 4 omitidas. |
| `dropdb --if-exists --maintenance-db=postgres` sobre la base aislada | 0. |
| `env -u GIT_DIR node herramientas/pesado.mjs ejecutar -- … stryker run tmp_codex/salidas/stryker-consumod-focal.json`, primer intento | 124. Esperó su turno en la cola compartida casi todo el plazo. Pasó la prueba inicial focal y se agotó el plazo antes del informe. |
| La misma mutación focal, segundo intento | 124. Esperó su turno casi todo el plazo. Instrumentó 125 mutantes de una fuente y pasó la prueba inicial focal antes de vencer el plazo. |
| La misma mutación focal, tercer intento | 0. Solo `herramientas/lib/consumo.mjs`, con su suite focal y la cola común. |
| Recuento por fuente en `tmp_codex/salidas/mutacion-consumod-focal.json` | 0. 116 eliminados de 125 (92,80 %), 9 supervivientes y 0 agotados. Umbral del 85 % alcanzado sin contar agotados como eliminados. |

Siguiente paso: auditar el acumulado, repetir la suite completa en un entorno donde Seatbelt permita aplicar el perfil y trasladar la sustitución a la página según D21.
