# F4-FECHASF · Alcance de la fecha en la pregunta completa

## Skills usadas

- `superpowers:systematic-debugging` para reproducir los falsos positivos y las omisiones en E, aislar el papel del sujeto y del complemento y rastrear qué llegó al redactor.
- `superpowers:test-driven-development` para fijar primero los pares de control en plan y run, verificar cada rojo, corregir y repetir los controles heredados.
- `superpowers:verification-before-completion` para verificar el árbol final, los contrastes, la selección de vigencia y la identidad de la fuente instrumentada.

## Bloqueado

Ningún control de aceptación pendiente. La orden única de Stryker agotó el límite de tiempo. Se obtuvo la puntuación de toda la fuente mediante cinco tramos disjuntos, incluido el tramo 1–90 que aislado quedó en 80,90 %. V omitió cuatro pruebas de plataforma. Se detallan abajo junto con el límite de interpretación de los trámites genéricos.

## Cambiado

- `src/pipeline/plan.ts` separa la identificación de la disposición, el objeto del predicado normativo, el predicado de la rúbrica y los posibles complementos del día. Reconoce el anclaje a la versión vigente y recupera especificadores nominales de tipo o plazo.
- `tests/pipeline/plan.test.ts` añade pares de lectura normativa y de hecho, cambios de orden, disposición, signo, puntuación, cierre, nombre y adverbio. Conserva los oráculos anteriores.
- `tests/pipeline/run.test.ts` añade 65 preguntas sintéticas a la matriz ordinaria de tres versiones. Son 2.600 recorridos nuevos y 3.320 contando los heredados en esa matriz.
- `tests/eval/bateria.test.ts` permanece exactamente como se recibió en el índice de E. Sin lectura manual de casos ni cambios de F.
- `tmp_codex/RESULTADO.md` deja la evidencia y las decisiones de este encargo. Los registros de ejecución están en `tmp_codex/salidas/`.

## Encontrado

### Diagnóstico y decisiones

El índice inicial y final conserva el SHA-256 `b49c7a7cc3f19a9d03577f4248abf8c79a0342f8bff298f331a327bd1714e53f`. HEAD es `923d5b8`, descendiente de `c807b5d`. La fuente recibida tenía SHA-256 `bf6d50290e887773c524549d151d90ee7b94bdbb7f3fa46389b111e23442fe77`. El relevo E coincide con `7f4690f931506dd6109078b9ebb8d58967cad782cca9afd73162d21066642053`. No hubo cambios de rama, índice ni commits.

Antes de editar, el día de «Para un ejercicio cerrado en 2015, ¿qué requisitos exige el artículo de inscripción de licencias a 2028-07-14?» y el de «renovación de autorizaciones» se conservaban. Al intercalar «en su versión vigente» o «realizadas» los dos devolvían null. La primera variante perdía un día inequívoco. Los dos positivos desnudos siguen en verde, junto a sus controles «en su versión vigente a …» y «efectuada a …», con resultados día y precisión, respectivamente.

- **#0127**. En E dos pertenencias independientes bastaban para dar por normativa una rúbrica. De ahí las 32 búsquedas indebidas de 128. Ahora se analiza primero lo que pide el verbo normativo. En una enumeración de requisitos o documentos se distingue el trámite genérico de una constatación que admite fechar el estado, un cálculo y una prestación que admite vencimiento. Si queda una lectura de hecho o la estructura está incompleta, se pide precisión. «Según la versión vigente a …» y «en su versión vigente a …» ligan el día a la versión. La misma pregunta con «efectuada», objeto fechado o extremo de intervalo conserva la abstención. No hay reglas por año, reloj, identificador o título completo.
- **#0128**. Cinco de seis variantes iniciales con pagos aceptaban el día en E. El artículo sin número con signo inicial era la excepción. Ahora, con artículo, artículo 7 o ley, sin o con «¿», los pagos sin anclaje se detienen antes del conector. Se comprueba también la coma antes de «a». Con versión vigente explícita se acredita el día.
- **#0129**. Solo apelación pasaba en E de los cuatro ejemplos. El núcleo tipo o plazo determina el número y la función del grupo «de + nombre». Se conservan nombres simples conocidos y se reconocen formaciones nominales acotadas con raíz comprobable. Pasan también desistimiento, caducidad, preaviso, emplazamiento, oposición, audiencia, exigibilidad, reposición y prescripciones. Permanecen en precisión opacos y adverbios ensayados. La morfología no constituye un diccionario exhaustivo. Un término inventado con raíz plausible podría imitar una formación válida y un nombre no reconocido puede requerir aclaración.
- **Límite para coordinación**. Se mantiene la lectura de clase de trámite de los positivos heredados sin modificador, incluidos los dos anteriores y «liquidación de impuestos» de #0104. En este último, impuestos identifica la materia fiscal. «Liquidación de impuestos de marzo» y «liquidación de descuentos» conservan la lectura competidora. Si se pretendiera fechar una operación individual con exactamente las palabras del positivo desnudo, el texto no aporta otra marca para distinguir esa intención. No se cambió ningún oráculo. Las variantes con anclaje al hecho y a la versión sí se distinguen en la misma estructura.
- Siguen el detector temporal y la normalización por mensaje, los límites del historial, los controles #0102 y #0107, NFC y la frontera Unicode 48/49 de E, los cortes temporales y T39 fuera del marco de la pregunta analizada. El análisis recorre los tramos y las palabras sin probar cada prefijo. Se conservó el control de 50.000 letras.
- En `runQuestion` se cruzan cinco historiales (incluido un día repetido, un año en conflicto y una fecha del asistente), propuestas de día y año, dos relojes y conector vacío o con tres versiones. El contrato de `search` no recibe la fecha como argumento. Se comprueba una sola llamada y la selección posterior por el día acreditado en evidencia. Entre 2010-01-01, 2028-07-14 y 2028-07-15 solo el texto de `serie-1` llega al redactor para el día intermedio. Con ambigüedad se exige `fecha_por_precisar`, `tried: []`, cero búsquedas y ningún pasaje ni llamada después del planificador.

### Verificación

Los contrastes de 112, 512 y 128 recorridos pasan con cero búsquedas indebidas, fechas erróneas u omisiones. También pasan las 28 variantes independientes, el control neutral de 1.440 casos y la comprobación adicional de 144 combinaciones. F y P finales no tienen omisiones. V pasó con cuatro omisiones de plataforma ajenas al pipeline. La repetición aislada identifica una prueba para sistemas distintos de Darwin, dos con la guarda de disponibilidad de sandbox-exec y un llavero temporal donde security create-keychain no está disponible (rc 50). Cobertura de plan.ts en V según coverage-final.json, 227/227 sentencias, 23/23 funciones y 190/190 ramas.

**Mutación completa de plan.ts, 94,24 % (507/538)**. Stryker local, umbral 85, sin incremental ni exclusión de estáticos. Cada informe conserva solo `src/pipeline/plan.ts` y reproduce exactamente los mismos bytes que la fuente final. La columna ML cuenta los mutantes que abarcan varias líneas.

| Líneas | Claves | ML | Killed | Timeout | Survived | NoCoverage | CompileError | Puntuación |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1–90 | 119 | 12 | 72 | 0 | 17 | 0 | 30 | 80,90 % |
| 91–143 | 78 | 6 | 28 | 25 | 0 | 0 | 25 | 100,00 % |
| 144–224 | 144 | 6 | 74 | 24 | 1 | 0 | 45 | 98,99 % |
| 225–316 | 200 | 9 | 153 | 5 | 8 | 1 | 33 | 94,61 % |
| 317–380 | 149 | 9 | 126 | 0 | 4 | 0 | 19 | 96,92 % |
| **Fuente** | **690** | **42** | **453** | **54** | **30** | **1** | **152** | **94,24 %** |

Se cuenta la totalidad del primer informe, incluidos sus 17 supervivientes. No se promedian porcentajes. Stryker computa Killed y Timeout como detectados y excluye CompileError del denominador. El mutante NoCoverage corresponde al valor predeterminado de versión en la línea 249. Los informes están en `tmp_codex/salidas/F-<inicio>-<fin>.json`. Los intentos sin informe no aportan ningún mutante. Huellas SHA-256 de los informes usados en orden de líneas.

```text
67192b847cae55e5cb951b249edab7525def519e5a5cae001ab29a133a670d75  F-1-90.json
323f50244429bbacbdeed16bd57503911f8eea18e8acd6fca14a2bcf76bcef19  F-91-143.json
d1c42eb29dec6814ec1f755a5d2eb987a1f64e6a87db74b18a0d7328a18ca0e3  F-144-224.json
1ac6befb1b3ebd101e4943954cd6ee37fa5b02108625b6707cdcd5f48de76e63  F-225-316.json
b587cd25406356b0d91c6a41900557a9d9d46a860727f56b4eab79a23d220b60  F-317-380.json
```

## Órdenes ejecutadas

Las ejecuciones se hicieron por tandas con `TMPDIR="$PWD/tmp_codex"`, sin red externa, API real, instalación ni ficheros de entorno. Se usó context-mode para extraer conclusiones de archivos y salidas extensas. La CLI ejecutó las órdenes con cola y redirección de los registros. Las duraciones de las tandas incluyen la espera.

### Lecturas y controles previos

- `git status --short`, `git rev-parse --short HEAD`, `git merge-base --is-ancestor c807b5d HEAD`, `git diff --cached | shasum -a 256`, `shasum -a 256` sobre plan y el relevo E, rc 0.
- Lecturas filtradas con `rg`, `sed`, `head`, `tail`, `git show :src/pipeline/plan.ts` y `python3 -` de AGENTS, mapa de documentación, guía Vitest de Next local, plan de fuentes 159–163, tres skills, ENCARGO, RESULTADO y REVISION de E, contraste del registro de las 17:29:59, revisión independiente, pipeline, pruebas de pipeline, configuración y envoltorios, rc 0. No se citaban páginas concretas de conocimiento. La primera ruta de mesa no existía, localizada con `find` en `tmp_codex/mesa/registro.md` del principal. Consulta auxiliar con sustitución de proceso en sh, rc 2, repetida con tubería, rc 0.
- Desde `/Users/fonsi/Documents/n8nJuridico`, `pjm brief`, `pjm search "F4-FECHASE"`, `pjm precheck src/pipeline/plan.ts`, rc 0, solo lectura.
- `/bin/zsh -e "$d/contraste-d-independiente.sh"` rc 0 (112/112), `/bin/zsh -e "$d/contraste-relevo-d.sh"` rc 0 (512/512), `/bin/zsh -e "$d/contraste-relevo-e.sh"` rc 1 (32 indebidas y cero omisiones de 128). Unos 1,3 s en conjunto. `d` es `tmp_codex/salidas/coord-relevo/fechas` del principal.
- `GIT_DIR=/nonexistent TSX_DISABLE_CACHE=1 node --import tsx --input-type=module` con las variantes iniciales, rc 0. Sonda con cuatro aserciones rojas sobre E, rc 1. Sondas de precisión, opacos, coma y controles de contratación, rc 0 de ejecución, los hallazgos se incorporaron a las pruebas. Las ediciones locales y la preparación de registros terminaron con rc 0.

### Pruebas automáticas

```sh
export TMPDIR="$PWD/tmp_codex" GITHUB_ACTIONS=false N8N_LIVE=0 GIT_DIR=/nonexistent
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
# F
timeout -k 8 280 env DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts
# P
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval
# V
timeout -k 8 280 pnpm verificar --sin-mutantes
# M
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts
```

Guarda de ausencia de .env.local, rc 0 en todas las tandas. En P y M se reinyecta GIT_DIR al hijo. V prepara el entorno de sus hijos mediante el envoltorio.

| Registro | Orden y resultado | rc | s |
|---|---|---:|---:|
| rojo | F sobre E, 67 fallos esperados y 576 aciertos. Búsqueda ambigua, anclaje de versión rechazado y plazos perdidos | 1 | 59 |
| foco1 | F, 641 pasan y 2 fallan. Control de prefijo de T39 y opaco xyzwimiento | 1 | 9 |
| rojo2 | F, 642 pasan y 6 fallan con controles adicionales de hecho y versión | 1 | 3 |
| foco2 | F, 648/648 | 0 | 60 |
| verif1 | V, 2 fallos de los nuevos controles de disposición y raíz opaca, 2.428 pasan y 4 omisiones | 1 | 80 |
| foco3 | F, 649/649 | 0 | 35 |
| pipeline1 | P, 1.048/1.048 | 0 | 62 |
| verif2 | V, 2.430 pasan y 4 omisiones | 0 | 26 |
| rojo3 | F, 5 fallos por coma tras disposición o adverbio en rúbrica y 646 pasan | 1 | 21 |
| foco4 | F, 651/651 | 0 | 178 |
| pipeline2 | P, 1.050/1.050 | 0 | 73 |
| verif3 | V, lint por complejidad 12 de 10 en alcanceRubrica. Se separó el análisis de corte propio | 1 | 66 |
| mutacion | M previa a esa separación, descartada sin informe, último avance 155/687 | 124 | 280 |
| finalF | F, 651/651 en 3 ficheros | 0 | 61 |
| finalP | P, 1.050/1.050 en 21 ficheros | 0 | 80 |
| finalV | V, 2.432 pasan y 4 omisiones en 86 ficheros | 0 | 73 |
| omisiones | O, 43 pasan y 4 omisiones | 0 | 2 |
| finalM | M sobre la fuente final, sin informe, último avance 179/690 | 124 | 280 |
| tramo1-90 | M con sufijo `:1-90`, informe válido, por debajo del umbral en ese tramo aislado | 1 | 114 |
| tramo144-224 | M con `:144-224` | 0 | 191 |
| tramo225-316 | M con `:225-316` | 0 | 91 |
| tramo317-380 | M con `:317-380` | 0 | 187 |
| tramo1-143 | M con `:1-143`, intento conjunto descartado sin informe, último avance 75/197 | 124 | 280 |
| tramo91-143 | M con `:91-143` | 0 | 200 |

O identifica las cuatro omisiones de V.

```sh
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose
```

### Contrastes sintéticos

Se usaron los dieciséis guiones con `/bin/zsh -e "$d/<nombre>.sh"` tras verificar las huellas, sin modificar los originales. Los bloques 1 y 2 proceden de ENCARGO de D, líneas 76–129 y 137–155. El neutral ejecuta las líneas 95–111 de RESULTADO de E con `node --import tsx --input-type=module`. D32 reproduce las líneas 93–99 de la revisión independiente de E. Cada subproceso tuvo límite de 60 s. En la primera iteración hubo cuatro omisiones de audiencia en D independiente (rc 1). La primera extracción de D32 hasta la línea 98 terminó con rc 0 sin ejecutar el bloque y se descartó. La repetición completa y las restantes comprobaciones posteriores dieron rc 0.

| Guion o bloque | rc | s | Resultado final |
|---|---:|---:|---|
| contraste-d-independiente | 0 | 1,212 | 112/112 |
| contraste-relevo-d | 0 | 0,859 | 512/512 |
| contraste-relevo-e | 0 | 0,727 | 128/128 |
| contraste-b | 0 | 1,666 | 80/80 |
| contraste-c | 0 | 0,914 | 856/856 |
| contraste-funcion | 0 | 0,862 | 84/84 |
| contraste-relevo-c | 0 | 1,051 | 80/80 |
| cortes | 0 | 0,768 | 64/64 |
| inicial | 0 | 1,104 | 80/80 |
| matriz-b | 0 | 0,851 | Lista de fallos vacía |
| matriz-c | 0 | 1,213 | 100/100 |
| periodos | 0 | 1,084 | 216/216 |
| rangos | 0 | 0,709 | 32/32 |
| sintagmas | 0 | 0,880 | 20/20 |
| sonda-pipeline | 0 | 0,826 | 6/6 |
| sonda-reglas | 0 | 0,777 | 14/14 con cada reloj |
| bloque1 | 0 | 0,626 | 48/48 |
| bloque2 | 0 | 0,731 | 4 grupos de 16, 0 errores |
| neutral-sintetico | 0 | 0,294 | 1.440/1.440 |
| d32 | 0 | 0,761 | 28/28 |
| Pares adicionales de fecha, TSX por entrada estándar | 0 | <1 | 144/144 |

El último control (`node --import tsx --input-type=module`) cruzó seis rúbricas, tres anclajes, dos cierres, dos historiales y dos propuestas. El registro `pares-final.txt` recoge el resultado de cada par. Las salidas individuales y `contrastes-final.txt` conservan la evidencia.

### Instrumentación, entorno y estado final

- `node --input-type=module` con `Instrumenter` local 10.1.1, rc 0. Se instrumentó la fuente completa, sin exclusiones ni ignorers. Inventarios intermedios de 686 y 687 mutantes descartados tras cambios de código. Inventario final de 690 en `instrumentacion.json`. `python3 -` sobre el inventario y los informes, rc 0. Se cotejó el multiconjunto de mutador, línea y columna de inicio y fin y reemplazo. Se suma uno a las coordenadas del inventario de base cero. Ningún mutante cruza los cortes de 90, 143, 224 y 316. Coinciden **690/690 claves y 42/42 multilínea**, cero faltantes o sobrantes. Comprobación de fuente literal, umbral, incremental y sumas con `python3 -` y `shasum -a 256`, rc 0. La consulta de cobertura con Python dio rc 0.
- `node herramientas/pesado.mjs estado`, `docker ps` y `docker exec n8njuridico-db-1 psql -U chat -d postgres -XAtc` para comprobar temporales, rc 0. `ps -p` fue denegado por el sandbox. La primera consulta auxiliar de la base de finalM falló al interpolar una variable en el orquestador. Se repitió con la variable de shell y rc 0. No afectó al proceso de mutación. Los comandos de producto pasaron por la guarda del Postgres Docker de 127.0.0.1:5433 y sus propias bases verif_*. No se actuó sobre la base del proyecto.
- Los tres cortes por tiempo dejaron bases propias e inactivas con prefijos verif_57356, verif_78487 y verif_33293. Tras cotejar el nombre completo y su instante de creación, `docker exec -i n8njuridico-db-1 psql -U chat -d postgres -XAtq -v ON_ERROR_STOP=1` con el nombre exacto y cero conexiones retiró cada una, rc 0. Recuento final de las temporales observadas, cero. `stat -f`, `mv` a tmp_codex y limpieza de las tres copias de trabajo interrumpidas de Stryker con `python3 -`, rc 0. `cp` y `mv` de los informes en salidas, rc 0. El control de informe nuevo tras agotar el tiempo en 1–143 devolvió rc 1, por lo que no se reutilizó el JSON de otro tramo.
- `git diff --check`, `git diff --cached --check`, `git diff --check HEAD`, `git diff --stat HEAD`, `git status --short`, `git diff --binary HEAD | shasum -a 256`, mismo cotejo sobre las cuatro rutas respecto de c807b5d y `shasum -a 256` de esas rutas, rc 0. El diff acumulado binario frente a ambas bases en esas rutas da `9a0f11cbf9d270f2a181ae6863ba0d02a264ec6a5d72f4da43f381d9945c491b`.

```text
9b399829ad2b417f71ae4f89b4175f13edb5641bc5d2a5523be4595f13e5f47a  src/pipeline/plan.ts
b4d93c5c061d9b42575f361daa0e159c57079960380967004226e73b4db54dc5  tests/pipeline/plan.test.ts
acb0aa6faf509c7bf2812e2cd90d86476ad5b9d16d6f5bd97c24f7eea05c0244  tests/pipeline/run.test.ts
c2a6c8b1960afb052c1aa149f8a00413a377871ab1bb85b228c6fd140255f5c7  tests/eval/bateria.test.ts
```

Siguiente paso: auditar el diff acumulado y confirmar en coordinación la lectura genérica de los trámites heredados antes de integrar.
