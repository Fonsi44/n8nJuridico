# P1-SSOB · Reversión del consumo SSO

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías aplicables. Consulté `encargo-codex` y descarté su flujo porque se reserva al coordinador. Tampoco correspondía integrar ni cerrar la sesión de coordinación.
- `superpowers:systematic-debugging` para seguir el resultado de la escritura hasta el cierre de la transacción y contrastar el diagnóstico de A en PostgreSQL.
- `superpowers:test-driven-development` para sustituir primero la expectativa errónea, observar ambos rojos y cambiar después una sola decisión de producción.
- `superpowers:verification-before-completion` para contrastar salidas, códigos, alcance, bytes e informes independientes antes de concluir.

## Bloqueado

Todas las órdenes requeridas completaron con rc 0 tras el rojo y dos cortes externos en la mutación SSO. La tercera ejecución de SSO terminó dentro del límite. P1-SSO sigue abierta. El coordinador debe confirmar el ordinal 029 al integrar. No se ha aplicado a la base de trabajo.

## Cambiado

- `web/lib/cuenta/sso.ts:130-131` lanza `fallo()` dentro de la transacción si el borrado del intento bloqueado no devuelve fila. Solo con fila evalúa el rechazo ordinario.
- `web/pruebas/cuenta-sso.test.ts:841-920` refuerza el canal de rechazo, añade dos casos con marca transaccional y un control independiente de entrada nula sin disparador.
- `tmp_codex/RESULTADO.md` recoge el contraste con A, las pruebas y los límites.

## Encontrado

### Base y causa

HEAD `6723ff24bb04851da69f25c0b355cc322e42eb6e`. El avance desde `f224bb5` incorpora el dictamen de A, sin diferencias en src, eval, tests ni web. Al inicio solo estaban las cinco altas de A en el índice y ninguna diferencia fuera de él. El SHA-256 del parche binario del índice coincide con el de `codex.diff` del recibo de A antes y después de B, `e4646ed2391fa2b4be1fcc4ecf49b31f12484a762537d9627fcb35b6ceece9f8`. OIDC, su prueba y la migración permanecen idénticos. Sin preparar índice, commit ni cambios de rama.

En A, `sso.ts:130` resolvía con `false` tanto la omisión de la escritura como una prueba rechazada. `conexion.ts:47-65` confirma cualquier resolución. La comprobación de existencia de `sso.ts:112` ya había obtenido el bloqueo. Una vez bloqueado, la falta de fila en el único `DELETE ... RETURNING` exige revertir. Ahora el error atraviesa la transacción y se reemplaza en el límite externo por `No se pudo completar la operación de identidad.` sin causa. Se mantienen los tres rechazos previos, el orden de bloqueos, la consulta condicionada por huella, vínculo y despacho, la verificación local, el reloj posterior y los límites de tiempo. No hay reintento.

### Evidencia propia en PostgreSQL

Con un juego ficticio distinto por caso se emitió un intento y se firmó con RS256 efímera. Solo al omitir el borrado de intentos, el disparador inserta una marca booleana en una tabla ordinaria del esquema aleatorio antes de devolver NULL. Cada llamada a `sql` usa otra transacción. El borrado deliberado confirmado dejó una marca y un intento. Se vació la tabla y se comprobó el cero antes de llamar al consumo.

- Rojo sobre A con la prueba corregida, `b-rojo.txt:9-60`. En las dos entradas (firma válida y nula) fallaron el indicador de rechazo técnico y el recuento posterior, una marca en vez de cero. La aserción booleana `expect.soft` registra el fallo y permite observar también la escritura confirmada. La promesa se ejecuta una vez y una resolución con un objeto Error tampoco satisface el auxiliar.
- Verde en B. Ambas promesas se rechazaron con el mensaje exacto y sin `cause`. En transacciones posteriores hubo cero marcas y un intento. Tras retirar disparador, función y tabla en `finally`, la misma firma se aceptó una vez, con cero intentos, y se rechazó al repetir, todavía con cero. Sin disparador, una entrada nula nueva dio `false`, consumió el intento y la firma posterior dio `false`.
- Se conservaron los controles de ausencia al bloquear, concurrencia, vencimiento, aislamiento, revocación 401/404/204, creación, retirada y fallo diferido de COMMIT. Los otros dos disparadores de omisión siguen devolviendo NULL sin insertar marcas. La suite de B no reprodujo el fallo SASL comunicado en A. Los 118 y 630 de coordinación, así como su sonda aislada, pertenecen exclusivamente a A. Aquí se sustituyó un caso por dos y se añadió el control normal, con un incremento neto de dos.

Aprendido: la permanencia del intento tras un disparador que omite el borrado es compatible con ambos cierres. La marca con control positivo distingue COMMIT de ROLLBACK.

### Mutación sobre los bytes finales de B

Un JSON fresco por ejecución completa, guardado antes de la orden siguiente. Cada uno contiene solo la ruta exigida, con bytes idénticos a la fuente final. Verifiqué la unicidad por identificador y también por línea y columna de inicio y fin, mutador y sustitución. Los totales coinciden con la instrumentación. Sin acumulación. El porcentaje usa 100 × Killed / (Killed + Survived + NoCoverage). El contraste añade Timeout solo al denominador. No se computan los errores como eliminados.

| Informe en salidas | Únicos | Eliminados | Vivos | Sin cobertura | Agotados | Error de compilación | Error de ejecución | % | % con agotados |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| b-oidc-1.json | 129 | 95 | 3 | 0 | 0 | 31 | 0 | 96,94 | 96,94 |
| b-sso-3.json | 181 | 124 | 10 | 0 | 0 | 47 | 0 | 92,54 | 92,54 |

- `lib/cuenta/oidc.ts`, 4520 bytes, SHA-256 `9c47a623abfea8830761b242c42b6eb04a1f5b16a50565e8b61392e363b2af78`. Todos los estados coinciden con `oidc3.json` de A y `coord-sso-aislado-1/oidc.json`. Sobreviven 12, 96 y 126, relativos al tipo de clave, las declaraciones obligatorias y la salida de la captura.
- `lib/cuenta/sso.ts`, 7678 bytes, SHA-256 `d98442b9b7c76a5238aa7bc8ea6090a7029d82c1aaa15b490e93e5da4953d03f`. A tenía 7659 bytes, SHA-256 `42cb862d676ba61f4a59c1d0e1a8f25ada19721d593faac680340676a8921e13`. Al cotejar el texto y desplazar una línea las posiciones posteriores a la antigua 130 hay 171 coincidencias y 10 mutantes propios de cada versión.
- El antiguo **73** sustituye `!intento.rowCount` por `false` en la instrucción `if (!intento.rowCount) return false;`, 112:7–112:24, `ConditionalExpression`. Sobrevivía en A. En B consta como **Killed** por el test de consumos concurrentes de la línea 570 según `killedBy`. Omitir el rechazo del segundo consumo puede conducir ahora al error de escritura. El nuevo 79 sustituye `!borrado` por `false` en 130:7–130:15 y lo elimina el caso de entrada nula con borrado omitido.
- En SSO siguen vivos los 15 y 154 (rechazos tempranos de miembro y sesión), 42, 43 y 51 (alfabeto y longitud), 93, 95, 96, 98 y 100 (comparaciones de tiempo de la línea 134). No se acredita detección de esos cambios. Las dos fuentes superan el corte individual del 85 %.
- Contraste histórico de A, sin atribuirlo a B. `sso3.json` y `coord-sso-aislado-2/sso.json` coinciden en los 181 estados, con 122 eliminados, 11 vivos, 48 errores de compilación y cero agotados (91,73 %). Los 14 agotados de `coord-sso-aislado-1/sso.json` corresponden por posición y sustitución a 10 vivos, incluido el 73, y 4 eliminados de esas pasadas. Esa primera repetición de coordinación dio 118 eliminados, 1 vivo, 48 errores de compilación y 14 agotados (99,16 % sin ellos y 88,72 % con ellos en el denominador). Los cortes externos en B carecen de JSON propio para un contraste individual.

### Alcance pendiente

La comprobación solo acredita el vínculo en ese instante. No habilita acceso, MFA, cookies, permisos ni sesiones nuevas. Siguen pendientes el flujo de autorización con estado, navegador y PKCE, alta segura, rotación y revinculación verificables, integración con G-MFA, sesiones limitadas al despacho, retirada de retos y sesiones, registro de accesos y ensayo de extremo a extremo. El propietario conserva proveedor, cuentas, configuración real, custodia de claves y gasto. Sin red externa, datos reales, instalaciones ni cambios en puertas.

### Interrupciones y limpieza

Los dos primeros intentos de mutar SSO alcanzaron el límite externo. En el primero la cola ocupó unos 185 s antes de instrumentar. En el segundo se instrumentó en los primeros segundos. La última línea de progreso de cada uno indicó 126/181 y 112/181 respectivamente, sin agotados individuales registrados hasta ese punto. Ninguno produjo un informe nuevo. `cmp` confirmó en ambos casos que el JSON de trabajo seguía siendo el de OIDC (rc 0). No se copió como SSO ni se sumaron resultados parciales. El envoltorio de copia terminó con rc 6 por ausencia de informe fresco tras cada rc 124. Se repitió la orden íntegra sin alterar las opciones ni la cola.

Antes del rojo, tras el build y tras OIDC había 52 esquemas de prueba con los mismos nombres. Cada corte de SSO dejó uno nuevo. Se identificó cada uno por diferencia de catálogos y coincidencia exacta del nombre con el almacén aleatorio del sandbox local de esa ejecución, creado dentro del intervalo, con la prueba de B y SSO instrumentado. Stryker antepone una directiva a su copia de la prueba, cuyo resto coincide con B. Se retiraron únicamente esos dos esquemas propios y sus dos temporales de Stryker.

- En el primero, las dos sondas que exigían las tablas completas salieron con rc 1 y no escribieron. La comprobación de pg_depend dio cero dependencias, rc 0. Se retiró vacío con `DROP SCHEMA … RESTRICT`, rc 0.
- En el segundo se verificaron las dos tablas, la huella de la migración 029, su instante y el patrón ficticio de las cuentas, rc 0. Tras repetir esas guardas, `DROP SCHEMA … CASCADE` como en aislamiento, rc 0. Evidencias en `b-atribucion*.txt`, `b-limpieza*.txt` y `b-catalogo-*.txt`. Las consultas y la limpieza se ejecutaron con el mismo arranque de pruebas y `enWeb`. La identificación y retirada de los dos directorios efímeros propios con Node dio rc 0.

El catálogo final contiene los mismos 52 nombres iniciales, sin altas ni bajas. `cmp` entre `b-catalogo-0.txt` y `b-catalogo-6.txt` dio rc 0. No se retiró ningún esquema preexistente.

## Órdenes ejecutadas

Desde la raíz, `TMPDIR="$PWD/tmp_codex"`, una orden pesada cada vez. Límite externo de 290 s y 4 s de gracia por invocación. Tiempos de pared en segundos, incluida la cola. Las salidas y códigos están en `tmp_codex/salidas/b-*.txt` y `b-*.rc`.

| Salida | Orden | rc | Tiempo | Resultado |
| --- | --- | ---: | ---: | --- |
| b-rojo | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` | 1 | 17 s | 25/27, dos fallos previstos en PostgreSQL, Vitest 8,80 s |
| b-verde | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` | 0 | 21 s | 27/27, Vitest 4,94 s |
| b-focal | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-oidc.test.ts pruebas/cuenta-sso.test.ts pruebas/migraciones.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts` | 0 | 76 s | 120/120, 7 archivos, Vitest 32,87 s |
| b-suite | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 53 s | 632/632, 56 archivos, Vitest 36,73 s |
| b-tipos | `pnpm -C web typecheck` | 0 | 2 s | Sin errores |
| b-lint | `pnpm -C web lint` | 0 | 3 s | Sin avisos |
| b-build | `node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | 3 s | Tipos y generación de 25/25 páginas |
| b-oidc-1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/oidc.ts --timeoutMS 15000 --concurrency 3` | 0 | 81 s | Informe OIDC completo |
| b-sso-1 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/sso.ts --timeoutMS 15000 --concurrency 3` | 124 | 291 s | Corte externo, sin JSON fresco |
| b-sso-2 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/sso.ts --timeoutMS 15000 --concurrency 3` | 124 | 290 s | Corte externo, sin JSON fresco |
| b-sso-3 | `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/sso.ts --timeoutMS 15000 --concurrency 3` | 0 | 161 s | Informe SSO completo |

### Consultas y comprobaciones auxiliares

- `git rev-parse HEAD`, `git status --short`, `git diff --name-status f224bb5..6723ff2 -- src eval tests web`, `git diff --cached --name-status`, `git diff --name-status`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256 docs/encargos/RECIBOS/20261214_P1-SSO/codex.diff` en el principal, `git diff --stat`, `git diff --check` y `git diff --cached --check`, rc 0. La lectura del índice con `git show :<ruta>` para cotejar A es independiente de los tests.
- `cd /Users/fonsi/Documents/n8nJuridico && pjm search "P1-SSO"`, rc 0. Revisados los eventos evt_c1ea7a03188d467eb2fd y evt_b73d46fef0334074afe8. El brief llegó por el gancho. Lecturas locales con `cat`, `head`, `tail`, `sed`, `grep` y `rg` de AGENTS, mapa, trampas, Plan 8, empresa, decisiones, guías de cookies y Vitest, dictamen, recibo de A, fuentes y pruebas. Lecturas efectivas rc 0. Búsquedas sin coincidencia rc 1. `grep` de la ruta opcional vitest.config.ts y `ls` del resultado previo inexistente rc 2 y 1 respectivamente. La configuración instalada es `web/vitest.config.mts`.
- Catálogo de prueba antes del rojo, tras el build y después de cada mutación. Sonda sin entorno de pruebas rc 1, `psql -X -w -At` sin parámetros de conexión rc 2. Se usó el arranque normal de las pruebas como en A, desde web con `NODE_ENV=test TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent timeout 20 node --import tsx --import ./pruebas/entorno.ts --input-type=module` y `enWeb`, solo SELECT a pg_catalog.pg_namespace por el patrón de esquemas de prueba, rc 0. Sin inspeccionar archivos de entorno ni cambiar conexiones.
- `web/node_modules/.bin/prettier --check web/lib/cuenta/sso.ts web/pruebas/cuenta-sso.test.ts`, rc 1 inicial. `web/node_modules/.bin/prettier web/pruebas/cuenta-sso.test.ts | diff -u web/pruebas/cuenta-sso.test.ts -`, rc 1 por dos saltos de línea. `web/node_modules/.bin/prettier --write web/pruebas/cuenta-sso.test.ts` y segundo `--check`, rc 0 antes del verde.
- `shasum -a 256` sobre las cinco rutas y `shasum -a 256 -c tmp_codex/salidas/b-bytes.txt`, rc 0. Tras cada mutación completa, `test` de informe posterior al inicio, `cp` y `cmp`, rc 0. Contraste con `node -` de los informes históricos y actuales, rc 0. Los listados por ubicación y sustitución están en `b-contraste-oidc.txt` y `b-contraste-sso.txt`.

- `timeout 10 node herramientas/pesado.mjs estado` con salida limitada a recuentos, rc 0 en dos consultas. Inspección con Node de las ubicaciones de `killedBy` de 73 y 79, rc 0. Las lecturas de resúmenes y códigos con `head`, `tail`, `wc` y `grep` dieron rc 0 salvo búsquedas sin coincidencia.

Siguiente paso: coordinación debe auditar el acumulado, confirmar el ordinal 029 al integrar y mantener P1-SSO abierta para el flujo institucional completo.
