# F4-FECHAS · #0089

Trabajo local sobre `codex/fechas-consulta`, base `eaf084705c1a00d75784afe0bb16de8f8683df21`. Sin commit ni cambios de rama.

## Skills usadas

- `superpowers:using-superpowers` para seleccionar las guías. El encargo ya fija diseño, alcance y pruebas. Las skills de encargo e integración del repositorio son del coordinador.
- `superpowers:systematic-debugging` para reproducir los dos tipos de error, seguir el dato desde el plan hasta la búsqueda y aislar las ambigüedades del cierre.
- `superpowers:test-driven-development` para ver las tres rutas en rojo antes de editar el producto y añadir contraejemplos antes de ajustar los marcos.
- `superpowers:verification-before-completion` para cotejar resultados, huellas, alcance y limpieza. La pauta de cierre del repositorio para Codex es dejar este recibo.

## Bloqueado

Ninguna comprobación de aceptación pendiente. La suite general omitió cuatro pruebas de adaptadores por plataforma o disponibilidad del entorno. Se detallan abajo junto con los agotados de Stryker.

## Cambiado

- `src/pipeline/plan.ts` conserva el detector y clasifica por mensaje y por tramo antes de deduplicar los valores de consulta.
- `tests/pipeline/plan.test.ts` cubre precisión, relojes, locuciones, turnos, ambigüedades, identificadores y pares de años con fast-check.
- `tests/pipeline/run.test.ts` contrasta plan único, conector vacío, propuestas incidentales y referencias, incluida la diferencia entre usuario y asistente.
- `tests/eval/bateria.test.ts` recorre las 105 filas sin exclusiones con tres relojes y una clasificación independiente por línea.
- `tmp_codex/RESULTADO.md` recoge la reproducción, las decisiones y las verificaciones.

## Encontrado

- `pjm search "fecha_por_precisar"` confirmó #0089 (evt_28289eeb1bf347d48bc5). El embudo histórico registra 24 abstenciones en doce réplicas. El precheck de `run.test.ts` señaló 20 cambios en 30 días. Se conservaron las pruebas de F4-PALANCASD.
- Antes del arreglo, `fechasExplicitas` devolvía cadenas sin tramos y el conjunto de T39 ya no permitía separar usos del mismo año. Se rechazaba el plan correcto con dos valores y se aceptaba el año de contexto solo. Ni el reloj ni la reformulación desambiguaban la fecha.
- Sin cambios en run, esquemas, prompts, fallback, juez, batería, sellos, canarios, prerregistro ni instrumentos. Sin BOE, modelos reales, API de pago ni ensayo de artículo. Las pruebas del filtro y de la búsqueda sintética no miden precisión, cobertura jurídica ni el efecto del orden de artículos. El conector vacío solo permite comprobar el paso a búsqueda y la abstención posterior.
- El texto de cada mensaje se normaliza una vez a NFC, minúsculas y espacios simples. Los índices de locución y fecha pertenecen al mismo texto. Los inicios de años candidatos se buscan por posición. Solo se descarta una ocurrencia que el detector ya separó como año y únicamente si hay un marco de consulta en ese mensaje. Los demás valores, también los del historial, conservan su precisión. No se fabrican días.
- Al principio se acepta mes con «en» o día con «a [fecha de]» seguido de coma e interrogación. Al final se comprueban día, introductor, una única interrogación y función de consulta. Si hay antecedente se exige que el contexto termine junto a la coma. Los límites de rango, alternativas y comparaciones se tratan como duda. Un contexto sin ancla local invalida el plan aunque otra intervención tenga fecha.
- Límite conservador del cierre en `plan.ts` (funciones `corteFinal` y `consultaUnica`). Se comprueban predicados de contenido, aplicación o estado. Se pierde sensibilidad con verbos no recogidos, antecedentes más complejos, subordinadas o complementos con «de» antes del año contextual. Por ejemplo, «¿Qué contemplaba el texto aprobado en 2007 a 2021-04-12?» puede pedir precisión. La regla léxica tampoco garantiza interpretación semántica de cualquier construcción libre. No se usa un analizador lingüístico ni se amplió el detector de T34.
- Aislamiento verificado en el código de `entornoPostgres`, entorno local sin GitHub Actions y servicio Docker `n8njuridico-db-1` PostgreSQL 17 en 5433. Los focos sin BD llevan URL vacía. La suite y Stryker pasan por el verificador con bases efímeras propias y N8N_LIVE=0. El verificador limpia las variables Git antes de lanzar el hijo, por eso las dos órdenes focales ponen GIT_DIR en el proceso de prueba. La verificación general no se usa como prueba de ello.

### Evidencia de ejecución

Los tiempos de pared de cada orden de prueba están redondeados a segundos e incluyen la cola. `tmp_codex/salidas/rc.txt` conserva el registro y `<nombre>.txt` la salida de cada ejecución. Se limitó cada orden larga con `timeout -k 6s 285s`.

| Control | Antes de editar el producto | Resultado con los bytes finales |
| --- | --- | --- |
| Sonda externa | rc 1, 1 s. Dos rechazos de 105 por reloj, cuatro rojos y cero otros | rc 0, <1 s. Evaluador y real 105/105, `{ rojos: 0, otros: 0 }` |
| Matriz de catorce | rc 1, <1 s. Ambos relojes fallaron en 0, 1, 2, 3 y 4 | rc 0, 1 s. `evaluador 14 []`, `real 14 []` |
| Integración de seis | rc 1, 1 s. Fallaron 0, 1, 3 y 5 | rc 0, <1 s. Cero fallos, un plan por fila. Filas 0, 1 y 5 con una búsqueda. Las demás sin búsqueda y con tried vacío |
| Vitest focal sin BD | rc 1, 3 s. 27 fallidas y 207 correctas. Plan 18 fallos, run 6 y batería 3 | rc 0, 2 s. 266/266 en 3 archivos, cero omitidas |
| Pipeline y evaluación | — | rc 0, 4 s. 665/665 en 21 archivos, cero omitidas |
| Verificación sin mutantes | — | rc 0, 14 s. 86 archivos, 2047 correctas, 4 omitidas de 2051. Tipos, lint, cobertura y duplicados pasaron |

En ambas preguntas de las líneas 97 y 100, con ambos relojes, las propuestas 2012-02-01 y 2017-03-02 dieron una búsqueda y `sin_evidencia`. En 2010-01-01 y 2016-01-01 hubo cero búsquedas y `fecha_por_precisar`. Con los relojes de Madrid (2026-12-14) y fijo (2065-01-02) se contaron 25 referencias, 80 de hoy y 0 resultados distintos en cada uno. Se mantuvieron los cinco canarios. Con el reloj de evaluación se exigió la fecha de referencia en las 105 filas.

La cobertura de ejecución de `plan.ts` en la suite fue 92/92 sentencias, 69/69 ramas, 15/15 funciones y 71/71 líneas. Los dos duplicados detectados por jscpd están en cache/indice y salida, fuera del parche. Una repetición detallada de los dos archivos de adaptadores confirmó 43 correctas y las cuatro omitidas. Una comprueba el rechazo fuera de Darwin, dos requieren sandbox-exec operativo y la del llavero temporal devolvió `security create-keychain` rc 50.

### Huellas SHA-256

```text
7f80f13d908984c78cf44561e20aafae5bfb106e15b3d3d22123e63f26df3d2f  eval/cases/v1.1.jsonl
fdc890490ad4dc1bbe07eb367cc6e9e84e9d743ce2ddf653b6b9e2482fa95c56  /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/sonda-fechas.sh
526a3bba33ea0c873284f0ae381a1eaffa1ddca8a07500b5ba0f5da7c829667d  src/pipeline/plan.ts
b92fdb5fdfa19b374e244a6996d7e9ec0071d4b75a9700d68a6cafdd4858b862  tests/pipeline/plan.test.ts
5fbf64dbd2e8b62ea3aed2f24013ce469ee86f54eb46f9b04cb0ed7b6053efdb  tests/pipeline/run.test.ts
20de2e608ef87c885791c4167e4ee533c1625328e07aa14979782014d24355cc  tests/eval/bateria.test.ts
```

Las huellas de la batería y de la sonda son las del encargo, comprobadas antes y después. Se ejecutó la sonda en su ubicación original sin editarla ni copiarla.

### Mutación

El primer intento completo de Stryker, anterior al endurecimiento de los marcos, queda en `salidas/mutation-1.json` y `salidas/analisis-1.txt`. Rc 0 en 249 s. Sobre 8045 bytes con SHA-256 `1d34901696d06fa4bcea919189e3bf416206755149623ff0d3328e2a14f31ba8` hubo 348 mutantes únicos, 258 eliminados, 14 supervivientes, 13 agotados y 63 errores de compilación. Sin agotados, 258/272 = 94,85 %. Ese resultado se excluye del cómputo final.

El segundo intento completo, rc 0 en 265 s, es el único computado. `salidas/mutation-2.json` tiene SHA-256 `f6847f6946849da378bc170b70ef4ad7593cca98e9dfcc1dbfb62c6519705ef6`. El analizador confirmó una sola ruta, `src/pipeline/plan.ts`, con sus 8341 bytes finales idénticos y 370 claves distintas (línea y columna iniciales y finales, mutador y sustitución). Se mutó el archivo entero de la línea 1 a la 182, incluidos tipos y módulo, sin tramos ni promedios.

- 280 eliminados, 12 supervivientes, 0 sin cobertura, 14 agotados, 64 errores de compilación y 0 errores de ejecución. Excluyendo los agotados, 280/292 = **95,89 %**. Si se penaliza cada agotado como superviviente, 280/306 = **91,50 %**. Ambos superan el 85 %. El 96,08 % impreso por Stryker cuenta los agotados como detectados.
- Supervivientes por id y línea. 19 y 20 en L41 alteran las anclas de las vallas JSON. 29 y 31 en L43 retiran guardas de parseo. 78–81 en L63–64 sustituyen valores por defecto de capturas alternativas. 168 en L110 reduce «de/del» a «del». 179 en L112 elimina la condición «de» antes del mes. 204 en L120 quita el caso de principio de texto. 251 en L136 quita el ancla al mirar el límite del año.
- Agotados por id. 8–11 en L29, 40, 41, 57, 59, 61 y 63 en L51, 113 en L82, 147 en L96, 149 en L98 y 278 en L160. No se presupone que una espera agotada elimine el mutante. Detalle de posiciones, mutadores y sustituciones en `salidas/analisis-2.txt`. Los identificadores son locales a cada informe.

### Limpieza

El catálogo de mantenimiento de Docker tenía cero bases `verif_*` al principio y al final. Se observaron, entre otras, las bases efímeras de verificación y pipeline con PID 35616 y 36471, y las de mutación con PID 4231 y 37524. Durante Stryker se observaron esquemas de pruebas t20 y t61 dentro de sus bases temporales. Las bases se eliminaron completas al salir del verificador, incluidos sus esquemas. No hubo que borrar recursos a mano. Otra base temporal concurrente (PID 28374) solo apareció en listados del catálogo. No se entró en ella ni en la base del proyecto.

## Órdenes ejecutadas

Desde la raíz asignada, con `export TMPDIR="$PWD/tmp_codex"`. Sin instalación, sin MCP y con las salidas grandes en `tmp_codex/salidas/`.

1. `pwd`, `mkdir -p tmp_codex/salidas`, `git status -sb`, `git rev-parse HEAD`, `node -v`, `which node pnpm pjm zsh`, `which docker-compose`, `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml ps db` dieron rc 0. Node v24.22.2. La localización conjunta de timeout y gtimeout avisó de que gtimeout no existe. Se usó /usr/bin/timeout. La inspección inicial de reports/mutation dio rc 1 porque aún no existía.
2. Lecturas con `rg`, `grep`, `sed -n`, `head`, `tail`, `wc` y `cat` de AGENTS, mapa, reglas D7/D22/D27/D30/D33, páginas de conocimiento, plan, embudo, recibos T34/T39, guía local Vitest, skills, código, tests, configuración y líneas de v1.1. Rc 0 salvo una primera expansión incorrecta de la ruta de los recibos en zsh (rc 1), repetida con las dos rutas completas (rc 0). `rg -i 'T39-FECHAS|fecha_por_precisar|año.*(aprobación|ejercicio)' docs/` rc 0.
3. En el principal, solo lectura. `pjm brief`, `pjm search "fecha_por_precisar"`, `pjm search "T39-FECHAS"`, `pjm precheck tests/pipeline/run.test.ts` dieron rc 0 cada una.
4. `/bin/zsh /Users/fonsi/Documents/n8nJuridico/tmp_codex/salidas/coord-relevo/fechas/sonda-fechas.sh` rc 1 → 0. `env -i PATH="$PATH" TSX_DISABLE_CACHE=1 GIT_DIR=/nonexistent node --import tsx --input-type=module` con los programas por entrada estándar del encargo, matriz de catorce rc 1 → 0 e integración de seis rc 1 → 0. Mismo comando para 15 contraejemplos adicionales, rc 1 (10 errores) → 0 → 0. Recuento de los relojes real y fijo rc 0. Prueba de cadenas con 100, 1000, 10000 y 50000 repeticiones de contexto y alternativas rc 0, última pareja 2.100.106 caracteres en 42 ms en esta ejecución.
5. Ediciones con `apply_patch`, `sed -i`, `cat` y `python3` rc 0. `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/pipeline/plan.test.ts tests/pipeline/run.test.ts tests/eval/bateria.test.ts`. Secuencia de rc y segundos en orden de trabajo, incluida la cola.

| Salida | rc | s | Observación |
| --- | --- | --- | --- |
| foco-rojo | 1 | 3 | Fallo original reproducido en los tres archivos |
| foco-intermedio | 1 | 2 | Cuatro fallos por confundir un complemento con un intervalo |
| foco-marcos-rojo | 1 | 2 | Nueve fallos tras añadir controles de citas y hechos |
| foco-2 | 1 | 1 | Falló la pregunta con marco inicial y final a la misma fecha |
| foco-3 | 0 | 2 | 243 correctas |
| foco-desafios-rojo | 1 | 98 | Diez falsos positivos en las pruebas adicionales |
| foco-4 | 0 | 1 | 260 correctas |
| foco-limites-rojo | 1 | 2 | «Desde» pegado a la apertura pasaba indebidamente |
| foco-5 | 0 | 2 | 266 correctas |

6. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/pipeline tests/eval` rc 0 en 4 s en cada pase, 642 y 665 pruebas respectivamente.
7. `GIT_DIR=/nonexistent pnpm verificar --sin-mutantes` rc 0 en 14 s por pase. Primero 2024 correctas y 4 omitidas, al final 2047 y 4.
8. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/expediente/adaptadores/llavero.test.ts tests/expediente/adaptadores/trabajador-aislado.test.ts --reporter=verbose` rc 0 en 2 s.
9. `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate src/pipeline/plan.ts`, resultados en Mutación. `cp reports/mutation/mutation.json tmp_codex/salidas/mutation-<intento>.json` y comprobación con `node --input-type=module` de ruta, bytes y claves únicas, rc 0 por informe completo. `awk 'END { print NR }' src/pipeline/plan.ts` rc 0.
10. `docker-compose -p n8njuridico --env-file .env.example -f docker-compose.yml exec -T db psql -XAtq -v ON_ERROR_STOP=1 -U chat -d postgres -c "select datname from pg_database where datname ~ '^verif_' order by 1"` rc 0 por consulta. Consultas de pg_namespace exclusivamente dentro de las dos bases propias de mutación, rc 0. El registro completo de cada consulta está en `salidas/bases-*.txt` y `salidas/esquemas-*.txt`.
11. `git diff --stat`, `git diff --check`, `git status --short`, `shasum -a 256` sobre las rutas de Huellas y escritura de este recibo dieron rc 0.

Siguiente paso: auditar e integrar #0089 antes de comparar brazos de F4-PALANCAS sobre una misma revisión.
