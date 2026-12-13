# G-PROXY-TRABAJADOR · 13 de diciembre de 2026

Worktree en `9f5a9dc`, Darwin, Node v24.22.2, pnpm 12.8.1. **Aceptación pendiente.**

## Skills usadas

- `superpowers:test-driven-development` para el rojo por importación ausente y la reproducción del fallo de escritura comunicado por callback.
- `superpowers:systematic-debugging` para aislar el fallo de aplicación del perfil, la selección de tests de pnpm y los errores de tipos.
- `superpowers:verification-before-completion` para contrastar las órdenes pedidas, la cobertura por fuente y la mutación independiente del ensayo real.

## Bloqueado

- Darwin ofrece `/usr/bin/sandbox-exec`, pero incluso `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true` sale con 71 y `sandbox-exec: sandbox_apply: Operation not permitted`. No cambié la política ni ejecuté el trabajador sin aislamiento. Los dos ensayos reales fallan con `Trabajador no disponible`. El control directo sí imprimió `conectado` y el receptor propio contó una conexión antes del fallo en la línea 250 del test. Faltan la transformación binaria, la comprobación de la centinela y la denegación literal `EPERM` por el hijo aislado sin segunda conexión. El fallo al aplicar el perfil no acredita ninguna de ellas.
- `pnpm mutar --mutate src/expediente/adaptadores/trabajador-aislado.ts` aborta en la prueba inicial de Darwin. La medición adicional de contrato figura por separado.
- La orden con `pnpm test --` pasó un segundo separador a Vitest y seleccionó 72 archivos. La suite general incluye un test ajeno que invoca `/usr/bin/security default-keychain`. En el primer rojo se llegó a esa prueba sin protección adicional. El resumen es compatible con que se saltara tras intentar consultar la ruta, pero no permite determinar qué devolvió ni en qué punto se omitió. En las siguientes ejecuciones generales impedí la llamada mediante una guarda en memoria, lo que añade un fallo explícito de ese test. No se modificó el adaptador de Llavero ni sus pruebas.
- Incidencia de red exterior respecto del encargo. Tras fallar la instalación offline y copiar dependencias locales con el mismo lockfile, la primera ejecución de pnpm reinstaló paquetes automáticamente desde el registro npm (`salidas/rojo.txt`, líneas iniciales). Las siguientes se hicieron en modo offline y sin la reinstalación automática. El ensayo del trabajador solo usa un receptor efímero en `127.0.0.1` y datos ficticios. Sin llamadas a Anthropic.

## Cambiado

- `src/expediente/adaptadores/trabajador-aislado.ts` — selección por plataforma, validación previa, ejecución con perfil fijo, tuberías y limpieza ante cierre o error.
- `tests/expediente/adaptadores/trabajador-aislado.test.ts` — contratos con doble local, rechazo público fuera de Darwin y dos ensayos reales exclusivos de Darwin.
- `tmp_codex/RESULTADO.md` — recibo, incidencias y comprobaciones. Los registros están en `tmp_codex/salidas/`.

## Encontrado

- El ejecutable y los argumentos son configuración interna de confianza. La API solo acepta la ruta absoluta. La entrada se copia también cuando es un Buffer. Se drena stderr y solo se entrega stdout tras close con código 0 y señal nula. El límite se aplica antes de retener el fragmento. Al vencer el plazo o fallar se destruyen las tuberías y se pide SIGKILL si el hijo sigue vivo. Se admiten plazos seguros superiores a 2³¹−1 ms mediante temporizadores sucesivos, para evitar que Node los reduzca a 1 ms.
- Al simular el fallo de escritura por callback seguido de cierre cero, la versión inicial devolvió bytes vacíos. El adaptador ahora rechaza también en ese caso. La declaración global de Next exige NODE_ENV en ProcessEnv. Se tipó explícitamente el objeto vacío sin añadir variables.
- El control directo solo pertenece a la prueba. El receptor se cierra en finally. La CI Ubuntu omite ambos ensayos reales de Darwin y allí la mutación se mide con las pruebas de contrato y rechazo. La integración con el taller y el aislamiento de Linux quedan para coordinación. No se cambió G-PROXY, el taller ni la configuración de verificación.
- El verificador local usa `herramientas/lib/postgres.mjs`, que limita el destino a Docker en `127.0.0.1:5433`, crea una base propia `verif_*` y la elimina al salir. No se indicó una URL de proyecto.

## Órdenes ejecutadas

Las rutas abreviadas de la tabla corresponden a estas variables. Se usaron límites de ejecución inferiores a 300 s, salidas redirigidas y cola local bajo tmp_codex.

```sh
export TMPDIR="$PWD/tmp_codex" N8N_PESADO_DIR="$PWD/tmp_codex/pesado"
T=tests/expediente/adaptadores/trabajador-aislado.test.ts
F=src/expediente/adaptadores/trabajador-aislado.ts
unset DATABASE_URL N8N_LIVE
# Tras el primer rojo
export npm_config_offline=true pnpm_config_offline=true
export npm_config_verify_deps_before_run=false pnpm_config_verify_deps_before_run=false
# Para las comprobaciones amplias posteriores al primer rojo, sin modificar archivos del repositorio
export NODE_OPTIONS="--import=data:text/javascript;base64,$(printf '%s' "import cp from 'node:child_process';import {syncBuiltinESMExports} from 'node:module'; const run=cp.spawnSync;cp.spawnSync=function(file,...args){if(file==='/usr/bin/security')throw new Error('Llavero excluido por el encargo');return run.call(this,file,...args)};syncBuiltinESMExports()" | base64 | tr -d '\n')"
```

| Orden | rc | Salida resumida |
|---|---:|---|
| `pwd`, `uname -s`, `git rev-parse --short HEAD`, `git status --short`, `command -v sandbox-exec`, `pnpm --version`, `node -p 'process.version+" "+process.platform'` | 0 cada una | Darwin, versión y revisión de cabecera. |
| `mkdir -p tmp_codex/salidas`, `cat`, `head`, `tail`, `sed -n`, `rg` sobre reglas, skills, documentación citada, guía Next de runtimes, scripts y configs | 0 | D7, D33, D35, trampas de encargos, adaptador de referencia y plan 3. |
| `rg -ni 'trabajadores sin red\|sandbox-exec' docs/` | 0 | Separación de tareas en el plan. |
| `rg -n 'trabajador-aislado\|ejecutarAislado' src/expediente tests/expediente` | 1 | No existía el adaptador. |
| Desde el principal, `pjm brief`, `pjm search "trabajador aislado"`, `pjm precheck src/expediente/adaptadores/trabajador-aislado.ts` | 0 cada una | Sin coincidencias ni avisos para el archivo. |
| `ls -d node_modules` | 1 | Dependencias ausentes al inicio. |
| `pnpm install --offline --frozen-lockfile --ignore-scripts` | 1 | Faltaba strip-json-comments@5.0.3 en el almacén local. |
| `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, `cp -Rc ../n8nJuridico/node_modules/. node_modules/` | 0 cada una | Copia de dependencias con lockfile idéntico. |
| `docker image inspect postgres:17 --format '{{.Id}}'` | 0 | Imagen disponible. |
| `/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)' /usr/bin/true` | 71 | Falla sandbox_apply. |
| `GIT_DIR=/nonexistent pnpm test -- tests/expediente/adaptadores/trabajador-aislado.test.ts` | 1 | Rojo inicial por módulo ausente. Repeticiones con guarda rc 1. Final en pedido-final.txt con 1279 correctos, 108 omitidos, 3 fallidos. |
| `GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/trabajador-aislado.test.ts` | 1 | Rojo focal por módulo ausente. Primer código con 26 correctos y 2 fallidos. Final en foco-final.txt con 33 correctos, 1 omitido y los 2 fallos de Darwin. |
| `GIT_DIR=/nonexistent pnpm test "$T" -t 'callback de escritura'` | 1 | Rojo por resolución con Buffer vacío. |
| `GIT_DIR=/nonexistent pnpm test "$T" -t '^(?!Darwin real)'` | 0 | 27 correctos antes de ampliar casos. |
| `pnpm typecheck` | 2, 0, 0 | Corregidos tipos de spawn, emisor y entorno. |
| `pnpm exec eslint --max-warnings 0 "$T" "$F"` | 0 en las tres pasadas | Sin avisos. |
| `pnpm verificar --sin-mutantes` | 1, 1 | Tipos y lint correctos. Última cobertura con 1386 correctos, 1 omitido, 2 fallos de Darwin y el bloqueo de Llavero. |
| `pnpm duplicados` | 0 | 0,07 % de líneas duplicadas. |
| `pnpm exec stryker run --help` | 0 | Selección de la alternativa de contrato. |
| `pnpm mutar --mutate src/expediente/adaptadores/trabajador-aislado.ts` | 1, 1 | Una fuente, 108 mutantes. Falla la prueba inicial de transformación real. Sin puntuación por esta vía. |
| `GIT_DIR=/nonexistent pnpm test:cobertura "$T" -t '^(?!Darwin real)' --coverage.include="$F" --coverage.reportsDirectory=tmp_codex/salidas/cobertura` | 0 | 33 correctos, 3 omitidos. 56/56 sentencias, 26/26 ramas, 14/14 funciones, 50/50 líneas de la fuente. |
| `pnpm mutar --mutate "$F" --testRunner command --coverageAnalysis off --commandRunner.command "node node_modules/vitest/vitest.mjs run $T -t '^(?!Darwin real)'"` | 0, 0 | 94,87 % inicial. Tras reforzar pruebas de pausa, plazo y exit previo a close, 100 % según Stryker con corte 85 %. 71 eliminados por tests, 7 por tiempo, 0 supervivientes, 30 errores de compilación excluidos. Solo contrato, informe mutacion-final.txt. |
| `node herramientas/verificar.mjs producto pnpm test:cobertura -t '^(?!.*(?:Darwin real\|aísla el ciclo real en un llavero temporal))' --coverage.reportsDirectory=tmp_codex/salidas/cobertura-producto` | 0 | Comprobación complementaria con Postgres temporal. 1386 correctos y 4 omitidos. Global de líneas 99,96 % y ramas 98,31 %. |
| Escritura local con `cat`, `sed` y `python3`, inspección de informes con `node`, `shasum -a 256 "$F" "$T"`, `git diff --check` y `git ls-files --others --exclude-standard` | 0 | Dos archivos nuevos de producto y pruebas sin añadir al índice. El diff del índice no cubre los archivos nuevos. |

Siguiente paso: repetir los ensayos focales y la mutación en un Darwin que permita aplicar el perfil, y la verificación general en un entorno autorizado para sus pruebas de sistema antes de integrar.
