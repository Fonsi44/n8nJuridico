# F4-PALANCASSD · Balance por identidad

## Skills usadas

- encargo-codex para contrastar alcance, límites y entrega al coordinador.
- superpowers:test-driven-development para reproducir los falsos positivos de SC y añadir primero los casos en rojo.
- superpowers:verification-before-completion para contrastar resultados, códigos, inventario y archivos antes del cierre.

## Bloqueado

Sin bloqueos pendientes. Dos órdenes de mutación agotaron los 280 s con la espera de la cola incluida. Tres tramos terminados cubren el inventario completo. La puntuación neta es 314/333 (94,29 %), superior al 85 % exigido.

## Cambiado

- eval/balance-articulo.ts conserva el balance de SC y valida la secuencia completa de cada brazo antes del recuento.
- tests/eval/balance-articulo.test.ts conserva las regresiones de SC y añade cortes, particiones, movimientos, acortamientos y salidas sin búsqueda.
- tmp_codex/RESULTADO.md recoge comprobaciones y límites.

## Encontrado

El índice ya traía exactamente las dos altas de SC, sin cambios locales adicionales al inicio. El SHA-256 de `git diff --cached --binary` para ambas coincide con el recibo del principal, ce7364353df0d6bb2f650ac3a6c52f16f89e8a263b855b4c1fe8c862ecf26eae. La comprobación inversa confirmó compatibilidad. Conservé el índice tal cual y trabajé encima. La v4 está en 5fffefac y sin cambios locales. Leí el dictamen D32 y la regla ampliada. La auditoría cruzada D33 corresponde a coordinación.

La sonda SC, con las rutas del principal y dos variantes de cinco candidatas añadidas en memoria, dio saldo +1 y pasa true en los cuatro casos. En SD se invalidan con el error genérico la vacía tras ocho evidencias en c0, los 31 intentos en c6 y [útil, útil, vacía] con cinco candidatas. [Vacía, útil, útil] conserva +1 y pasa true.

Se prueban particiones de hasta cinco consultas. En cada una caben hasta dos acortamientos y tres movimientos. Los acortamientos no pueden formar ciclos entre consultas. Para cada reparto se conserva el máximo prefijo de candidatas alcanzable. También cabe cualquier prefijo menor al poder aportar cero cada intento. Así se puede reservar la última candidata para el intento final útil cuando hay corte por límite. Una evidencia impide continuar esa consulta y un movimiento descarta resultados anteriores en ella. Se mantiene la comprobación de base y selección de comprobarParArticulo. Solo se dispone de huellas, sin plan, copia ni ordinales. El cotejo externo sigue siendo necesario.

Datos inventados. Ningún ensayo, proveedor, llamada de pago ni medición. Las pruebas no acreditan mejora jurídica ni autorizan medición.

## Órdenes ejecutadas

Cada shell con COREPACK_ENABLE_NETWORK=0, npm_config_offline=true, pnpm_config_offline=true, GITHUB_ACTIONS=false, N8N_LIVE=0 y TMPDIR dentro de tmp_codex. Dependencias presentes, sin instalación. Las órdenes pesadas se limitan con timeout -k 8 280 e incluyen espera de la cola compartida. Salidas en tmp_codex/salidas.

- Inspección local con context-mode, pwd, mkdir -p, git status, git log, git diff, git ls-files, shasum, git apply --stat y --check (también -R), ls, find, wc, rg, grep, sed, head, tail, cat, date y pnpm --version (12.8.1), rc 0 por tanda. Consultas sin coincidencias en filtros y en pjm search "0180". pjm brief y pjm precheck eval/balance-articulo.ts desde el principal, rc 0. Referencia #0180 en v4.
- Comprobación de ausencia de .env.local y web/.env.local, incluidos enlaces, rc 0 antes de las verificaciones. node herramientas/pesado.mjs estado, rc 0. Sin cambios en la cola.
- Sonda SC adaptada por sed y ejecutada por sh con node -r tsx/cjs y GIT_DIR=/nonexistent sobre el diff y luego la fuente SD, rc 0 en ambas. Exploración de prefijos con python3, rc 0. Ediciones locales con sed, mv, cat y parches, rc 0.
- Focal F = `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/balance-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts`.
- F en rojo sobre SC, rc 1 en 21 s (12 fallos, 214 pasan, rojo.txt). Ampliación en rojo, rc 1 en 7 s (14 fallos, 214 pasan, rojo2.txt). Faltaban las excepciones exigidas.
- F en verde, rc 0 en 44 s (228 de 228, verde.txt).
- `env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes`, rc 0 en 185 s, verificar.txt. TypeScript y ESLint pasaron. 94 ficheros, 3709 pruebas aprobadas y 4 omitidas. En la fuente, 202/203 sentencias, 128/130 ramas, 30/30 funciones y 100 % de líneas. jscpd aceptó dos duplicaciones fuera de estos archivos (cache/indice y salida). Verificador de producto con Postgres temporal local. Sin acceso manual a bases.
- M = `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/balance-articulo.ts`. M completa, rc 124 en 280 s, mutar.txt. Último progreso 381/431, se descarta la ejecución incompleta.
- `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- node --input-type=module -e …` con Instrumenter de Stryker local para la fuente completa, rc 0 en 92 s. 431 entradas en inventario.txt. Comprobaciones de los límites con node -e, rc 0.
- M con sufijo :1-144, rc 0 en 169 s, tramo1.txt. 222 mutantes. 178 muertes, 6 agotados, 1 superviviente y 37 errores de compilación. Neto 178/185.
- M con sufijo :145-291, rc 124 en 280 s, tramo2.txt. Último progreso 121/209. Se descarta y se subdivide sin cambiar cola ni cupo. ls y mv de las dos carpetas temporales propias que dejaron los cortes a tmp_codex, rc 0.
- M con sufijo :145-217, rc 0 en 123 s, tramo2a.txt. 110 mutantes. 72 muertes, 2 supervivientes y 36 errores de compilación. Neto 72/74.
- M con sufijo :218-291, rc 0 en 124 s, tramo2b.txt. 99 mutantes. 64 muertes, 10 supervivientes y 25 errores de compilación. Neto 64/74.
- cp de cada reports/mutation/mutation.json terminado a informe1.txt, informe2.txt e informe3.txt, rc 0. Conciliación con python3 y Counter, rc 0, conciliacion.txt. Cada informe contiene solo la fuente indicada con bytes actuales. Se convirtieron línea y columna de inicio y fin del inventario de base cero a uno. La comparación por posición, operador, reemplazo y multiplicidad dio 431 de 431, sin omisiones ni extras. Se excluyeron los 98 CompileError. Denominador de 333 con 314 Killed, 13 Survived, 6 Timeout y 0 NoCoverage. Los seis agotados no puntúan como muertes. Los informes parciales de las órdenes interrumpidas no se suman.
- F final con todas las pruebas, rc 0 en 30 s, final.txt. 230 de 230 en los tres archivos.
- git diff --check, git diff --cached --check y git diff --check HEAD, rc 0 cada uno. git status --short, git diff --numstat HEAD y shasum -a 256, rc 0. Solo las dos altas previstas, ambas AM, índice SC intacto. Para auditar SD usar el diff contra HEAD completo. El resultado queda en tmp_codex sin versionar.
- eval/balance-articulo.ts, 291 líneas, SHA-256 9a05145d5259c31f285c09d1edf779e4bde1c34b0e1c32795376e9f330df3f53.
- tests/eval/balance-articulo.test.ts, 568 líneas, SHA-256 6bd2145c318676b10429c302ec5cb81dbab01ad29e9a2063530b194641274e38.

Siguiente paso: coordinación debe auditar el diff completo y la conciliación de mutantes según D33 antes de integrar.
