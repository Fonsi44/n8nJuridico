# F4-LIMITEB · Peticiones de chat

## Skills usadas

- `superpowers:systematic-debugging`. Contrasté el recibo, reproduje los cambios de representación y las lecturas durante la exención y examiné la construcción de ambos esquemas en Zod 4.6.7.
- `superpowers:test-driven-development`. Probé primero A con los casos de instantánea y de exención y observé después el descriptor oculto en los dos productores antes de modificarlos.
- `superpowers:verification-before-completion`. Comprobé los códigos de salida, la cobertura, las cinco fuentes de Stryker, la limpieza de las bases y la huella final del índice.
- La ficha local `encargo-codex` se reserva a coordinación y excluye expresamente al ejecutor. No realicé lanzamiento, integración ni cierre de sesión de coordinación.

## Bloqueado

Ningún bloqueo de implementación. La suite general omitió 4 pruebas y dos mutantes del límite agotaron el tiempo. Los excluí del porcentaje y detallo las repeticiones abajo. El contador de producción continúa a cargo de coordinación. No se usaron proveedores externos.

## Cambiado

La entrega A estaba aplicada en el índice sobre `cf99203`. El diff binario de las seis rutas tenía la misma huella SHA-256 que el recibo, `5201dba1285fccf0fced2ec3e10efd4b72e4db8515f19279d8a09f137a8e77ad`. El diff sin preparar estaba vacío.

- `src/server/limite-entrada.ts` · Preparación de la instantánea y decisión de la exención.
- `tests/server/limite-entrada.test.ts` · Casos de las sondas, rechazo sin efectos, referencias repetidas, bytes e integración de las etapas pequeña y grande.
- `src/pipeline/verificador.ts` · Copia superficial de los campos públicos del esquema al construir la petición.
- `src/pipeline/implicacion.ts` · La misma proyección, sin cambiar el ajuste de enteros.
- `tests/pipeline/verificador.test.ts` · Descriptor de origen y de petición, identidad, JSON, bytes, semilla de la propiedad y tiempos.
- `tests/pipeline/implicacion.test.ts` · Descriptor, identidad, JSON, bytes y tiempos.
- `src/server/deps.ts` · Sin cambios sobre A. Montaje del contador por modelo.
- `tests/server/deps.test.ts` · Sin cambios sobre A. Cobertura del montaje.
- `src/llm/provider.ts` · Sin cambios sobre A. Contrato del proveedor.
- `tests/llm/provider.test.ts` · Sin cambios sobre A. Reservas y gasto anterior.
- `tmp_codex/RESULTADO.md` · Este recibo. Salidas de trabajo en `tmp_codex/salidas/`.

## Encontrado

Las sondas son sintéticas. En A el control ordinario estimado en 95.001 bytes cortó por exceso tras un recuento simulado. Buffer pasó a 94.988 y generó sin contar. Con el Map el generador vio el byte 77. Los seis accesores se ejecutaron y hubo generación en todos los casos, sin contar. También se delegaron el proxy y el sistema heredado. No consta un incidente de usuario.

El metadato propio no enumerable de Zod sí estaba presente en las peticiones reales de las dos funciones, con una función en `~standard.jsonSchema.input`. La proyección en origen conserva el esquema exportado. Para comparar la petición se reutiliza el mensaje capturado, incluido su identificador.

Los bytes UTF-8 del JSON de petición y modelo más 1.024 forman una cota. Hasta 95.000 inclusive se genera sin contar. Por encima, los dobles simulan un recuento. El exceso confirmado da `cota_entrada/tokens_contados`. Sin contador, con fallo o con recuento inválido hay abstención técnica. La reserva económica sigue a cargo del proveedor. El corte no consume ni deshace el gasto anterior. Falta conectar el contador por G-SALIDA-MIGRAR tras G-SALIDA-RED. Hasta entonces una petición puede quedar sin respuesta aunque cupiera. Sin llamadas externas, tokens reales ni medición de coste o calidad.

La comprobación de la raíz descarta proxies antes de inspeccionar los descriptores. Rechaza también claves simbólicas y campos ocultos. En las peticiones no exentas se validan los datos originales y después el clon para detectar tipos especiales con prototipo sustituido. El conjunto de objetos visitados permite alias. La serialización de la petición original rechaza los ciclos. Las dos copias recuperan el prototipo nulo de la raíz cuando procede. Se rechazan serializadores heredados, pero nombres propios como `toJSON` o `~standard` se admiten con datos públicos simples.

### Sondas de cierre de B

| Entrada | Estimación original | Tras clonar en el control | Recuentos | Generaciones | Clase |
| --- | ---: | ---: | ---: | ---: | --- |
| Array ordinario | 95.001 | 95.001 | 1 | 0 | tokens_contados |
| Buffer | 95.001 | 94.988 | 0 | 0 | instantanea_invalida |
| Map con vista compartida | 95.001 | 95.001 | 0 | 0 | instantanea_invalida |

El byte original quedó en 0. Cada accesor de los seis campos dio cero lecturas, recuentos y generaciones. El proxy y el sistema heredado también se rechazaron. Con BigInt anidado o sin opcionales, el planificador ordinario delegó una vez la misma instancia sin contar. El redactor grande recibió un corte tras un recuento simulado. Las pruebas de rechazo no registraron reservas ni cargos.

| Etapa con modelo local | Bytes del esquema | Estimación pequeña | Estimación grande | Recuentos pequeña / grande | Generaciones pequeña / grande |
| --- | ---: | ---: | ---: | ---: | ---: |
| Verificación | 307 | 2.845 | 102.844 | 0 / 1 | 1 / 1 |
| Implicación | 359 | 2.458 | 102.457 | 0 / 1 | 1 / 1 |

Los cuatro esquemas de petición fueron objetos distintos sin descriptor oculto, con JSON idéntico. Los exportados conservaron el descriptor. Se preservaron el veredicto negativo y el rechazo del índice 0.

## Órdenes ejecutadas

Se usó `TMPDIR="$PWD/tmp_codex"` y `TSX_DISABLE_CACHE=1`. Las órdenes de prueba focal llevaron `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent`. Todas las rutas de salidas se entienden bajo `tmp_codex/salidas/`.

- rc 0 · `git rev-parse --short HEAD`, `git diff --name-status`, `git diff --cached --name-status`, `git diff --cached --binary | shasum -a 256`, `shasum -a 256 docs/encargos/RECIBOS/20261214_F4-LIMITE/codex.diff`.
- rc 0 · Consultas locales con `cat`, `head`, `tail`, `rg`, `sed -n` y `grep` sobre las reglas, el mapa, el recibo A, las decisiones y páginas citadas, plan, spec, prerregistro, fuentes, pruebas y configuración. Véanse `lecturas.txt`, `refs.txt`, `recibo.txt`, `base.txt` y `etapas.txt`. La ruta numerada de las guías de Next no existía (rc 1). `find` localizó `app/guides/server-and-client-boundary.md` (rc 0). Disponible `timeout` en lugar de `gtimeout` (búsqueda conjunta rc 1).
- rc 0 · `rg -ni '95[._ ]?000|cota_entrada|límite de evidencia' docs/ src eval` y `rg -ni 'VERIFICACION_JSON_SCHEMA|IMPLICACION_JSON_SCHEMA' docs/` en `limite.txt` y `zod.txt`.
- rc 0 cada una · Desde el principal, `pjm brief`, `pjm search F4-LIMITE`, `pjm search Zod` y `pjm precheck` individual de las seis rutas cambiadas sobre A. Sin avisos en las seis, véase `pjm.txt`.
- rc 0 · `node -v` (24.22.2), `pnpm -v` (12.8.1), `node -p "require('zod/package.json').version"` (4.6.7). Inspección con `node -` de la clonación de objetos con prototipo sustituido y de los descriptores de Zod en su fuente.
- rc 1 esperado · `pnpm test tests/server/limite-entrada.test.ts` contra A. 18 fallos y 32 pases en `B-rojo1.txt`. Los dos casos de instantánea y los seis accesores generaron en vez de rechazar.
- rc 1 esperado · `pnpm test tests/pipeline/verificador.test.ts tests/pipeline/implicacion.test.ts`. 2 fallos y 28 pases en `B-rojo2.txt`. Ambos descriptores estaban presentes.
- rc 1 esperado · `pnpm test tests/server/limite-entrada.test.ts` con los negativos ampliados. 38 fallos y 41 pases en `B-rojo3.txt`.
- rc 0 · `TSX_DISABLE_CACHE=1 node --import tsx -` en memoria para contrastar Map con prototipo nulo y las sondas con el limitador de A. El Map con prototipo sustituido reaparece como Map tras clonar. Las dos proyecciones en origen ya dejaban pasar las cuatro peticiones con los bytes esperados.
- rc 1 esperado · `pnpm test tests/server/limite-entrada.test.ts -t 'no representable'` sobre el limitador de A, 14 fallos, 3 pases y 64 fuera del filtro en `B-rojo4.txt`.
- rc 1 · Primera focal de siete archivos, `B-focal1.txt`. Pasaron 340 pruebas pero falló la recogida de verificador. rc 2 en el primer `pnpm verificar --sin-mutantes`, TS2353 y TS7006. `@fast-check/vitest` espera la propiedad antes del tiempo numérico. Usé Vitest con opciones de 35 s y `fc.assert(fc.asyncProperty(...), { seed: 20261211 })`.
- rc 0 · Segunda focal, 365 pases en `B-focal2.txt`. Segundo `pnpm verificar --sin-mutantes` rc 0, 1.796 pases y 4 omisiones en `B-verificar2.txt`.
- rc 0 · Primera mutación aislada de límite, `B-mut-limite-entrada.json`. En 75 s con la cola, 105 eliminados, un superviviente, 53 errores de compilación y dos agotados en las líneas 61 y 62, 99,06 % excluidos los agotados. Es una versión intermedia. El superviviente quitaba la comprobación de objeto. Añadí como control una función con campos de planificación y prototipo sustituido.
- rc 0 · Sonda intermedia `node --import tsx -` con prototipos alterados solo durante la prueba. Una lectura de un accesor de serialización heredado en un array y un valor de advisor heredado al clonar una raíz de prototipo nulo. Se restauraron los prototipos en `finally`.
- rc 1 esperado · `pnpm test tests/server/limite-entrada.test.ts -t 'serializador heredado|prototipo nulo'` falló en los dos casos de la sonda adicional, con 81 fuera del filtro en `B-rojo5.txt`.
- rc 1 · Tercera focal, 366 pases y un fallo en `B-focal3.txt`. La referencia del test de alias se había obtenido con `structuredClone`, que normalizaba el prototipo nulo. Corregí el prototipo de la referencia para comparar estrictamente las copias con el original.
- rc 0 · `TSX_DISABLE_CACHE=1 node --import tsx -` tras corregir. En la sonda adicional hubo cero lecturas y cero generaciones con el accesor de serialización heredado. El opcional ausente en la raíz de prototipo nulo siguió dando undefined.
- rc 0 · `TSX_DISABLE_CACHE=1 node --import tsx -` con las sondas de coordinación en `B-sondas-final.txt`. Los controles ordinarios y los productores dieron los resultados de abajo.
- rc 0 · `node --import tsx -` con 40 cruces de cuatro estimaciones y diez retornos de contador local, comprobaciones de claves, valor de -0, bytes, alias y mutación. Se observaron los 12 cortes esperados en `B-matriz.txt`.
- rc 0 · Cuarta focal, 367 pases en `B-focal4.txt`. El tercer `pnpm verificar --sin-mutantes` dio rc 1, complejidad 11 frente al máximo 10 en `comprobarDatos`. Se hizo explícita la creación del conjunto de visitados para cada árbol en la preparación.
- rc 0 · Segunda mutación intermedia del límite en `B-mut-limite-final.json`, 185 s, 118 eliminados, un superviviente, 55 errores de compilación y dos agotados, 99,16 % sin agotados. Es anterior al ajuste de complejidad. El superviviente de la línea 82 motivó probar también la raíz de prototipo nulo en pequeña. Cuarto `pnpm verificar --sin-mutantes`, rc 0, 1.798 pases y 4 omisiones en `B-verificar4.txt`.

### Comprobaciones finales de B

A registró 285 pases focales en cinco archivos y, por orden de límite, montaje y proveedor, 100 %, 96,23 % y 93,58 % de mutación. Son datos históricos del recibo de A. Las siguientes ejecuciones son nuevas.

- rc 0 · `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/server/limite-entrada.test.ts tests/server/deps.test.ts tests/llm/provider.test.ts tests/pipeline/verificador.test.ts tests/pipeline/implicacion.test.ts tests/pipeline/run.test.ts tests/salida/arquitectura.test.ts`. Es la orden focal común a las cinco pasadas. En `B-focal5.txt` pasaron 368 de 368 en 7 archivos, sin omisiones, 7,48 s de Vitest.
- rc 0 · `pnpm verificar --sin-mutantes`, 36 s con la cola. En `B-verificar5.txt` pasaron 81 archivos, 1.799 pruebas, 4 omitidas de 1.803 en 13,04 s de Vitest. El resumen no identifica cada omisión. En Darwin hay una exclusión expresa en `tests/expediente/adaptadores/trabajador-aislado.test.ts:60`. No atribuyo las otras tres. Tipos y lint correctos. Cobertura global de líneas 99,96 %. En las cinco fuentes, 100 % de sentencias, condiciones y métodos según `coverage/clover.xml`. jscpd halló dos duplicaciones fuera de las rutas tocadas, 0,13 % de líneas.
- rc 0 · `TSX_DISABLE_CACHE=1 node --import tsx -` y `cmp` de `B-sondas-final.txt` con `B-sondas-cierre.txt` tras el ajuste de complejidad. Resultados idénticos.
- rc 0 por fila · `node herramientas/verificar.mjs producto pnpm mutar --mutate <fuente>`. Una ejecución por fuente, sin cola adicional. Se guardó cada `reports/mutation/mutation.json` con `cp` antes de la siguiente ejecución. Cada JSON final contiene una sola fuente idéntica a la entrega. Para el porcentaje se dividen los eliminados por la suma de eliminados, supervivientes y sin cobertura. Los segundos incluyen espera en cola y comprobaciones del catálogo.

| Fuente | Informe en salidas | rc | s | Eliminados | Sobreviven | Sin cobertura | No compilan | Agotados | Omitidos | % sin agotados |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `src/server/limite-entrada.ts` | B-mut-limite-B.json | 0 | 168 | 119 | 0 | 0 | 55 | 2 | 0 | 100,00 |
| `src/server/deps.ts` | B-mut-deps.json | 0 | 58 | 51 | 2 | 0 | 29 | 0 | 0 | 96,23 |
| `src/llm/provider.ts` | B-mut-provider.json | 0 | 63 | 102 | 7 | 0 | 40 | 0 | 0 | 93,58 |
| `src/pipeline/verificador.ts` | B-mut-verificador.json | 0 | 40 | 16 | 2 | 0 | 24 | 0 | 0 | 88,89 |
| `src/pipeline/implicacion.ts` | B-mut-implicacion.json | 0 | 40 | 15 | 0 | 0 | 27 | 0 | 0 | 100,00 |

Los agotados se repitieron en las tres ejecuciones del límite con los mismos identificadores y sustituciones. El 109 anula la condición de visitados de la línea 61 y el 110 elimina la inserción de la 62. No los considero eliminados. Sobrevivieron dos cambios en montaje (28 y 56), siete literales en proveedor (45, 52, 61, 75, 89, 106 y 108) y dos variantes del verificador (26 y 49, opciones de Zod y rama negativa). Ninguna afecta a las dos líneas de proyección. Los desgloses están en `B-estados.txt`. Los dos JSON intermedios del límite difieren de la entrega y se conservan como historial.

### Aislamiento y cierre

- rc 0 · `node herramientas/pesado.mjs estado` para seguimiento de cola. Se usó `timeout` con 275 s para las focales y 264 s para producto y mutaciones. La primera verificación mostró una advertencia de zsh al ajustar la prioridad, sin impedir la ejecución. Las siguientes usaron `unsetopt bgnice`.
- rc 0 en las consultas · `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db` con `psql -XAtq` sobre el catálogo administrativo `postgres`, solo nombres de `pg_database` con prefijo `verif_`. La herramienta local valida Docker en 127.0.0.1:5433 y genera bases propias. No se usó la base de trabajo. Se retiraron del entorno de verificación GITHUB_ACTIONS y DATABASE_URL. No se imprimió la conexión.
- rc 0 · `node -` y `python3 -` para agrupar mutantes, cotejar fuentes, leer Clover y contrastar `.antes`, `.durante`, `.despues` y `B-bases-cierre.txt`. Las cinco verificaciones mostraron bases transitorias con identificadores 5674, 15336, 47277, 50123 y 56989 respectivamente. En las mutaciones se comprobó el PID del proceso de producto con cada `.pid`. Las intermedias usaron 19009 y 38880. Las finales, por orden de tabla, 53900, 67173, 87520, 90153 y 91540. Las doce bases aparecieron durante su ejecución y estaban ausentes al terminar y al cierre. Se dejaron intactas las bases ajenas.
- rc 0 · Edición local con `python3 -`, `sed -i` y `cat`. Comprobaciones con `git status --short`, `git diff --name-only`, `git diff HEAD --name-only`, `git diff --check`, `git diff HEAD --check` y `git diff --exit-code -- src/llm/provider.ts src/server/deps.ts tests/llm/provider.test.ts tests/server/deps.test.ts`. Diez rutas acumuladas, seis sobre A. HEAD e índice mantienen sus huellas iniciales. Sin commit ni cambios de rama.

Siguiente paso: coordinación debe auditar las diez rutas del acumulado y los cinco informes finales antes de integrar B y liberar F4-VERIFICADOR.
