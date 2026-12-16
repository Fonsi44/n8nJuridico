# CONSUMOC · #0176

## Skills usadas

- `superpowers:test-driven-development` para aplicar CONSUMOB, conservar sus pruebas y observar los fallos de biblioteca y CLI antes de editar el código de producción.
- `superpowers:verification-before-completion` para repetir las comprobaciones y contrastar los resultados con los criterios del encargo.

## Bloqueado

- La prueba de Seatbelt de `herramientas/lib/ctx-aislado.test.mjs:155` devuelve EPERM al comprobar el eco TCP. Bloquea la ejecución estándar de Stryker durante su pasada inicial. La ejecución focal de la fuente autorizada completó la medición.

## Cambiado

- `herramientas/consumo.mjs` valida el día civil y la hora, calcula los límites locales y recorre los JSONL de los directorios de fecha con `--desde`.
- `herramientas/lib/consumo.mjs` selecciona los acumulados por instante, desempata por orden de línea y acota las llamadas y muestras al intervalo.
- `herramientas/lib/consumo.test.mjs` conserva las pruebas de B y añade regresiones de orden, empates, validación, límites, sesiones cruzadas, enlaces y cambios de hora con JSONL sintético.
- `tmp_codex/RESULTADO.md` recoge evidencia y el texto pendiente para la página de conocimiento.

## Encontrado

- En rojo, el caso 11:50/11:40/12:10 daba 2 M de entrada, 20 cacheados y 200 de salida. En verde exige 1 M, 10 y 100. El CLI de B aceptaba el 30 de febrero y las 24:00. Los minutos 60 ya tenían rechazo.
- El fallo de `git init` de CONSUMOB no se reproduce con `GIT_DIR=/nonexistent`. La prueba de `codex.test.mjs:815` limpia las variables locales de Git antes de crear su repositorio temporal.
- Se conserva la interpretación local de Node para cortes en horas repetidas o inexistentes durante el cambio de hora. La medianoche final se construye a partir del día civil siguiente, con independencia de la duración del día.
- Se conserva el tratamiento de B para timestamps de eventos. Los ausentes, los de tipo distinto a texto y los que `Date.parse` no puede interpretar quedan fuera del cálculo con corte. La validación por componentes corresponde a los argumentos del CLI.
- Pendiente para coordinación en `docs/conocimiento/paginas/herramientas-contexto.md`. Sustituir las dos claves del encabezado por:

  ```yaml
  fuentes: [herramientas/consumo.mjs, herramientas/linea.mjs, https://code.claude.com/docs/en/statusline, .graphifyrc, .graphifyignore, lefthook.yml, /Users/fonsi/Documents/corpushonduras/00_CONTROL/coordinacion/CLI.md]
  actualizado: 2026-12-16
  ```

  Texto completo para sustituir «Consumo de Codex»:

  > - **Consumo de Codex** con `node herramientas/consumo.mjs [--dia AAAA-MM-DD] [--desde HH:MM]`, por tipo de sesión.
  >   El día se interpreta en la zona horaria local y por defecto es hoy. Sin hora, el comando resume los registros
  >   completos del directorio del día. Con hora, lee una vez cada JSONL de los directorios de fecha de
  >   `~/.codex/sessions` sin seguir enlaces ni filtrar por fecha de modificación o inicio de sesión.
  >   Cuenta la actividad desde el corte local inclusive hasta la medianoche local siguiente exclusiva,
  >   incluidos los días de cambio de hora.
  >   Para cada sesión, resta el último acumulado por instante anterior al corte del último acumulado por instante
  >   del intervalo, en entrada, entrada cacheada y salida. A igualdad de instante prevalece la última línea.
  >   Si falta una muestra anterior al corte, usa base cero y el resultado puede incluir consumo previo.
  >   Las fechas ausentes o inválidas quedan fuera del cálculo temporal. Entra en el informe cada sesión con
  >   una llamada o muestra acumulada en el intervalo. Una sesión con solo llamadas aporta cero tokens.
  >   Se conservan los metadatos de clasificación.
  >   El 14/12 se registraron 1.300 M de entrada, el 71 % del repo principal, con 121 k de contexto reenviado
  >   por llamada.

## Órdenes ejecutadas

| Orden | Código y resultado |
| --- | --- |
| `shasum -a 256 docs/encargos/RECIBOS/20261215_CONSUMOB/codex.diff` | 0. Coincide con `89aa08851349eedb74221cec1c79dd59e01a8015295ecdadd9d96fd6e7796afe`. |
| `git apply --check --exclude=docs/conocimiento/paginas/herramientas-contexto.md docs/encargos/RECIBOS/20261215_CONSUMOB/codex.diff` | 0. |
| `git apply --exclude=docs/conocimiento/paginas/herramientas-contexto.md docs/encargos/RECIBOS/20261215_CONSUMOB/codex.diff` | 0. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` (rojo) | 1. 8 aprobadas y 9 fallos esperados. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/consumo.test.mjs` (verde) | 0. 17 aprobadas. |
| `node herramientas/saber.mjs lint` | 0. 29 páginas. Avisos de tamaño en CLAUDE.md y docs/DECISIONES.md. |
| `cmp pnpm-lock.yaml ../consumob/pnpm-lock.yaml` y copia local de dependencias con `cp -cR` | 0. Los lockfiles coinciden. El ajuste de entorno `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` evita que pnpm reinstale las dependencias copiadas. |
| `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs` | 1. 410 de 411. Seatbelt devolvió EPERM en la sonda de eco TCP. Pasó la prueba de Git que fallaba en B. |
| `env -u GIT_DIR node --test herramientas/lib/*.test.mjs` (primer intento) | 1. 385 de 388. Seatbelt y dos importaciones fallidas durante la reinstalación de dependencias. |
| `env -u GIT_DIR node --test herramientas/lib/*.test.mjs` (reintento con dependencias locales) | 1. 410 de 411. El mismo fallo de Seatbelt que con `GIT_DIR=/nonexistent`. |
| `pnpm verificar --sin-mutantes` (primer intento, en una base propia) | 1. La reinstalación automática falló por DNS. La creación y eliminación de la base temporal dieron 0. |
| `pnpm verificar --sin-mutantes` (reintento con dependencias locales) | 0. Tipos, ESLint, cobertura y duplicados. 91 archivos de prueba, 2883 pruebas aprobadas y 3 omitidas. Base temporal propia en `127.0.0.1:5433`, creación y eliminación con código 0. |
| `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs` (primer intento) | 1. La reinstalación automática falló por DNS. |
| `env -u GIT_DIR pnpm mutar:herramientas --mutate herramientas/lib/consumo.mjs` (reintento con dependencias locales) | 1. Stryker instrumentó una sola fuente y abortó durante la pasada inicial, con 410 de 411 pruebas por Seatbelt. |
| `env -u GIT_DIR ../consumob/node_modules/.bin/stryker run tmp_codex/stryker-consumo.json` | 0. Solo biblioteca de consumo y su suite. 108 mutantes eliminados de 115 (93,91 %), 7 supervivientes y 0 agotados. Verificado en el informe JSON por fuente. |
| `git diff --check` | 0. |

Siguiente paso: auditar el cambio y trasladar el texto pendiente a la página de conocimiento.
