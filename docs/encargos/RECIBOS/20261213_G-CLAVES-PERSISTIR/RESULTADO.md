# G-CLAVES-PERSISTIR · Carril B

13/12/2026 · Base `4eb5f15`, con `dc4a978` integrado. Sin commit ni cambios de rama.

## Skills usadas

- `superpowers:using-superpowers` para delimitar el flujo y comprobar qué instrucciones corresponden al ejecutor.
- `superpowers:test-driven-development` para probar primero el esquema, luego el contrato y finalmente dos fallos de lectura.
- `superpowers:systematic-debugging` para aislar la falta de paquetes locales, el alcance real de Vitest y la instantánea del registro tras esperar el bloqueo.
- `superpowers:verification-before-completion` para revisar los resultados en PostgreSQL, la cobertura por archivo, el informe JSON de mutantes y la limpieza del catálogo.
- Revisé las skills locales. `encargo-codex` e `integrar-encargo` corresponden al coordinador. `cierre-de-sesion` remite al ejecutor a este recibo.

## Bloqueado

Ningún bloqueo de implementación o de las tres órdenes de aceptación. Queda pendiente que el coordinador valide los destinos independientes de despliegue y asigne la responsabilidad de las copias y de las altas de miembros en el registro. La prueba es una restauración sintética local. No acredita la independencia física ni las copias de producción.

## Cambiado

- `db/motor/003_claves.sql` crea las tablas de sobres y marcas con FK compuesta sin cascada, RLS forzada, comprobación de escritura y permisos mínimos.
- `src/expediente/adaptadores/claves-postgres.ts` implementa el contrato asíncrono separado, la comprobación de destinos y autorización, el bloqueo, el alta atómica, la consulta y el borrado en dos fases.
- `tests/expediente/adaptadores/claves-postgres.db.test.ts` añade 22 pruebas con dos entornos temporales, roles independientes, fallos parciales, concurrencia y restauración en memoria.
- `tmp_codex/RESULTADO.md` recoge decisiones, consultas, rojos, resultados y límites de la prueba.

## Encontrado

### Contrato y despliegue

- Adopto el contrato asíncrono separado y las mismas asignaciones sintéticas en los dos destinos. Los puertos síncronos siguen intactos. En producción hay que provisionar asuntos y miembros en ambos. La ausencia de asignación en cualquiera de ellos cierra el acceso con `Asunto no disponible`.
- En cada operación el registro mantiene el bloqueo asesor transaccional de la pareja antes de abrir el almacén. Para dos pools distintos se compara la terna SQL `(current_database(), inet_server_addr(), inet_server_port())`. Se rechazan ternas incompletas o iguales. Se rechaza de entrada un mismo pool para evitar agotar un pool de una sola conexión. Dos bases de un mismo PostgreSQL pasan la comparación, como en la prueba local. Esto no demuestra independencia de servidores, soportes ni políticas de copia.
- La migración es común. La aplicación escribe los sobres en el almacén y las marcas en el registro. Solo persiste el identificador de maestra y dos sobres autenticados en una fila. Limpia ambas claves temporales en `finally` y solo desenvuelve tras confirmar las transacciones. El llamante limpia el buffer devuelto.
- El borrado exige `await marcar()` y luego `await borrar()` en otra transacción. La primera operación verifica la marca antes de confirmar. La segunda verifica la ausencia con un SELECT nuevo. Un disparador de prueba que omitió el DELETE causó error, conservó la marca e impidió entregar claves. El reintento funcionó.
- Para restaurar se conserva el registro vivo y se repone únicamente la fila envuelta. Hay que esperar `aplicarBorrado()` por asunto antes de servir. Con marca devuelve `true` incluso al repetir y la fila queda ausente. Sin marca devuelve `false` y conserva el par. Los errores impiden servir. También se ensayó reponer la misma copia antes de obtener y antes de recrear. Ambas vías confirmaron la purga antes de denegar. Otro despacho con igual id de asunto y otro asunto del mismo despacho siguieron legibles. No se modificó ningún consumidor externo a los archivos permitidos.
- Se mantiene la decisión del propietario de 35 días de copias de datos y 30 de claves. El registro independiente debe cubrir como mínimo los 35 días. Aquí no se purgan marcas ni se programan copias o tareas de retención. La política por categoría corresponde a G-CLAVES-RETENCION.

### Fallos reproducidos y decisiones conservadoras

- En el primer adaptador, una lectura con `REPEATABLE READ` iniciada mientras otro cliente registraba la marca podía devolver una clave tras esperar el bloqueo. Se observó `fulfilled` en lugar de `rejected`. `conContexto` ya había adquirido una instantánea al fijar las variables. El adaptador exige en el registro que cada sentencia pueda adquirir una instantánea nueva, como en `READ COMMITTED` y su equivalente en PostgreSQL, `READ UNCOMMITTED`. Rechaza `REPEATABLE READ` y `SERIALIZABLE`. La prueba observa la espera real en `pg_locks` y comprueba que aún no se ha adquirido conexión al almacén.
- Una prueba con un decodificador de pg que pierde el booleano de la respuesta real devolvía `false` por error. Ahora se exige un booleano explícito y la visibilidad del asunto en la misma consulta. También se simularon dirección y puerto incompletos. Por separado se revocó SELECT real sobre las marcas y se retiró la asignación en cada base. Ningún fallo se acepta como ausencia de marca.
- `pjm search "borrado"` devolvió el evento de integración de G-CLAVES. Los tres prechecks no dieron avisos. El número 003 estaba libre. No escribí eventos de projectmem.

### Evidencia final

| Comprobación | Resultado |
|---|---|
| Orden literal sin Git | 70 archivos, 1336 pruebas pasadas y 1 omitida. Esta versión conserva el separador `--` y Vitest ejecutó toda la suite. La salida agregada no identifica la omitida. |
| Focal sin separador y sin Git | 5 archivos, 56/56 pasadas, incluidas las 22 del nuevo adaptador con BD. |
| Verificación sin mutantes | TypeScript y ESLint a 0. 1336 pasadas y 1 omitida. En el adaptador V8 dio 98,70 % de sentencias, 97,56 % de ramas, 100 % de funciones y 100 % de líneas. jscpd señaló un clon previo entre `cache/migrate.ts` e `indice/cargar.ts`. |
| Stryker local | Solo `src/expediente/adaptadores/claves-postgres.ts`. Pasada inicial de 22 pruebas. 96,10 % frente al 85 % exigido. 124 mutantes, 74 muertos, 3 supervivientes, 47 descartados por compilación, 0 por tiempo y 0 sin cobertura. |
| Limpieza | Los catálogos de `postgres` en Docker, puerto 5433, dieron cero bases y roles temporales antes, tras las dos órdenes de test, tras verificar y tras mutar. Durante la última mutación la muestra registró 7 bases del motor, 7 roles expediente, 7 reid y una base verif. |

Los tres supervivientes afectaron a la factoría de error genérico, al literal de aislamiento alternativo y al encadenamiento opcional al clasificar el error SQL. Están detallados en `tmp_codex/salidas/supervivientes.txt`. Los 47 `CompileError` corresponden a mutantes, no al typecheck del producto.

No se usaron datos de personas ni copias reales. La maestra se generó en memoria. Las pruebas nuevas no usan el Llavero. La suite general incluye el test preexistente de Llavero temporal de macOS, con sus propias condiciones de omisión. No se proporcionaron credenciales de Anthropic ni se habilitaron pruebas en vivo.

## Órdenes ejecutadas

Las salidas largas están en `tmp_codex/salidas/`. `ordenes.txt` conserva los comandos de ejecución y de consulta de catálogos con sus códigos. Usé `TMPDIR="$PWD/tmp_codex"`, `TSX_DISABLE_CACHE=1`, `N8N_PESADO_DIR="$TMPDIR/pesado"`, `N8N_LIVE=0` y quité `GITHUB_ACTIONS` y `ANTHROPIC_API_KEY` del entorno de pruebas. Cada tanda se limitó a menos de cinco minutos.

### Lectura y preparación

- rc 0 en `pwd`, `git status --short`, `git rev-parse --short HEAD`, `git merge-base --is-ancestor dc4a978 HEAD`, `mkdir -p tmp_codex/salidas` y `ls db/motor`.
- rc 0 en las lecturas con `cat`, `head`, `tail`, `sed`, `rg` y `grep` de AGENTS, mapa, trampas, plan, spec, D7/D33/D35, recibos G-CLAVES y D1-ASUNTOS, skills, fuentes, configuración de pruebas y guías locales Next de Vitest y seguridad de datos. Se revisó la creación y limpieza actual de `verif_*` en `herramientas/lib/postgres.mjs`.
- Desde `/Users/fonsi/Documents/n8nJuridico`, rc 0 cada una en `pjm brief`, `pjm search "borrado"`, `pjm precheck db/motor/003_claves.sql`, `pjm precheck src/expediente/adaptadores/claves-postgres.ts` y `pjm precheck tests/expediente/adaptadores/claves-postgres.db.test.ts`.
- rc 0 en `node -v`, `pnpm -v`, `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml` y `pg_isready -h 127.0.0.1 -p 5433`. `docker compose ps --status running db` dio 125 por opción desconocida. `docker ps --format '{{.Names}} {{.Ports}}' | grep 5433` dio 0 y confirmó `n8njuridico-db-1`.
- No había `node_modules` al entrar. `timeout 125 pnpm install --offline --frozen-lockfile --ignore-scripts` dio 1 por `ERR_PNPM_NO_OFFLINE_TARBALL`. `timeout 145 pnpm install --frozen-lockfile --ignore-scripts` dio 0. La lectura directa de `node_modules/pg-pool/index.js` falló por ruta inexistente, la lectura bajo `node_modules/.pnpm/pg-pool@*/node_modules/pg-pool/index.js` dio 0.
- `node herramientas/pesado.mjs estado` dio 0. El sandbox denegó `ps -A -o pid,pcpu,etime,comm -r` durante una espera de CPU. La tubería con `head` devolvió 0 sin datos de procesos. La cola admitió el trabajo cuando hubo margen.

### TDD y aceptación

En tests y mutación el prefijo `timeout 275 node herramientas/verificar.mjs producto` creó y retiró una base verif propia. La orden `pnpm verificar` ya lo hace internamente. El ayudante del motor creó y cerró sus dos bases y sus cuatro roles por ejecución. Se consultó únicamente el catálogo administrativo para contar temporales mediante `node --input-type=module -e …` con `pg` y la ruta `/postgres`, rc 0 en todas las capturas.

| Orden bajo ese entorno | rc | Salida resumida o fichero |
|---|---:|---|
| `GIT_DIR=/nonexistent pnpm test -- tests/expediente/adaptadores/claves-postgres.db.test.ts` | 1 | `rojo-esquema.txt`, se obtuvo una lista vacía en vez de las dos tablas. |
| `GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/claves-postgres.db.test.ts` | 0 | `verde-esquema.txt`, 1/1 tras la migración. |
| Misma orden focal tras añadir casos del adaptador | 1 | `rojo-adaptador.txt`, faltaba el módulo y no se recogieron pruebas. |
| Misma orden con la firma provisional y después con dos casos adicionales | 1 y 1 | `rojo-contrato.txt` y `rojo-fallos.txt`, 15 y 17 fallos funcionales, respectivamente. |
| Misma orden focal con `--reporter=verbose` | 0 | `verde-contrato.txt`, 18/18. |
| `timeout 110 pnpm typecheck` | 0 | `tipos.txt`. |
| `timeout 275 pnpm verificar --sin-mutantes` | 0 | `verificar1.txt`, primera tanda. |
| `pnpm mutar --mutate src/expediente/adaptadores/claves-postgres.ts` | 0 | `mutacion1.txt`, 90,00 %. |
| Focal del adaptador con `--reporter=verbose` antes y después de corregir las lecturas | 1 y 0 | `rojo-instantanea.txt`, 2 fallos de 22. `verde-instantanea.txt`, 22/22. |
| `GIT_DIR=/nonexistent pnpm test -- tests/expediente/adaptadores/claves-postgres.db.test.ts tests/expediente/claves tests/expediente/bd/aislamiento.db.test.ts` | 0 | `test-literal.txt`, 1336 pasadas y 1 omitida. |
| `GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/claves-postgres.db.test.ts tests/expediente/claves tests/expediente/bd/aislamiento.db.test.ts --reporter=verbose` | 0 | `test-focal.txt`, 56/56. |
| `timeout 275 pnpm verificar --sin-mutantes` | 0 | `verificar.txt`, resultados finales arriba. |
| `pnpm mutar --mutate src/expediente/adaptadores/claves-postgres.ts` | 0 | `mutacion.txt`, 96,10 %. |
| `node -e …` sobre `reports/mutation/mutation.json` | 0 y 0 | `supervivientes1.txt` y `supervivientes.txt`. |
| `git status --short`, `git diff --check`, `git ls-files --others --exclude-standard` y revisión de espacios y finales de línea de los tres archivos nuevos con Node | 0 cada una | `alcance.txt`. Solo los tres archivos de producto y pruebas sin seguimiento. El recibo está ignorado. |

Siguiente paso: auditar e integrar el contrato y la migración 003, confirmar asignaciones y destinos independientes en despliegue y exigir la aplicación del registro vivo antes de servir cada restauración.
