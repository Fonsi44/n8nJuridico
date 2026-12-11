# T23-MUTANTES

## Skills usadas

- `superpowers:using-superpowers` y `superpowers:brainstorming` para aplicar el diseño acotado del encargo, con lógica pura, CLI y configuración independiente.
- `superpowers:test-driven-development` para observar el rojo antes de cada implementación y comprobar el verde.
- `superpowers:requesting-code-review` para una revisión independiente de solo lectura y `superpowers:receiving-code-review` para reproducir los hallazgos antes de corregirlos.
- `superpowers:systematic-debugging` para aislar las restricciones de la cola, el lint estructural y el tiempo del runner.
- `superpowers:verification-before-completion` y `cierre-de-sesion` para contrastar resultados, alcance y pendientes al cerrar el recibo.

## Bloqueado

- `node herramientas/saber.mjs lint` devuelve 1. La comprobación de estructura exige dar de alta `stryker.herramientas.json` en la tabla de `docs/README.md:62`. Ese archivo está fuera de la lista permitida. También avisa de los topes ya alcanzados por CLAUDE.md (40/40) y DECISIONES.md (30/30).
- `pnpm verificar` devuelve 1 al arrancar la cola. El sandbox devuelve `EPERM` al abrir el archivo de turno en `~/.cache/n8njuridico/pesado`. El coordinador tiene reservada su repetición.
- La ejecución de todos los archivos en una sola invocación se detuvo al alcanzar 4 min 45 s. Se completó el censo con el mismo runner por tandas de archivos y rangos sin solapamiento.

## Cambiado

- `herramientas/mutantes.mjs` lee el informe, busca tests candidatos y escribe el borrador o «nada que matar» por stdout.
- `herramientas/lib/mutantes.mjs` filtra, ordena y presenta pendientes con posiciones del informe, código y test cercano.
- `herramientas/lib/mutantes.test.mjs` cubre selección, orden, tramos de la fuente, cobertura, validación y borrador, con una propiedad fast-check.
- `stryker.config.json` añade el reporter JSON en la configuración del producto.
- `stryker.herramientas.json` configura el runner de comandos, un informe propio y el umbral de rotura del 70 %.
- `package.json` añade `mutar:herramientas` con turno exclusivo en la cola común.
- `docs/conocimiento/paginas/calidad.md` documenta los dos informes, el borrador y la medición separada de herramientas.
- `tmp_codex/RESULTADO.md` registra el alcance, la verificación y los pendientes.
- `tmp_codex/salidas/*` conserva logs, fixtures, el comprobador de CLI y los datos de las mediciones.

## Encontrado

- **Filtrado, orden y fragmentos →** agrupación y propiedad fast-check en `herramientas/lib/mutantes.test.mjs:14` y `:60` → `herramientas/lib/mutantes.mjs:28` y `:61`.
- **Test cercano y borrador →** cobertura y homónimo en `herramientas/lib/mutantes.test.mjs:32`, compatibilidad con marcadores en `:108` y prueba del comprobador real en `tmp_codex/salidas/comprobar-cli.mjs:38` → `herramientas/lib/mutantes.mjs:14` y `:73`.
- **Informe vacío, entradas inválidas y salida CLI →** `herramientas/lib/mutantes.test.mjs:53`, `:101` y comprobación de códigos y stdout en `tmp_codex/salidas/comprobar-cli.mjs:22` → `herramientas/mutantes.mjs:12`.
- **Original y reemplazo →** pruebas de último salto, saltos válidos de JS y reemplazo opcional en `herramientas/lib/mutantes.test.mjs:79`, `:89` y `:123` → `herramientas/lib/mutantes.mjs:19` y `:77`.
- **Reporters, comando, selección y cola →** comprobación de configuración en `tmp_codex/salidas/comprobar-cli.mjs:13` y medición de Stryker → `stryker.config.json:17`, `stryker.herramientas.json:3` y `package.json:23`.
- **Umbral medido →** diez informes completos y consolidación comprobada en `tmp_codex/salidas/consolidar-mutacion.mjs` → `stryker.herramientas.json:22`.
- **Uso →** prueba de `--help` en `tmp_codex/salidas/comprobar-cli.mjs:28` → `herramientas/mutantes.mjs:4` y `docs/conocimiento/paginas/calidad.md:39`.
- La cobertura del informe tiene prioridad. Si falta, se busca un test homónimo y se usa la coincidencia entre directorios finales para resolver empates. El runner de comandos carece de cobertura por test.
- El borrador sale por stdout y se completa en el recibo que crea `codex.mjs preparar`. La revisión reprodujo el falso hueco con literales `<<…>>`, la pérdida de separadores de línea válidos y un falso «nada que matar» con estado ausente. Los casos se reprodujeron en rojo y se corrigieron.
- El turno de herramientas es exclusivo porque dos ejecuciones simultáneas reprodujeron un `ENOENT` en la exploración de sandboxes de Stryker.
- La medición abarcó los 12 archivos y los 1.614 mutantes detectados en el arranque completo. Stryker contó 1.142 muertos, 14 por tiempo agotado y 458 supervivientes. No hubo mutantes sin cobertura ni errores. La puntuación de 71,62 % da un umbral de 70 % al redondear hacia abajo al múltiplo de cinco.
- Las diez tandas completas sumaron 19 min 25 s de tiempo de Stryker. El total acumula mediciones sucesivas y excluye esperas en la cola, reintentos y verificaciones auxiliares. `puntuacion-mutacion.txt` y cada `informe-tanda-*.json` conservan la evidencia.
- La cola de herramientas se ejecutó con su configuración soportada `N8N_PESADO_DIR="$PWD/tmp_codex/salidas/cola-mutantes"`. Se conservaron los ficheros temporales en el worktree.

## Órdenes ejecutadas

| Orden | Código | Salida resumida |
| --- | ---: | --- |
| `pjm brief`, `pjm search 'Stryker mutantes D27'` y los dos `pjm precheck` desde el repo principal | 0 | Sin resultados en la búsqueda ni advertencias en los prechecks |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0 | Instalación congelada en 9,9 s |
| `node --test herramientas/lib/mutantes.test.mjs`, rojo inicial | 1 | `ERR_MODULE_NOT_FOUND` para el módulo nuevo |
| Misma orden, rojo de final de línea | 1 | El fragmento perdía el último salto |
| Misma orden, rojos de revisión | 1 | Fallaron los tres casos reproducidos |
| Misma orden, rojo de reemplazo ausente | 1 | Falló la representación del valor opcional |
| Misma orden, verde final | 0 | 9 pruebas, 0 fallos |
| `node --test herramientas/lib/*.test.mjs` | 0 | 96 pruebas, 0 fallos |
| `node tmp_codex/salidas/comprobar-cli.mjs` | 0 | CLI, borrador, reporters, selección y cola correctos |
| `node herramientas/mutantes.mjs tmp_codex/salidas/informe-tanda-3.json` + `comprobarEncargo` | 0 | 109 pendientes del informe real y borrador compatible |
| `pnpm exec eslint --max-warnings 0 herramientas/mutantes.mjs herramientas/lib/mutantes{,.test}.mjs` | 1 | Las rutas están excluidas en la configuración general |
| Misma orden con `--no-ignore` | 1 → 0 | Complejidad 12 antes de separar el resumen por archivo, 0 errores después |
| `pnpm mutar:herramientas`, cola por defecto | 1 | `EPERM` en la caché del usuario |
| `timeout -k 5 285 pnpm mutar:herramientas`, cola local | 124 | Primera versión, último progreso 1.142 de 1.567 mutantes en 4 min 45 s, sin puntuación final |
| `pnpm mutar:herramientas --mutate`, tanda 3 | 0 | 73,99 % en 419 mutantes, 2 min 23 s de Stryker |
| Misma orden, tanda 4f | 0 | 74,85 % en `mutantes.mjs`, 167 mutantes, 2 min 36 s de Stryker |
| Misma orden, tanda 5 | 124 | 83,78 % en 222 mutantes, informe completo escrito en 3 min 20 s de Stryker, el proceso no cerró antes del límite |
| Misma orden, repetición focal de `codex.mjs` | 0 | 81,19 % en 101 mutantes, coincide con la tanda 5 |
| `timeout -k 5 285 pnpm mutar:herramientas`, cola local y `NODE_OPTIONS=--test-isolation=none` | 124 | 687 de 1.614 mutantes, excluido del cómputo final |
| Tanda concurrente de diagnóstico con configuración temporal | 1 | `ENOENT` explorando un fixture transitorio del otro sandbox |
| Tandas iniciales 1, 2, 4 y 7 | 124 | Límite de tiempo, sin informe completo. Se sustituyeron por lotes más pequeños |
| `pnpm mutar:herramientas --mutate`, tanda 2f | 0 | 43,38 % en 219 mutantes de `auditoria.mjs`, 3 min 5 s |
| Misma orden, tanda 6 | 0 | 81,68 % en 131 mutantes de `limites.mjs`, 1 min 52 s |
| Misma orden, rangos 7a y 7b | 0 y 0 | 120 + 64 mutantes de `pesado.mjs`, 1 min 37 s y 1 min 45 s |
| Misma orden, rangos 1a, 1b y 1c | 0, 0 y 0 | 156 + 60 + 56 mutantes de `normas.mjs`, 1 min 58 s, 24 s y 25 s |
| `node tmp_codex/salidas/consolidar-mutacion.mjs` con los diez informes completos | 0 | Censo completo, sin solapes, 71,62 % y umbral 70 % |
| `pnpm mutar:herramientas --mutate herramientas/lib/ayuda.mjs`, corte definitivo | 0 | Stryker comprobó 81,08 % ≥ 70 %, 17 s |
| `node herramientas/mutantes.mjs tmp_codex/salidas/mutacion-herramientas.json` + `comprobarEncargo` | 0 | `tmp_codex/salidas/ENCARGO.md` contiene 458 pendientes y pasa el comprobador |
| Comprobación de alcance contra `HEAD` | 0 | Siete rutas versionables. Cambios en el manifiesto y en la config principal limitados a lo pedido |
| `node herramientas/saber.mjs lint` | 1 | Un problema de estructura en `docs/README.md` |
| `N8N_LIVE=0 pnpm verificar` | 1 | `EPERM` al iniciar la cola |
| `git diff --check` | 0 | Sin errores de espacios |

Siguiente paso: dar de alta `stryker.herramientas.json` en el mapa del repositorio y repetir `pnpm verificar` desde coordinación.
