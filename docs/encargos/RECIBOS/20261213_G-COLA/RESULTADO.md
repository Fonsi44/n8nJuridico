# G-COLA · Concesiones de trabajo y conciliación en Postgres

Entrega para auditoría sobre `f05b9ef`. Sin commit, cambios de rama ni envíos externos. Las tres órdenes de aceptación terminaron con rc 0. La incidencia del primer rojo se detalla en «Encontrado».

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las instrucciones aplicables al encargo.
- `superpowers:test-driven-development` para los ciclos de migración, alta, concesiones, escrituras, efectos e identidad.
- `superpowers:systematic-debugging` para investigar la selección de Vitest, la BD del primer rojo, la codificación de usuarios y la omisión de la suite.
- `superpowers:verification-before-completion` para comprobar los códigos, los denominadores y la limpieza tras la última edición.
- `cierre-de-sesion` en la modalidad de Codex, con comprobación documental, estado de archivos y este recibo. La integración, los commits y el registro en projectmem corresponden al coordinador.

## Bloqueado

- Ninguna comprobación de G-COLA quedó pendiente. Pasaron los 214 casos de los tres archivos solicitados, incluidos 174 de cola en PostgreSQL 17. El verificador global omitió una prueba de Llavero de macOS. Una ejecución específica confirmó `security create-keychain no disponible (rc 50)`.
- Stryker superó el 85 % exigido en la única fuente mutada. Quedó un superviviente en `cola.ts:106`. Al quitar el rechazo inmediato si el bloqueo no encontró fila, el UPDATE posterior también rechaza los casos probados. Conservo la comprobación para impedir una escritura sobre una fila que apareciera entre ambas sentencias.

## Cambiado

- `db/motor/004_trabajos.sql` crea la tabla con identidad y FK compuestas, restricciones de estado, índice de turno, RLS forzada y privilegios de aplicación.
- `src/expediente/bd/cola.ts` exporta los tres tipos y la cola transaccional por asunto, con recuperación de caducadas y conciliación sin llamadas externas.
- `tests/expediente/bd/cola.db.test.ts` cubre 121 celdas de la matriz y 53 pruebas adicionales de concurrencia, persistencia, entradas, aislamiento y recuperación. El cierre verifica en catálogo la desaparición de la base y los dos roles propios.
- `tmp_codex/RESULTADO.md` recoge decisiones, incidencias, comprobaciones y resultados.

## Encontrado

### Incidencia de aislamiento del primer rojo

Configuré la URL de mantenimiento en `/postgres` para la primera prueba del motor, cuyo helper crea su propia base. En este checkout `pnpm test -- rutas` pasa el segundo separador a Vitest y ejecutó 72 archivos. Otras pruebas aplicaron las seis migraciones del núcleo en la base de mantenimiento `postgres` del Docker local. Esto incumplió el aislamiento temporal en esa primera ejecución. La base del proyecto `chat` quedó fuera. Las comprobaciones posteriores usaron `herramientas/verificar.mjs producto` o el propio `pnpm verificar`, que crean y retiran una base `verif_*` para la suite. El motor usa además `motor_prueba_*` y roles de login desechables.

Comprobé en catálogo los tiempos de las migraciones, de 21:17:41.494 a 21:17:41.569 UTC, y las transacciones 2268483, 2268487, 2268492, 2268495, 2268498, 2268504 y 2268506. Las once tablas de datos estaban vacías y el registro tenía solo las seis migraciones de esa ejecución. Sin otras conexiones, bajo bloqueo exclusivo y con comprobaciones de identidad y contenido, retiré en una transacción esas doce tablas y los tres objetos de la migración 004 creados en la transacción 2268498. Usé RESTRICT sin cascada. El recuento final en `postgres` dio 0 tablas públicas, 0 extensiones unaccent, 0 funciones boe_vector y 0 configuraciones es_unaccent. No borré la base de mantenimiento ni las bases o roles preexistentes.

### Contrato y decisiones

- Cada trabajo identifica **un único efecto lógico**. La clave de trabajo es exactamente `claveEtapa(entrada)`. La clave externa es el SHA-256 de la tupla JSON `["efecto/v1", clave]`. Se conserva tras «no ejecutado» para que un nuevo intento no multiplique efectos. La generación distingue las respuestas tardías. Un segundo efecto independiente requiere otra etapa. La fila guarda identificadores y huellas, sin entradas, citas, cuerpos ni mensajes de error.
- El inicio se devuelve después de confirmar la transacción. La incertidumbre impide toda concesión automática. El UPDATE de conciliación bloquea y revalida la identidad y el estado. «Desconocido» conserva la obligación. Tras cancelar solo se permite resolver la referencia pendiente, sin publicar la huella ni reabrir el trabajo. No se implementó transporte ni se invocaron proveedores.
- El presupuesto configurable admite enteros de 1 a Number.MAX_SAFE_INTEGER y se consume al conceder. La duración configurable se expresa en milisegundos enteros positivos seguros. No hay plazos ni máximos operativos prefijados. Los límites técnicos son la exactitud numérica de JavaScript, el rango de Date para el vencimiento devuelto por PostgreSQL y 256 bytes UTF-8 para el identificador de trabajador. Se revierte la escritura si la fecha no es representable. Las huellas usan el validador del dominio.
- El trabajador aporta identidad y generación. El reloj de la BD determina si sigue vigente tras bloquear la fila. La prueba espera a que Postgres confirme el bloqueo y entonces fija la caducidad por SQL. Al tomar y al recuperar se saltan filas bloqueadas. La siguiente pasada puede recogerlas. La recuperación devuelve el número real de cambios y no consume intentos adicionales.
- En una prueba sintética un sustituto UTF-16 aislado se convirtió en U+FFFD y adquirió la membresía de otro usuario. Se comprobó el rojo y se rechazó en la cola todo identificador de contexto o trabajador que no sobreviva a la codificación. No se modificó el helper compartido. Conviene que el coordinador valore por separado la validación en `conexion.ts`.
- El inventario inicial ya contenía una base temporal de motor y cuatro roles. El cierre del archivo comprueba por nombre la ausencia de sus tres objetos propios. En la primera comparación posterior a Stryker apareció una verificación concurrente `verif_54640_*` iniciada a las 21:28:08 UTC, seis segundos después de terminar la mutación. No se intervino en ella.

## Órdenes ejecutadas

Se agrupan las lecturas repetidas y los ciclos que usaron el mismo comando. Salidas de pruebas en `tmp_codex/salidas/`, con códigos en `ordenes.txt`. Se usó TMPDIR dentro de este worktree y `timeout -k 6 280` para las puertas. No se ejecutó Stryker global.

### Preparación y diagnóstico

- rc 0 · `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, `git rev-parse --short HEAD`, lecturas con `rg`, `grep`, `head`, `tail`, `sed`, `cat`, `wc`, `ls`, `find` y `du` de reglas, skills, documentación, configuración, código y resultados. `rg -ni 'cuarentena|SKIP LOCKED|idempotencia por etapa' docs/` encontró el plan y la especificación.
- rc 0 cada una · Desde el principal, `pjm brief`, `pjm search idempotencia` sin coincidencias y `pjm precheck src/expediente/bd/cola.ts` sin avisos.
- rc 1 · `docker compose ps db --format ...` no admite ese indicador aquí. rc 0 · `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db` confirmó postgres:17 sano en 5433. rc 0 · `pg_isready -h 127.0.0.1 -p 5433` y validación de host, puerto y ausencia de parámetros de la URL mediante Node.
- rc 1 · Los sondeos de `node_modules` local y de variables de conexión no encontraron instalación ni URL exportada. rc 0 · `cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml`, copia temporal sin Git con `git ls-files -z | tar -cf - --null -T - | tar -xf - -C tmp_codex/ensayo` y `cp -cR` de dependencias. Se sincronizaron los tres archivos nuevos antes de cada puerta con `cp` y `cmp`.
- rc 0 · `node -v`, `pnpm --version`, `pnpm exec vitest --version` dieron Node 24.22.2, pnpm 12.8.1 y Vitest 5.1.2. Al comprobar la versión, pnpm reinstaló automáticamente paquetes del lockfile desde el registro npm y creó una caché ignorada en la raíz. La trasladé a `tmp_codex` con `mv` (rc 0) y fijé pnpm sin conexión y sin reinstalación automática para el resto. Los sondeos de rutas ausentes con `ls` dieron rc 1. No hubo peticiones a Anthropic ni a APIs de pago.
- rc 0 · Consultas locales con `node` y `pg` para inventarios, atribución por transacción, limpieza acotada de los objetos de prueba en mantenimiento y comprobación posterior. `node herramientas/pesado.mjs estado` dio rc 0. El sondeo de PID con `ps -p 54640` dio rc 127 por restricción del entorno. Las comparaciones intermedias con `cmp` dieron rc 1 mientras figuraba la verificación concurrente.

### Ciclos TDD

En el primer rojo ejecuté `GIT_DIR=/nonexistent pnpm test -- tests/expediente/bd/cola.db.test.ts`. Desde el primer verde usé `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/expediente/bd/cola.db.test.ts`. Las ediciones de los tres archivos con here-doc, Node y apply_patch terminaron a 0.

| Ciclo | Rojo, rc 1 | Verde, rc 0 |
| --- | --- | --- |
| Migración | Falta la relación expediente.trabajos | 1 pasada |
| Encolar | No existe el módulo cola | 10 pasadas |
| Tomar y recuperar | 18 fallos por falta de tomar | 28 pasadas |
| Escrituras | 9 fallos por métodos ausentes | 37 pasadas |
| Efectos y matriz | 7 fallos, luego 53 por iniciarEfecto, conciliar y cancelación de incierto | 171 pasadas |
| Identidad y recuperación múltiple | La identidad mal codificada obtuvo una concesión | 174 pasadas |

### Aceptación

- rc 0 · `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test -- tests/expediente/dominio/idempotencia.test.ts tests/expediente/bd/cola.db.test.ts tests/expediente/bd/aislamiento.db.test.ts` ejecutó 72 archivos, 1.527 pruebas pasadas y una omitida.
- rc 0 · La misma orden sin el separador tras `test` seleccionó 3 archivos y pasaron 214 de 214. rc 0 · `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/llavero.test.ts --reporter=verbose` confirmó 10 pasadas y la omisión ajena al encargo.
- rc 0 en ambas tandas · `pnpm verificar --sin-mutantes` pasó tipos, lint, cobertura y duplicados. Primera tanda con 1.524 pasadas y una omitida. Final con 1.527 pasadas y una omitida. Cobertura de cola al 100 % en sentencias, ramas, funciones y líneas. El único duplicado detectado está en cache/migrate.ts e indice/cargar.ts, fuera de estos cambios.
- rc 0 en ambas tandas · `node herramientas/verificar.mjs producto pnpm mutar --mutate src/expediente/bd/cola.ts`. Primera tanda 97,92 %. Final **99,06 %** con 174 pruebas iniciales, 105 mutantes muertos, 1 superviviente, 0 sin cobertura, 0 tiempos agotados y 33 errores de compilación excluidos del denominador (105/106). Se contrastaron los JSON de cobertura y mutación mediante Node, rc 0.
- rc 0 · `node herramientas/saber.mjs lint` dos veces, 23 páginas y avisos de topes para CLAUDE.md (40/40) y DECISIONES.md (30/30). `git diff --check` a 0 sobre lo rastreado. Las tres fuentes nuevas están sin añadir. Se comprobaron aparte con `cmp`, `shasum -a 256` y búsqueda de espacios finales.
- rc 0 · Comparación final de catálogo mediante `node` y `pg` con corte al terminar la última mutación, en `salidas/limpieza.txt`. Permanecían los cinco objetos previos. Cero altas residuales de la tanda, cero roles o bases nuevos del motor y solo la verificación posterior de otro proceso.
- La revisión automática rechazó antes de ejecutar la limpieza con `rm -f` por exigir una alternativa más segura. rc 0 · Tras comprobar rutas, tipos y copias con `test` y `cmp`, retiré sin forzar las copias temporales propias y sus cachés mediante `rm -r` y las lecturas auxiliares con `rm`. Se conservan las salidas de prueba. rc 0 · Escritura del recibo, validación de apartados, `git diff --check` y `git status --short`. Solo figuran los tres archivos nuevos permitidos. El recibo está ignorado.

Siguiente paso: el coordinador audita G-COLA, revisa la incidencia de aislamiento del primer rojo y confirma la numeración de la migración antes de integrar.
