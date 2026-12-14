# P1-SSOC · Concurrencia de SSO en PostgreSQL

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las habilidades. La descripción de `encargo-codex` excluye al ejecutor. Integrar y cerrar la sesión de coordinación quedan fuera del encargo.
- `superpowers:systematic-debugging` para trazar las dependencias de administración, recuperación, expedientes y selección y contrastarlas con las esperas observadas.
- `superpowers:test-driven-development` para reproducir los cruces sobre B antes de cambiar producción y repetir con C.
- `superpowers:verification-before-completion` para comprobar los códigos, los resultados funcionales, el alcance, los catálogos y los informes nuevos.

## Bloqueado

Sin bloqueos técnicos del alcance local de C. Pasaron todas las órdenes finales y las dos fuentes superaron el 85 % sin agotados.

P1-SSO sigue abierta. Coordinación debe auditar, confirmar el ordinal 029 al integrar y mantener pendientes autorización, alta, rotación y revinculación verificables, MFA, sesiones limitadas al despacho, retirada de retos y sesiones, registro de accesos y prueba de extremo a extremo. El propietario conserva proveedor, cuentas, configuración real, custodia de claves y gasto. La prueba de selección solo ejercita la relación de BD con datos sintéticos.

## Cambiado

- `web/lib/cuenta/sso.ts` incorpora `bloquearDespacho`, el orden común en las tres operaciones, bloqueos compatibles con las claves ajenas y la comprobación de la pertenencia de destino en revocación.
- `web/pruebas/cuenta-sso.test.ts` añade 15 casos, distingue esperas por PID y modo, comprueba los efectos y mueve la pausa del borrado a una fila auxiliar del esquema de prueba.
- `tmp_codex/RESULTADO.md` recoge el dictamen técnico y las mediciones. Evidencias temporales en `tmp_codex/salidas/`.

## Encontrado

### Base y alcance

HEAD efectivo `80006204fd43d530d2b9b2664b9b4c174a375547`. Base histórica de B `6723ff24bb04851da69f25c0b355cc322e42eb6e`. Las cinco altas del índice al entrar coincidían por bytes con el parche B del principal, SHA-256 `ceb0efaa0fcabaacc86a3eb068bd4915bb3430c8ad1aead4391b2490614a3693`. Sin diferencias sin preparar al inicio. El índice se conserva. Solo SSO y su prueba tienen diferencias de trabajo. OIDC, su prueba y 029 coinciden con el índice. Sin commit ni cambios de rama.

El precheck del principal señaló #0075, #0076 y #0077. Los 16 interbloqueos de coordinación sobre B y sus mediciones 120/120 focal, 632/632 suite, OIDC 95/98 y SSO 124/134 son antecedentes. Entre la base histórica y la efectiva cambiaron, entre otros, los tests de MFA y recuperación y se añadieron pruebas de firma e índice. C aporta 15 casos a los 27 de SSO. Las diferencias del total de la suite incluyen ese avance de base.

### Reproducción y corrección

En los dos rojos `sso.ts` seguía idéntico a B. El primero dejó 27/37 en verde. Para los nueve cruces directos la inspectora retuvo la tabla del esquema aleatorio en modo SHARE, localizó la primera sentencia esperando a la inspectora y la segunda esperando directamente al primer PID. Se refrescó la instantánea de estadísticas en cada sondeo. Un mismo sondeo distingue las dos formas de cada espera. Se liberó la barrera antes de recoger los desenlaces con `allSettled` y comprobar el estado. `intercalar` drena las promesas también al fallar. En las nueve parejas terminó la primera operación y rechazó la promesa SSO. Ningún agotamiento de sonda acredita estos defectos. Se observaron desenlaces y esperas, sin atribuir variaciones del contador global de una base compartida.

| Cruce | Rojo propio sobre B | Verde de C |
| --- | --- | --- |
| Renombrar y revocar | 200, rechazo, vínculo e intento vivos | 200 y 204, nombre nuevo, miembro conservado, sin vínculo ni intento del miembro |
| Retirar y revocar | 200, rechazo pese a la cascada | 200 y 404, sin miembro, vínculo ni intento |
| Renombrar y consumir | 200, rechazo y un intento | 200 y verdadero, nombre nuevo, sin intento, repetición rechazada |
| Renombrar y crear | 200, rechazo y cero intentos | 200 y valor canónico, nombre nuevo, una sola huella correspondiente |
| Revocar primero | La fila propia seguía editable al esperar por el intento | NOWAIT propio dio 55P03, la edición esperó a la revocación, 204 y 200, nombre nuevo, miembro conservado y retirada completa |
| Alta y crear | Una carpeta, rechazo y cero intentos | Una carpeta privada del titular y una única huella del valor canónico |
| Alta y consumir | Una carpeta, rechazo y un intento | Una carpeta privada del titular, verdadero, cero intentos y repetición rechazada |
| Alta y revocar | Una carpeta, rechazo, vínculo e intento vivos | Una carpeta privada del titular, 204 y retirada completa |
| Compartir y revocar | Una asignación, rechazo, vínculo e intento vivos | Carpeta compartida, una asignación al miembro, 204 y retirada completa |
| Seleccionar y revocar | Una selección, rechazo, vínculo e intento vivos | Una selección de la carpeta y sesión correctas, 204 y retirada completa |

- **#0075.** `cambiarDespacho` toma despacho y titular antes de escribir la actividad o borrar al miembro. B retenía la cuenta requerida por la actividad y esperaba al titular. Con UUID menor para el miembro también podía retener su pertenencia antes de esperar al titular y bloquear la baja. C localiza sin bloqueo de fila y toma primero FOR SHARE sobre el despacho localizado, en la misma transacción, compatible con otra operación SSO. Se observó la espera directa por el despacho sin RowShareLock concedido sobre cuentas. En el inverso se comprobó la fila propia por NOWAIT antes de la edición y luego la espera del JOIN de edición por el PID de revocación. La fila ajena permaneció editable. Se comprobó una sola actividad del actor por edición.
- **#0076.** El alta retiene la pertenencia del titular FOR SHARE. La clave ajena del creador necesita KEY SHARE de su cuenta. B la retenía FOR UPDATE mientras esperaba la pertenencia.
- **#0077.** Compartir y seleccionar retienen también la pertenencia del titular. La asignación necesita KEY SHARE de la pertenencia del miembro y la selección necesita KEY SHARE de la sesión. B retenía esas filas antes de esperar al titular. En C las cuentas ordenadas, la sesión del actor en revocación y las pertenencias ordenadas se bloquean FOR NO KEY UPDATE. Así compiten con cambios, borrados y otras operaciones SSO y permiten las referencias anteriores. En los cinco cruces de expedientes se observó por PID la espera en miembros con el nuevo modo. Se mantuvieron titular, pertenencias, sesión y vínculos no afectados. En los cruces se contrastó también un despacho independiente con nombre, pertenencias, vínculos, intentos, actividad y número de carpetas.

El segundo rojo repitió los nueve rechazos y la fila propia libre. Cuatro nuevos casos no encontraron en B la espera por despacho dentro del tiempo de sondeo. Son pruebas de ausencia del bloqueo, separadas de los cruces. En C, tras borrar el despacho en la inspectora, crear devolvió ausencia, consumir falso y revocar 404 o 401 al perder la sesión. También se revalida la sesión si el destino faltaba desde el inicio. La revocación solo entra en administración con despacho presente y conserva el borrado condicionado a vigencia. Se mantiene FOR UPDATE de vínculo e intentos, ordenados estos últimos por huella cuando procede.

El disparador de prueba se detiene ahora en una fila ordinaria de `pausa_sso`. Se observó por PID el DELETE ya iniciado antes del vencimiento y se esperó el cruce del plazo con `clock_timestamp()`. Resultado falso y cero intentos. Se retiran disparador, función y tabla en finally. Siguen pasando el consumo único, el rechazo ordinario que consume, la marca de control y reversión del borrado omitido con firma válida y con entrada nula, el error neutro sin causa, COMMIT diferido, integridad, unicidad, cascada y migración repetible. Se conserva el límite de B ante desconexión al confirmar. El desenlace puede ser desconocido y no se reintenta ni se publica éxito.

### Mutación de C y limpieza

Una ejecución completa por fuente, sin cortes ni tramos. Cada JSON es posterior al inicio de su ejecución. Verifiqué que contiene exclusivamente la ruta relativa indicada, la misma fuente por bytes y mutantes únicos según ruta, posición inicial y final con columna, mutador y sustitución. Ambos cotejos y ambas copias dieron rc 0. El informe de trabajo final coincide con la copia SSO. Todas las posiciones están dentro de la fuente.

| Fuente y líneas | JSON en salidas | Total | Killed | Survived | NoCoverage | Timeout | Ignored | CompileError | RuntimeError | Puntuación | Con Timeout en denominador |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `lib/cuenta/oidc.ts` 1–166 | `c-oidc-completo-1.json` | 129 | 95 | 3 | 0 | 0 | 0 | 31 | 0 | 95/98 = 96,94 % | 96,94 % |
| `lib/cuenta/sso.ts` 1–251 | `c-sso-completo-1.json` | 202 | 140 | 14 | 0 | 0 | 0 | 48 | 0 | 140/154 = 90,91 % | 90,91 % |

Fórmula por archivo de 100 × Killed / (Killed + Survived + NoCoverage). El contraste añade Timeout solo al denominador. Ningún error de compilación entra en los puntuables. Sobreviven cambios en OIDC en las líneas 18, 139 y 153 y en SSO en 30, 45, 90, 93, 146, 174 y 216. Entre ellos están condiciones de presencia y límites de tiempo. Por ejemplo, aunque se ignore la ausencia del despacho en la línea 30, al eliminarlo también desaparecen las pertenencias y vínculos y las comprobaciones posteriores pueden producir la misma respuesta. El orden se acredita además observando las esperas, la prueba NOWAIT y el código. Los supervivientes limitan la cobertura de mutación y no demuestran por sí mismos fallos del producto.

Los censos `c-catalogo-{0,focal,suite,build,oidc-1,sso-1}.txt` dieron rc 0 y los mismos 52 nombres por comparación exacta, rc 0. La muestra intermedia `c-catalogo-verde.txt`, tomada con la focal ya en marcha, dio 53 (consulta rc 0, comparación rc 1). La diferencia desapareció al terminar la focal. No se retiró manualmente ningún esquema. Sin cortes, sin temporales de Stryker pendientes ni cambios en la base compartida fuera del aislamiento de las pruebas.

## Órdenes ejecutadas

Raíz del worktree, `TMPDIR="$PWD/tmp_codex"`, una orden pesada cada vez. Límite externo `timeout -k 4 290`. Tiempos de pared con cola. Por cada ejecución figuran la orden, salida y pareja rc/segundos en `salidas/c-<nombre>.{orden,txt,rc}`. Los nombres de la tabla omiten el prefijo c-. Los dos controles tempranos de tipos y lint fueron sobre las primeras pruebas en rojo y se repitieron sobre el resultado final.

| Nombre | Orden | rc | s | Resultado |
| --- | --- | ---: | ---: | --- |
| rojo1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` | 1 | 102 | 27/37, nueve cruces y el inverso en rojo, Vitest 24,60 s |
| tipos-rojo | `timeout -k 4 290 pnpm -C web typecheck` | 0 | 5 | Control temprano |
| lint-rojo | `timeout -k 4 290 pnpm -C web lint` | 0 | 9 | Control temprano |
| rojo2 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` | 1 | 75 | 28/42, repite el rojo y se añaden cuatro esperas ausentes, Vitest 48,88 s |
| verde1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-sso.test.ts` | 0 | 13 | 42/42, Vitest 7,97 s |
| focal1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuenta-oidc.test.ts pruebas/cuenta-sso.test.ts pruebas/migraciones.test.ts pruebas/identidades.test.ts pruebas/cuenta-despacho.test.ts pruebas/cuenta-mfa.test.ts pruebas/cuenta-recuperacion.test.ts` | 0 | 19 | 158/158 en 7 archivos, Vitest 17,82 s |
| suite1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web test` | 0 | 44 | 779/779 en 58 archivos, Vitest 42,51 s |
| tipos | `timeout -k 4 290 pnpm -C web typecheck` | 0 | 2 | Sin errores |
| lint | `timeout -k 4 290 pnpm -C web lint` | 0 | 3 | Sin avisos |
| build | `timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web build` | 0 | 4 | Tipos y generación de 25/25 páginas |
| oidc-completo-1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/oidc.ts --timeoutMS 15000 --concurrency 3` | 0 | 78 | Completo, 129 únicos |
| sso-completo-1 | `GIT_DIR=/nonexistent timeout -k 4 290 node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/cuenta/sso.ts --timeoutMS 15000 --concurrency 3` | 0 | 129 | Completo, 202 únicos |

### Consultas y controles auxiliares

- `pwd`, `mkdir -p tmp_codex/salidas`, `git rev-parse HEAD`, `git status --short`, `git diff --cached --name-status`, `git diff --name-status`, `git diff --stat`, `git diff --check`, `git log -3 --oneline`, `git diff 6723ff24 HEAD --stat -- web/` y contraste de web entre e3c616c y HEAD, rc 0. `git diff --cached --binary | shasum -a 256`, `shasum -a 256` sobre el parche B del principal y `cmp` del parche con el índice, rc 0. `git show` y `cmp` de despacho, recuperación, conexión y migraciones 001 y 002 contra e3c616c y de las tres altas intactas contra el índice, rc 0.
- Desde el principal, `pjm brief`, `pjm search "interbloqueo"` y `pjm precheck web/lib/cuenta/sso.ts`, rc 0 cada una. La primera llamada por bucle a search y precheck pasó cada suborden como un solo argumento en zsh, rc 2 en ambas, corregido con argumentos separados.
- Lecturas locales mediante `cat`, `sed`, `head`, `tail`, `grep`, `rg`, `wc` y `nl` de reglas, habilidades, documentación, recibos, devolución, guías locales de Next, fuentes, pruebas y configuración, rc 0 en las lecturas efectivas. Consultas exploratorias sin coincidencia, rc 1, para encabezados D en la tabla de decisiones, sufijo .ts de Vitest (es .mts), comodín de setup y listados iniciales de Prettier en raíz y sandbox ausente. Se usaron `web/vitest.config.mts`, `web/pruebas/entorno.ts` y el Prettier local de web. `which`, `node -v`, `pnpm -v`, `pg_isready`, `node herramientas/pesado.mjs estado`, `date` y `stat`, rc 0. `timeout --version` no admitido por el binario local, tubería con head rc 0. Sin instalaciones.
- Edición de las pruebas por `python3`, heredoc y parche local, parche de producción, `web/node_modules/.bin/prettier --write` restringido a las rutas modificadas, rc 0. `cmp` de producción con B antes de la corrección, rc 0. `shasum -a 256` de los archivos medidos y `shasum -a 256 -c` sobre `c-finales.sha256`, rc 0.
- Censos desde web con `NODE_ENV=test TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent timeout 20 node --import tsx --import ./pruebas/entorno.ts --input-type=module`, `enWeb` y solo SELECT de nombres en pg_catalog.pg_namespace por el patrón de aislamiento. Se compararon con `cmp -s`. Detalle arriba.
- `cp` del informe previo a `c-previo-no-puntuable.json`, rc 0, excluido. `awk 'END { print NR }'` sobre las fuentes, rc 0. Copias de informes posteriores a su marca de inicio y cotejos con `node --input-type=module`, resultados en `c-verificar-*.txt`. Comprobación por ruta, bytes y clave de mutante, sin imprimir sustituciones ni datos de prueba.

Siguiente paso: Coordinación debe auditar el acumulado con las dos modificaciones sin preparar y confirmar 029 antes de integrar, manteniendo P1-SSO abierta.
