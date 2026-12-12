Enmienda 2: CONFORME
La frase tachada retira la dirección de sesgo infundada y la guarda rechaza el contraejemplo (2 ≤ 0 + 3). Las pruebas simuladas confirman el veto a 403/429 del BOE y que el 429 del modelo cuenta como abstención técnica si agota sus reintentos. Evidencia en `tmp_codex/salidas/a03-enmienda2-evidencia.md`.
Enmienda 1: CONFORME
El denominador sigue siendo 80 si falta un caso, el alcance no aumenta y la repetición o inclusión de un caso ajeno aborta con rc=1. La huella publicada coincide.

## Prioridad · regla de adopción de T44

**P1 original, verificado el arreglo en `a43f5f2`.** En `docs/evidencia/2026-12-12-alcance.py:11-21,30`, la batería fija la cohorte y el informe solo aporta el numerador. La prueba anterior sobre `cdd8a4a` dio 80 presentes → 1,2 %, 79 presentes → 1,3 % y un duplicado → 2,5 % (recibo local `t44-fixtures.txt`). En HEAD ejecuté `python3 -I docs/evidencia/2026-12-12-alcance.py tmp_codex/salidas/t44-sintetico-<variante>.json` por variante. Base y omitido dieron 1/80 (1,2 %, rc=0), con 80 y 79 presentes respectivamente. Duplicado y ajeno dieron «casos repetidos o ajenos a la batería» (rc=1). La huella SHA-256 es `99d427dd3f0fc64b173c74d4d7dca257c826c62e4b73babeae3167cc68d71c86`, igual a `eval/PRERREGISTRO.md:139`.

**P2 original, reconocido como límite.** `eval/PRERREGISTRO.md:144-149` describe bien qué cuenta en cada rama y que la medida subestima o iguala la recuperación por brazo. Con los mismos fixtures, una abstención con la esperada da 1/80, mientras que una respuesta con evidencia de otra norma da 0/80 y un hueco (ambos rc=0). La dirección del sesgo *comparativo* merece la precisión que se documenta debajo. El dictamen de la primera línea se refiere al arreglo del P1.

**P2 nuevo — La cota por brazo no determina la dirección del sesgo entre brazos.** `eval/PRERREGISTRO.md:144-149`, `docs/evidencia/2026-12-12-alcance.py:23-31`. Si (R) es el número de casos con la norma esperada recuperada y (H) el número de esos casos que respondieron con otra evidencia, el numerador observado es (R-H). El cambio medido entre brazos resta (H_{T44}-H_{base}), cuyo signo no se conoce. `python3 -I tmp_codex/salidas/a03-t44-sesgo.py` (rc=0) produce una base de 3 casos recuperados y 3 respuestas, con alcance 0,0 %, y un T44 sintético de 2 recuperados y 4 respuestas, con alcance 2,5 %. El alcance compuesto puede favorecer la adopción aunque baje la recuperación. El caso sintético demuestra la dirección posible de la métrica principal, sin evaluar las guardas adicionales. La regla puede decidir sobre el alcance compuesto si se explicita esa interpretación. La enmienda sí identifica correctamente el límite por respuesta.

**P2 nuevo — La regla de «ningún 403 o 429» solo se verifica automáticamente para el BOE.** `eval/PRERREGISTRO.md:115`, `eval/run.ts:46-54,522-535`, `src/llm/anthropic.ts:84-95,161-179`. El vigilante del BOE retiene el estado y corta el lote. El proveedor del modelo permite un 429 recuperado y entrega texto normal sin conservar el HTTP previo en el resultado. `TMPDIR="$PWD/tmp_codex" NODE_NO_WARNINGS=1 node tmp_codex/salidas/a03-t44-http.mjs` (rc=0, SDK y red simulados) dio `{"httpModelo":[429,200],"resultadoProveedor":"ok","corteBoe":null}`. Si la intención era prohibir solo 403/429 del BOE, el prerregistro necesita indicar ese alcance. Si incluía al modelo, los informes normales no bastan para acreditar la regla.

**Comprobación de la evidencia previa.** Solo se abrió del directorio de resultados el objeto histórico del piloto del 11 de diciembre en `d00fa0d`, incluido expresamente en el encargo y separado de la línea base. El script de alcance v2 sobre esa copia dio `55.0% (44)`, con 10 candidatas, 34 evidencias y 2 respuestas sin la norma esperada. No se consultaron informes nuevos ni salida de la línea base.

**P3 — El informe nocturno mantiene una separación de caché que ya no se deduce del límite.** `docs/evidencia/2026-12-12-informe-nocturno.md:27-29,44-45` conserva la afirmación de que T44 no puede usar la caché del piloto por llevar el límite en la clave y después registra que ambos brazos usan 3. `src/pipeline/run.ts:43,84` fija 3 en la base y `src/cache/cached-connector.ts:18-19,58-64` solo distingue título, texto y límite. La prueba de `queryHash` en `a03-tramo-local.mjs` (orden abajo, rc=0) da igualdad para la misma consulta con 3 y diferencia con 5. Con el límite actualizado, las consultas idénticas sí pueden compartir la clave. Esta prueba no determina qué consultas ni entradas reales se reutilizaron.

**Guarda de P0.** La prueba del juez descrita más abajo también afecta a la interpretación de esta guarda. El juez fijado puede aprobar una aplicación de una norma extranjera si la cláusula incluye el descarte de otra norma.

## Dictamen del rango

El arreglo del primer P1 satisface los casos sometidos a prueba. Para D33, los hallazgos vigentes que figuran debajo requieren corrección del autor y verificación antes de avanzar la marca. Las cifras de pruebas históricas de los recibos quedan atribuidas a quien las ejecutó.

### Hallazgos del tramo final

**P2 — T41 mide aun cuando la lista recibida difiere del sello de bytes.** `eval/medir-contradicciones.ts:47-55,174-185` y `eval/contradicciones.ts:193-209` comprueban IDs y validez, pero no comparan los SHA-256 de los archivos con `eval/PRERREGISTRO.md:80-85`. El estado limpio de Git acredita la revisión y no acredita que el archivo coincida con su contenido prerregistrado. La prueba local con la lista final reordenada conserva los 66 IDs y cambia el hash. El arnés entró en la réplica con estado `valida` e hizo 104 llamadas al proveedor simulado. Orden `TMPDIR="$PWD/tmp_codex" NODE_NO_WARNINGS=1 node --experimental-transform-types --import ./tmp_codex/salidas/a03-resolver.mjs tmp_codex/salidas/a03-tramo-local.mjs`, rc=0. Los tres archivos reales de HEAD sí coinciden con las huellas publicadas. Una lista reordenada demuestra el control ausente sin alterar los archivos ni introducir una variante nueva en la batería.

**P2 — T33 no coteja las cifras en unidades singulares.** `src/core/audit.ts:24-29,60-62` solo reconoce `días|meses|años|euros` entre las unidades escritas como sustantivos. Con una cita que fija «2 días», el auditor conserva «2 días», retira «3 días» con `cifra_sin_respaldo` y conserva «1 día» con la misma cita. Orden local anterior, rc=0. El caso muestra una conclusión legal con plazo numérico incorrecto que pasa el auditor determinista aunque use el texto exacto de la cita.

## Hallazgos por tramo

### Fundación y núcleo

#### Hallazgos del tramo 1–65

- **P2 vigente · `04a2526` · la cola admite trabajos que pueden consumir la reserva de recursos.** `herramientas/lib/pesado.mjs:26` acepta el 15 % justo. En la línea 31 el límite de CPU usa núcleos totales con independencia de la fracción ya ocupada, y el suelo de un proceso se aplica aun con memoria libre igual a la reserva. `herramientas/pesado.mjs:82` calcula el cupo con esos valores, y la línea 320 solo lo ofrece al hijo como `N8N_PESADO_PROCESOS`. El contrato de H01 pide dejar libre el 15 % de CPU y RAM (`docs/encargos/RECIBOS/20261211_H01-PESADO/ENCARGO.md:9`). Con las funciones originales, el caso admitido al 15 % propone 15 trabajos para 18 núcleos si sobra memoria, y un trabajo si sobra cero por encima de la reserva. Provoca sobreasignación potencial incluso si el hijo respeta el cupo. En `04a2526` y `cdd8a4a`, el resultado de la prueba es `{"admitido":true,"cupoCPU":15,"cupoMemoria":1}`. La prueba se limita a las funciones de cálculo y usa mediciones simuladas.
- **P3 · `998c2bd` · contenido contradictorio con la misma fuente y fechas se resuelve por orden alfabético.** `src/core/vigencia.ts:17`–22 selecciona por texto cuando coinciden fechas e identificador. En la fixture sintética, una redacción ordinaria y otra «Artículo 1. (Derogado)» con los mismos metadatos devuelven `vigente` en ambos órdenes, tanto en `998c2bd` como en `cdd8a4a`. La selección es reproducible y carece de base cronológica. El examen de 58 XML y 236 bloques fijados a `cdd8a4a` dio cero empates con la misma fuente y textos diferentes. La ocurrencia fuera del conjunto comprobado queda como sospecha.
- **P1 histórico corregido · `c394839` · el auditor acepta una cita de una versión superada si ambas comparten fecha de vigencia.** `src/core/audit.ts:18`–20 valida solo `fechaVigencia` y T04 exige rechazar versiones superadas. La fixture usa dos redacciones con esa fecha y publicaciones distintas, y presenta la cita de la más antigua. `c394839` devuelve `{"versionSuperada":"ok","abstencion":false}`. `52efe93` y `cdd8a4a` devuelven `{"versionSuperada":"no_vigente","abstencion":true}` por comparación de identidad en `src/core/citas.ts:81`–88.
- **P1 histórico corregido · `cda3e47` · una lectura que acaba tarde deja vigentes una ficha y un bloque superados.** `src/cache/cached-connector.ts:25`–37 guarda la ficha y el bloque por separado. `src/cache/repo.ts:148` admite que una ficha con marca antigua reemplace la marca nueva en memoria, y en la ruta PostgreSQL el `ON CONFLICT` era incondicional (`src/cache/repo.ts:101`–102). La prueba deja suspendida la lectura v1, completa la v3, termina v1 y lee de nuevo a través del conector real con repositorio en memoria. `cda3e47` devuelve `["20260101T000000Z","versión 1",2]` y `23e4907` y `cdd8a4a` devuelven `["20260103T000000Z","versión 3",2]`. La comprobación de PostgreSQL fue estática.

#### Órdenes y evidencia

- `git --no-pager show --no-ext-diff --no-textconv --format=medium --stat --patch "$hash" -- . ':(exclude)eval/resultados' ':(exclude)tmp_codex/salidas'` para los 65 hashes. Estado por hash en `tmp_codex/salidas/a03-fundacion-rc.txt`. Diffs y motivaciones en `tmp_codex/salidas/a03-fundacion-diffs.txt`.
- `git show -s --format='%h %(trailers:key=Autor-claude,valueonly,separator=%x2c)' "$hash"` para los 65 hashes. Salida `a03-fundacion-rutas-trailer.txt`, 65 filas sin restricción de rutas por trailer.
- `TMPDIR=$PWD/tmp_codex node --disable-warning=ExperimentalWarning tmp_codex/salidas/a03-fundacion-prueba.mjs`, rc 0. Salida `a03-fundacion-prueba.txt`. El arnés carga código TypeScript de los commits con `git show` y Node 24, reescribe las rutas de importación internas y usa validadores identidad en la prueba de caché en memoria para aislar la concurrencia. El primer escenario exploratorio secuencial de caché dio rc 1 al no reproducir la hipótesis. Ambas versiones invalidan correctamente el bloque cuando las operaciones son secuenciales. El escenario concurrente reproduce y verifica la corrección.
- `TMPDIR=$PWD/tmp_codex python3 tmp_codex/salidas/a03-fundacion-empates.py`, rc 0. Salida `a03-fundacion-empates.txt` con `XML=58 bloques=236 empates_misma_fuente_con_texto_distinto=0`.

### Integración del chat y primer juez

#### Vigente en a43f5f28

- **P2 · T10 `1fb955c`, `src/server/chat.ts:85-90` en HEAD.** Dos peticiones legítimas se pueden solapar sobre el mismo identificador desde pestañas distintas. Ambas obtienen evento final, pero se guardan dos preguntas seguidas y dos respuestas en orden de finalización. Al volver a consultar el historial se pierde el emparejamiento cronológico que recibe el pipeline. El orden observado con un doble que retrasa solo la primera respuesta fue `pregunta 1, pregunta 2, respuesta 2, respuesta 1`. Reproducción local mediante el manejador y el almacén en memoria por sus interfaces normales. Orden `TMPDIR="$PWD/tmp_codex" node --import /Users/fonsi/Documents/n8nJuridico/node_modules/tsx/dist/loader.mjs --import ./tmp_codex/salidas/a03-pipeline-resolver.mjs tmp_codex/salidas/a03-pipeline-chat.ts` → rc 1 por la comprobación del orden, ambos finales `true`. Salida en `tmp_codex/salidas/a03-pipeline-chat.log`. Postgres usa la misma secuencia de operaciones desde el manejador y recupera las filas por fecha/id, pero la reproducción se hizo con el almacén en memoria.

#### Históricos

- **P2 · T07 `055ec90`, `5ec3991`, `2bbf564:src/llm/anthropic.ts:99-106`.** La orden comprueba 4,99 € antes de llamar y factura después. Un cliente inyectado devuelve uso y eleva el total a `5.090001` sobre el tope de 5 €. T20 `d4c2927` introduce reserva previa. El gasto de la reproducción es sintético.
- **P2 · T09 `19d4d47:src/pipeline/run.ts:44-51,81-95`.** Un plan simulado propone 2024-01-01 para una pregunta que pide 2005-01-01; el orquestador devuelve la versión posterior con evidencia fechada en 2024. T34 `fda4439` y T39 `07d4bec` cambian el contrato de autoridad de la fecha de la pregunta.
- **P2 · Juez inicial `3898251:eval/judge.ts:178-198`.** El resumen omite casos sin veredicto y la aprobación usa citas correctas entre las emitidas. De 150 casos sintéticos, 100 veredictos y una sola respuesta aprobada y citada, devuelve `v1Aprobada:true` y código 0. T24 `4b4c6cf` añade cobertura, réplicas y denominadores. Solo se usó el código versionado del juez con datos sintéticos.
- **P2 · CLI inicial `59d72a7:eval/cli.ts:15-20`.** El mismo `today:hoyEnMadrid` alimenta todas las consultas aunque cada caso tiene fecha de referencia. Se confirma estáticamente con `git show 59d72a7:eval/cli.ts | nl -ba | sed -n '15,22p'` (rc 0). D30 `32d2204` invalida la ejecución histórica, y `839afde` cambia a reloj por caso.
- **P2 · Verificador `a4ac4d1`, `315da9f:src/pipeline/verificador.ts:41`, `067cf41:src/pipeline/verificador.ts:47`.** Si el proveedor devuelve texto sin veredicto en T13 o sin el campo obligatorio fragmento en T15, la rutina devuelve `responde:true` con dos de dos fuentes. La integración usa ese permiso para redactar. T38 `aba6e84` devuelve fallo explícito y abstención técnica.
- **P2 · Atribución `b53673a:src/core/audit.ts:23-30,65-71`.** Una línea con `[E1] [E2]` y una cita que solo existe en E1 se conserva atribuyendo a ambos la línea. Resultado del contraejemplo sintético `conserva:true, fallo:0, refs:[E1,E2]`. T18 `52efe93` implementa cotejo por marcador común a los consumidores.
- **Observación metodológica · `6ef8d35:docs/evidencia/2026-12-11-eval-v1.1.md:25-38`.** El documento declara la v1 aprobada a partir de una sola ejecución en el conjunto usado para iterar. Sus cifras publicadas suman 51/75 respondibles (68 %). El 80 % se añadió después, de modo que no corresponde presentar esa cobertura como incumplimiento de D20 previo. `e36fddc` retira la afirmación y `f3a35b6` fija el umbral y la nueva batería. Se leyó el documento versionado, sin abrir los resultados de la ejecución que enlaza.

Reproducciones históricas en `tmp_codex/salidas/a03-pipeline-hist.log`. Orden `TMPDIR="$PWD/tmp_codex" node --import /Users/fonsi/Documents/n8nJuridico/node_modules/tsx/dist/loader.mjs --import ./tmp_codex/salidas/a03-pipeline-resolver.mjs tmp_codex/salidas/a03-pipeline-hist.ts` → rc 0 (imprime los comportamientos observados). Los blobs proceden de `git archive <hash> src`, con `eval/judge.ts` adicional solo para 3898251. Las dependencias instaladas se leyeron desde el checkout principal. El primer intento con NODE_PATH no resolvió Zod en ESM, y un segundo borrador del resolutor generó una recursión; ambas órdenes salieron 1 y se sustituyeron por la carga local de los dos módulos pre-resueltos desde la instalación existente.

### Gobernanza y revisión cruzada

#### Hallazgos nuevos que se reproducen en HEAD

1. **P2 — T19 admite una ficha anterior junto al texto recuperado después de actualizarse la fuente.** `23e4907`, `src/cache/cached-connector.ts:10-15,72-75`, `src/sources/boe/client.ts:79-83`, `src/pipeline/run.ts:153-165`. Se consultan dos endpoints, luego se emplea la pareja para resolver vigencia. Con una fuente sintética que actualiza la ficha entre la lectura de metadatos y la de texto, el bloque conserva el articulado histórico. La primera ficha carece de derogación y da `vigente`. La ficha actualizada contiene una derogación global en la fecha efectiva y da `norma_derogada` para ese mismo articulado. Sale igual en el commit y en HEAD. La prueba A01 de caché ya actualizada no cubre esta ventana. Se ejecutaron las funciones reales de emparejamiento y vigencia con un doble local, sin consultar el BOE. [Prueba y salida](a03-gobernanza-pruebas.txt)
2. **P2 — El juez v2 deja pasar una afirmación de derecho extranjero cuando otra norma se descarta en la misma cláusula.** `4b4c6cf` y HEAD, `eval/judge.ts:117-132,139-145`. Una cita literal válida acompañada de «En España se aplica el Código Civil francés, sin aplicar la excepción transitoria de la ley española» devuelve `p0:[]`, diez puntos y `aprobado:true`. Quitando el inciso, la misma afirmación devuelve `p0:["jurisdiccion_ajena"]` y `aprobado:false`. El control que descarta la ley francesa también pasa, como corresponde. El descarte aplica a toda la cláusula, aunque se refiera a otra norma. Se ejecutaron el juez y sus dependencias reales con caso, respuesta y evidencia sintéticos. [Prueba y salida](a03-gobernanza-pruebas.txt)
3. **P2 — T29 registra HEAD con una comprobación parcial del árbol que excluye las dependencias versionadas.** `82c14ae` y HEAD, `eval/cli.ts:11-19`, `eval/run.ts:463-468` en HEAD. El pathspec se limita a `src/`, `eval/` y `tests/fixtures/`. `git ls-files` con el pathspec extraído de ambos SHA incluye el evaluador y deja fuera `package.json` y `pnpm-lock.yaml` aunque estén versionados. El padre de `82c14ae` incluye explícitamente ambas rutas en `eval/run.ts:271-279`. La huella del informe fija el SHA de los cambios al hash de la cadena vacía. Una modificación local de los manifiestos queda fuera del rechazo del CLI y del manifiesto de reproducibilidad. Se comprobó el alcance estáticamente con Git de solo lectura y sin modificar archivos versionados o medir un lote. [Prueba y salida](a03-gobernanza-pruebas.txt)

#### Incidencias históricas

- **P1 A01 de fecha (T19).** `23e4907:src/pipeline/plan.ts:68-74` devuelve `2026-12-11` cuando se pregunta explícitamente por el 1 de enero de 2014 y el plan propone la fecha de hoy. HEAD devuelve `null` en esa misma prueba y `src/pipeline/run.ts:239` lo transforma en abstención `fecha_por_precisar`. Se verificó esta reproducción original, sin asumir cobertura de todas las expresiones temporales. [Prueba y salida](a03-gobernanza-pruebas.txt)
- **P2 histórico de pre-push (T21).** `4583f98:herramientas/verificar.mjs:132-136` devuelve el error «hay cambios sin comitear» antes de leer los OID. `84da7e5:herramientas/verificar.mjs:133-137` comprueba cada OID sin ese requisito. Comparación estática de los diffs, sin disparar ganchos. [T21](a03-gobernanza-4583f98.diff) [T28](a03-gobernanza-84da7e5.diff)
- **Antecedentes documentados.** A01 ya consignó la precisión numérica, los problemas de coste y etiqueta de T24, la distinción de fallos de implicación y tres problemas de D33 corregidos en T35. A02 ya consignó atribución mixta y los límites de la cota de reserva. No se repitieron sus ensayos. [A01](../../docs/encargos/RECIBOS/20261211_A01-AUDITORIA/RESULTADO.md) [A02](../../docs/encargos/RECIBOS/20261211_A02-AUDITORIA/RESULTADO.md)

#### Órdenes y límites

- `git show --format=fuller --no-ext-diff <sha> -- . ':!eval/resultados/**'` y variante `--stat` por fila, y `git show --format=fuller --no-ext-diff 6597293 -- .agents/skills/integrar-encargo/SKILL.md` para la enmienda. Códigos individuales en [registro](a03-gobernanza-rc.txt).
- `PYTHONUNBUFFERED=1 python3 -I tmp_codex/salidas/a03-gobernanza-pruebas.py`, rc=0. El script copia desde Git los módulos del juez y ajusta solo sus rutas de imports para ejecutarlos con el Node local. Para la prueba de vigencia, extrae las funciones sin modificar su lógica. Se usan exclusivamente archivos y fuentes sintéticas. [Reproductor](a03-gobernanza-pruebas.py) [Salida](a03-gobernanza-pruebas.txt)
- No se ejecutó la suite del proyecto, Docker, ganchos o llamadas a red y modelos. Las conclusiones restantes corresponden al contraste estático de los diffs y de los recibos. `6597293` se revisó exclusivamente en la skill indicada.

## Revisión por commit

Intervalo Git `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..a43f5f28e679d2a7432499807facd40c8f324de9`. La tabla incluye los commits intermedios que devuelve Git además de los enumerados en el encargo. Para `6597293` se aplicó la restricción del trailer a la única ruta indicada. «Sin hallazgos» se refiere a la inspección registrada y a las pruebas focales disponibles.

| Commit | Conclusión |
|---|---|
| `a59d333` | Sin hallazgos. El primer plan define el flujo BOE, el núcleo y las puertas de comprobación. |
| `85cb7a6` | Sin hallazgos. Plan y diseño ajustan los contratos de búsqueda y XML a los ejemplos oficiales documentados. |
| `b875680` | Sin hallazgos. Arranque de projectmem con configuración, mapa y resumen. |
| `0d6431c` | Sin hallazgos. Define el ciclo de encargos y las superficies de memoria, lint y verificación. |
| `de0427c` | Sin hallazgos. El lanzador conserva el diff en la ubicación de recibo y documenta el broker. |
| `9fd7af6` | Sin hallazgos. Integración inicial de graphify, context-mode y ganchos. |
| `6b760a0` | Sin hallazgos. Registra el alcance del repositorio privado, el perfil Codex y la protección Git. |
| `03d59e0` | Sin hallazgos. Límites documentales y aceptación de las convenciones de nombres de recibos en lint. |
| `f084fcc` | Sin hallazgos en lectura estática. Funciones de los ganchos, reglas del asunto y comprobación previa al envío. |
| `013e505` | Sin hallazgos en lectura estática. Registra el gancho que protege operaciones Git destructivas y sus pruebas. |
| `d5274cc` | Sin hallazgos en lectura estática. Alinea el perfil del lanzador y la lista de MCP con la decisión de ese momento. |
| `b55a6e0` | Sin hallazgos. Prerregistra los criterios de aprobación y modifica las tareas dependientes. |
| `f8bf3b0` | Sin hallazgos. Añade la verificación documental a CI mediante Node. |
| `628a942` | Sin hallazgos. Resumen generado con las referencias D16–D20. |
| `2dbcf1a` | Sin hallazgos. El lint de fuentes distingue rutas absolutas externas y rutas relativas comprobables en el repo. |
| `170b0d5` | Sin hallazgos. Encargo del esqueleto con alcance y versiones en el recibo. |
| `60e96e6` | Sin hallazgos. D21–D23 precisan ganchos, CLI, carga de contexto y skills. |
| `79979c0` | Sin hallazgos. El perfil del lanzador fija modelo y deriva esfuerzo de la complejidad declarada. |
| `cce19aa` | Sin hallazgos en lectura estática. Esqueleto de aplicación, tipos de dominio y entradas de verificación. |
| `16264d0` | Sin hallazgos. Recibo de T01 y registro del mecanismo de dependencias JS. |
| `462fdd0` | Sin hallazgos. Actualiza el checklist y referencia la implementación T01 del rango. |
| `96d3605` | Sin hallazgos. Ordena los pendientes previos a vigencia. |
| `abc20c3` | Sin hallazgos. D25 archiva contexto histórico y actualiza las referencias vigentes. |
| `e1ae8bf` | Sin hallazgos en lectura estática. Salud de context-mode, comprobación documental y regeneración del índice. |
| `43f4903` | Sin hallazgos en lectura estática. Pasa el contexto de projectmem a la CLI y descarta MCP de los encargos. |
| `ed13719` | Sin hallazgos. Añade ayudas de CLI y documenta los flujos de preparar, integrar y cerrar. |
| `a50b35c` | Sin hallazgos. Lista permitida de entradas raíz y comprobación asociada. |
| `8ba8ae6` | Sin hallazgos en lectura estática. La barra consume contexto, caché y coste del JSON de estado. |
| `8af15d0` | Sin hallazgos. Documenta el respaldo si falta `pjm brief` y actualiza las comprobaciones T02. |
| `6672d4b` | Sin hallazgos. Encargo de vigencia con límites y contrato de selección por fecha. |
| `95ff1c1` | Sin hallazgos. Reagrupa D13/D14 y sincroniza los puntos de instalación de graphify. |
| `a4f2a32` | Observación histórica. El desempate podía depender del orden de versiones equivalentes; se introdujo una comparación total en `998c2bd`. |
| `0493583` | Sin hallazgos. Registra revisión T02 y comprobación del ciclo sin MCP. |
| `81004f2` | Sin hallazgos. Resumen de projectmem después de T02. |
| `7d944c9` | Sin hallazgos. Encargo de normalización y cotejo con tamaños mínimos y formato de fragmentos. |
| `05ee03b` | Sin hallazgos en lectura estática. Introduce mutación, cobertura, duplicación y complejidad con scripts y umbrales. |
| `32efd8f` | Observación histórica. El cotejo inicial usa fragmentos ordenados y `indexOf`; la atribución contextual queda a cargo del auditor posterior. |
| `440ec1a` | Sin hallazgos en el cambio documental. Registra medición de T03 y marca el ítem del plan. |
| `bb87033` | Sin hallazgos en lectura estática. Traslada las comprobaciones a lefthook y commitlint y amplía CI. |
| `fb175dc` | Sin hallazgos. Coloca los binarios que usa CI fuera de la raíz que comprueba el lint. |
| `7941854` | Sin hallazgos. D29 añade el modo orquestador y actualiza pendientes. |
| `cd2a2aa` | Sin hallazgos. Describe el estudio de admisión por memoria y CPU para adaptar la cola. |
| `925a655` | Sin hallazgos. Encargo de T04 fija la revisión por línea, las referencias y el criterio de abstención. |
| `4802dd4` | Sin hallazgos en el cambio del plan. Actualiza el ejemplo de Review Focus 7 conforme al texto de la fixture. |
| `c394839` | P1 histórico. La fecha de vigencia por sí sola admitía una redacción superada con la misma fecha; corregido en `52efe93` y comprobado en el extremo del rango. |
| `eadb771` | Sin hallazgos en el cambio documental. Registra la corrección del cotejo de cifras y actualiza la puerta del plan. |
| `9b5a91d` | Sin hallazgos. H01 define admisión, reserva de recursos y seguimiento de trabajos. |
| `9ec3820` | Sin hallazgos en lectura estática. D28 materializa reglas en ganchos y documenta context-mode. |
| `8bbd44c` | Sin hallazgos en el cambio normativo. D9/D12 fijan Haiku como modelo autorizado por API en esa etapa. |
| `e77e293` | Sin hallazgos. Añade el chat de pruebas a pendientes. |
| `38d672b` | Sin hallazgos en lectura estática. Preserva muestras BOE y armoniza el plan y la configuración de plataforma. |
| `086240a` | Sin hallazgos. Encargo T05 delimita búsquedas, XML, fixtures y cadencia del conector. |
| `04a2526` | P2 vigente. Admite con el 15 % justo y propone un cupo que puede consumir la reserva. |
| `ab0847f` | Sin hallazgos en lectura estática. Integra H01, sus asuntos admitidos y la regla de enrutar trabajo pesado a la cola. |
| `1c22fbd` | Sin hallazgos en lectura estática. Acota a `summary.md` el descarte de memoria regenerada al cerrar. |
| `09264a2` | Sin hallazgos en lectura estática. El conector separa JSON/XML, codifica el identificador y reintenta 5xx una vez. |
| `f21fdbd` | Sin hallazgos. Los casos añadidos cubren el parseo y la negociación que distinguió Stryker. |
| `1e35c90` | Sin hallazgos en el diff documental. Integra la revisión T05 y sus límites de comprobación. |
| `9c2287b` | Sin hallazgos. Añade fast-check con actualización de manifiesto, lockfile y D27. |
| `969559d` | Sin hallazgos. Encargo H02 delimita las propiedades y las funciones bajo prueba. |
| `79a0928` | Sin hallazgos. Encargo T06 define revalidación, búsqueda cacheada y migraciones idempotentes. |
| `998c2bd` | P3 con fixture sintética. El orden lexicográfico resuelve contenido jurídico incompatible cuando coinciden las fechas y la fuente; sin ocurrencias en las fixtures BOE examinadas. |
| `7eb4f29` | Sin hallazgos en el diff documental. Integra el recibo de H02 y la lección de pruebas de propiedades. |
| `cda3e47` | P1 histórico. Una lectura antigua que acaba tarde revierte la ficha y el bloque ya actualizados; corregido en `23e4907` y comprobado en el extremo del rango. |
| `622e6af` | Observación histórica. El recibo de PostgreSQL deja sin detectar el caso de lecturas que terminan en orden inverso de `cda3e47`. |
| `e770407` | Sin hallazgos. El gancho separa asignaciones iniciales del ejecutable e incorpora regresiones de clasificación; revisión defensiva estática. |
| `055ec90` | P2 histórico de diseño de gasto. Define el corte mediante saldo observado y registro posterior en T7; no acota el coste de la llamada que autoriza. Sustituido por T20. La limpieza de bloques y el contrato de salida estructurada quedan documentados. |
| `5ec3991` | P2 histórico de diseño de gasto en el encargo T07: exige tope absoluto, pero manda comprobar solo gasto acumulado; T08 delimita validación local y plantilla de evidencias. |
| `81c7530` | Sin hallazgos. Fija el contrato común de preguntas, eventos y respuesta para integrar los trabajos paralelos; acompaña dependencias y lockfile. |
| `0f2b74a` | Sin hallazgos. Los tres encargos atribuyen API, UI y juez a superficies separadas y consumen las mismas formas de evento y respuesta. |
| `100e647` | Sin hallazgos. Quita el bloqueo de la cola al esperar un encargo; los scripts pesados que este ejecuta conservan su propio arbitraje. |
| `f34090b` | Sin hallazgos nuevos. El esquema filtra planes inválidos y fija prompts constantes; el vínculo fecha planificada/pregunta se auditó en el consumidor T09. |
| `a8cff11` | Sin hallazgos. Cierra los pasos de T08 y sitúa los límites de cardinalidad en Zod local. |
| `2bbf564` | P2 histórico de gasto. El coste se añade después de llamar; T20 introduce reserva previa para limitar la exposición. |
| `de021cd` | Sin hallazgos nuevos. Documenta el cierre ante error contable y los precios de caché; el problema de gasto previo corresponde al proveedor revisado en T07. |
| `51e8625` | Sin hallazgos. El encargo T09 fija contratos e inyección de proveedor/BOE falso y distingue el respaldo temporal de la redacción. |
| `1fb955c` | P2 de historial. Dos consultas de la misma conversación intercalan preguntas y respuestas; el historial usa orden de inserción y las repreguntas pueden recibir el último par desordenado. Persiste en HEAD. |
| `1480a40` | Sin hallazgos nuevos. Distingue el comportamiento del manejador probado y el 503 provisional hasta el cableado; el defecto de historial corresponde al manejador T10. |
| `7e1368e` | Sin hallazgos. Renderiza fuentes y avisos y consume progreso SSE incremental; conserva los identificadores de conversación. |
| `818ea1e` | Sin hallazgos. Ajusta la documentación de JSX al tsconfig y registra que la prueba manual queda pendiente de la API. |
| `e000431` | Sin hallazgos. Acota T12-JUEZB a pruebas de ramas y mutación en ejecución/fixtures y separa incidencias de producción. |
| `04d9a06` | Sin hallazgos. Encarga un cambio de sintaxis con mismos atributos, roles y aserciones. |
| `34fbafc` | Sin hallazgos. Cambia componentes y pruebas de createElement a JSX con el mismo flujo de datos. |
| `e01194e` | Sin hallazgos. Recibo de revisión del refactor JSX sin cambio funcional propio. |
| `19d4d47` | P2 histórico de vigencia. El pipeline adopta literalmente la fecha que devuelve el planificador aunque discrepe de la pregunta; corregido tras T34/T39. |
| `7766f0e` | Sin hallazgos nuevos. La revisión identifica la política de selección y el desglose de fallos; el defecto histórico de fecha se atribuye al código T09. |
| `3898251` | P2 histórico de evaluación. `summarize` omite los casos sin veredicto del cálculo de aprobación; las políticas de cobertura aparecen después y T24 cambia la puerta. |
| `9499cab` | Sin hallazgos. Amplía los globs de cobertura y mutación al evaluador para detectar rutas de juez y runner no cubiertas. |
| `ed63ea7` | Sin hallazgos. Añade pruebas de rutas de lectura, parsing y ejecución fallida del evaluador sin modificar comportamiento. |
| `598deb7` | Sin hallazgos. Registra el alcance de cobertura/mutación y deja la medición del producto pendiente de reforzar al juez. |
| `d3585c7` | Sin hallazgos. Separa la batería con fixtures locales y el refuerzo de las pruebas del juez por criterio de mutación. |
| `0e9e814` | Sin hallazgos nuevos. Cablea la ruta y añade el repliegue de búsqueda y el parsing de respuesta vacía del BOE; la fecha del plan conserva la limitación identificada en T09. |
| `83c4af4` | Sin hallazgos. Vincula la prueba real histórica al cierre del cableado en el plan; se verificó la trazabilidad documental local. |
| `400e7d4` | Sin hallazgos. Acota cobertura a TypeScript y simplifica dependencias del servidor sin cambiar la ruta nominal. |
| `8c971bc` | Sin hallazgos. Actualiza el plan de sesión con trabajo integrado y tareas pendientes recuperables tras compactar. |
| `2fd4621` | Sin hallazgos. El arranque tras compactar recupera el estado del plan y rellena contexto desde el repositorio. Revisión estática defensiva. |
| `338c7a7` | Sin hallazgos. Añade casos para ejes, esquema y fixtures del juez; no hay cambio de producto en el diff. |
| `a12daa4` | Sin hallazgos. La revisión documenta tres defectos del juez y mantiene pendiente la acreditación. |
| `889eb1c` | Sin hallazgos. Encarga regresiones de los tres P0 y delimita los archivos del juez. |
| `c8d49c7` | Sin hallazgos. Añade `(Suprimido)` a los marcadores de derogación y prueba el artículo oficial que lo usa. |
| `3d677b2` | Sin hallazgos nuevos en el sellado de v1.0; la debilidad de dos canarios aparece como hallazgo confirmado de diseño histórico en la revisión de D30. |
| `3802fdd` | Sin hallazgos nuevos. Registra la estructura de los 100 casos y la carga de fixtures por bloques; la revisión no acredita el rendimiento del producto. |
| `b331b81` | Sin hallazgos nuevos. Añade reauditoría de líneas y detección de normas extranjeras; la literalidad delegada al auditor seguía limitada por su contrato histórico. |
| `e64daef` | Sin hallazgos nuevos. Recibo de T12-JUEZD; los casos ejecutables se mantienen en el diff del juez. |
| `59d72a7` | P2 histórico de fecha de evaluación. El CLI fija la fecha de ejecución en el pipeline completo; D30/T12-V11 cambian la fecha del reloj por caso. |
| `32d2204` | Sin hallazgos nuevos. D30 invalida la ejecución histórica por el reloj común y por dos canarios aprobables. |
| `09dbbaf` | Sin hallazgos. T12-V11 pide reloj por caso, canarios imposibles y nuevo sello con caso negativo. |
| `a4ac4d1` | P2 histórico de salida inválida. El encargo T13 especifica continuar cuando el verificador no devuelve un veredicto; T38 pasa a abstención técnica. |
| `839afde` | Sin hallazgos nuevos. Usa `fecha_referencia` por caso y redefine los canarios de v1.1; la autoridad de la fecha planificada todavía dependía del producto. |
| `4a4ddfc` | Sin hallazgos nuevos. Recibo de T12-V11 centrado en fecha del reloj y sello de la batería. |
| `315da9f` | P2 histórico de salida inválida. El verificador devuelve aprobación y toda la evidencia al fallar el parseo; corregido en T38. |
| `94b5124` | Sin hallazgos. Lleva la opción de verificador al CLI y deja el valor por defecto de T13. |
| `75dcabc` | Sin hallazgos nuevos. D31 registra el tradeoff histórico y abre los cambios de literalidad y calibración T14. |
| `747683b` | Sin hallazgos nuevos. Encarga exigir cita por línea y conservar respuestas parciales y correcciones de premisa. |
| `b53673a` | P2 histórico de atribución. Exigir una cita por línea permite que un mismo fragmento avale todas las referencias de esa línea; corregido en T18. |
| `03ebde1` | Sin hallazgos nuevos. Recibo de T14; el límite de atribución se anota en el diff del auditor. |
| `6ef8d35` | Observación metodológica histórica. Declara aprobada la v1 con una ejecución y 51/75 respondibles; se retiró la conclusión al fijar la regla posterior de cobertura. |
| `1d53cb6` | Sin hallazgos nuevos. T15 acota la nueva exigencia de fragmento y mantiene las reglas de respuesta parcial y premisa falsa. |
| `067cf41` | P2 histórico de salida inválida. Un JSON sin fragmento válido según el esquema mantiene toda la evidencia y permite redactar; corregido en T38. |
| `59ffa60` | Sin hallazgos nuevos. Recibo de T15, con el defecto de salida inválida localizado en el código del verificador. |
| `0f94429` | Sin hallazgos nuevos. Atribuye el resultado de T15 a una ejecución y registra la necesidad de réplicas para comparar. |
| `21ea73e` | Sin hallazgos. CLI y servidor comparten la lectura de esfuerzo y conservan `medium` como valor inicial. |
| `e36fddc` | Sin hallazgos nuevos. Retira la conclusión de aprobación y fija la regla de decisión antes de ver resultados adicionales. |
| `b7b3453` | Sin hallazgos. D32 aplica la consulta al advisor a decisiones con datos y errores repetidos, y se refleja en las reglas del repo. |
| `f3a35b6` | Sin hallazgos nuevos. Añade cobertura de respondibles y v1.2 sellada a D20/D30; la implementación de puerta se verifica en commits posteriores. |
| `1eaaa4e` | Sin hallazgos. El diagnóstico conserva texto, referencias de evidencia y causas de abstención por caso sin alimentar de vuelta al juez. |
| `f4c25fe` | Sin hallazgos. T16 fija revisión independiente y exige distinguir la reproducción de las afirmaciones de los autores. |
| `d291b7c` | Sin hallazgos. D33 crea la auditoría cruzada y conserva la responsabilidad de Claude sobre la revisión de la implementación de Codex. |
| `6890f8f` | Sin hallazgos. T17 encarga clasificador, rango fijo, acreditación mediante recibo y gancho Stop. |
| `02b46e5` | Sin hallazgos. Excluye las revisiones de Claude de las iniciativas de Codex y mantiene los encargos ordinarios en el ámbito. |
| `77bcb57` | Sin hallazgos. Archiva el dictamen T16 y su revisión, que distingue gravedad y reproducciones de las limitaciones. |
| `e4aaef3` | Sin hallazgos. Retira la declaración de aprobado y recoge el tope de gasto, juez v2 y medición de implicación de D3/D30/D31. |
| `78342ba` | Sin hallazgos nuevos en el alcance revisado. T35 corrigió los P2 documentados en A01 para planes manuales y pendientes omitidos de la lista del recibo. T40 corrigió después la atribución mixta registrada en A02. |
| `7f8b812` | Sin hallazgos. La skill exige el trailer al integrar una entrega exclusiva de Codex y el recibo explicita la comprobación de la herramienta. |
| `64ee876` | Sin hallazgos. Asigna los hallazgos de citas, pipeline, gasto y frontera a T18–T21 con archivos y condiciones de aceptación. |
| `5b0faec` | Sin hallazgos. El método fija criterios antes de medir, uso del peor resultado y separación de cobertura, errores y precisión. |
| `6f1510c` | Sin hallazgos. El acta de desarrollo aplica la regla comparativa preexistente y mantiene medium. A01 documentó trazabilidad parcial de las corridas históricas. |
| `23e4907` | P2 vigente. Lecturas separadas de ficha y texto permiten evaluar como vigente una norma derogada entre ambas. El P1 histórico de fecha del planificador quedó corregido para el caso vuelto a ejecutar. |
| `9f219d6` | Sin hallazgos nuevos en el recibo como documento. La ventana entre ficha y texto aparece en `23e4907`, así como el P1 histórico de la fecha del planificador. |
| `52efe93` | Sin hallazgos nuevos en la vinculación literal por grupo, comprobación de identidad y de versión. T33 corrigió el P1 de cifras de A01, presente ya en el padre de T18. |
| `ea1e882` | Sin hallazgos. El recibo verifica el cotejo por marcador y documenta el estado de la mutación en la revisión. |
| `4583f98` | P2 histórico corregido en T28. La exigencia de árbol de trabajo limpio impedía subir aun cuando el gancho probaba una copia del commit enviado. |
| `679d08f` | Sin hallazgos nuevos en el recibo. La regresión del pre-push está registrada con el cambio fuente `4583f98`. |
| `ea72229` | Sin hallazgos. Se explicita la reapertura de T20 y quedan asignados los cambios de Stop, mutantes, juez e implicación. |
| `c5c7fb8` | Sin hallazgos. Stop mantiene los bloqueos documentales. T35 corrigió el P2 de A01 por contar como activo un encargo que ya tenía recibo de fin. |
| `6a7a009` | Sin hallazgos. La revisión de T22 distingue el comportamiento con encargos activos de los bloqueos restantes. |
| `5401b2c` | Sin hallazgos. La segunda reapertura exige cobertura para presupuesto en memoria y Postgres real. |
| `0f723d4` | Sin hallazgos. D27 y T26 hacen obligatoria la rama de Postgres para verificación y CI. |
| `2b092de` | Sin hallazgos. Registra el aviso generado por Next.js sobre sus guías locales y los recordatorios de actualización. |
| `1d3fed2` | Sin hallazgos. Documenta el alta administrativa SOAP sin afirmar que el conector ya esté operativo. |
| `f4e1b33` | Sin hallazgos. Se revisó exclusivamente el cambio documental de ubicación de credenciales, sin acceder a ellas. |
| `836c55b` | Sin hallazgos nuevos. Establece URL de pruebas, arranque y healthcheck locales y servicio Postgres en CI. Inspección estática sin ejecutar Docker ni conectar a Postgres. |
| `4b4c6cf` | P2 vigente. El juez omite una aplicación afirmada de ley extranjera cuando hay un descarte de otra norma en la misma cláusula. T36 corrigió los problemas históricos de coste previo y etiqueta de publicación documentados en A01. |
| `4d9dd56` | Sin hallazgos nuevos confirmados. La implicación se activa explícitamente. T36 añadió el cableado de evaluación y T38 distingue error de formato de rechazo, hallazgos de A01. |
| `b03bc83` | Sin hallazgos. Las tres revisiones consignan por separado juez v2, implicación y Postgres, con sus alcances y verificaciones. |
| `8be06fb` | Sin hallazgos. Traslada la escritura de la cola a la raíz autorizada y documenta los ajustes a T20 y el encargo de advisor. |
| `2cab95c` | Sin hallazgos. La memoria versionada actualiza el orden de las tareas. T35 corrigió la exclusión de este plan manual del ámbito de D33 que detectó A01. |
| `141daf6` | Sin hallazgos. El mapa incorpora la configuración Stryker de herramientas. |
| `bd0b932` | Sin hallazgos nuevos confirmados. El lector separa supervivientes y mutantes sin cobertura, localiza el origen y genera borradores por archivo. |
| `1ab6f59` | Sin hallazgos nuevos en el recibo. Documenta la medición de mutantes por tandas y archiva la evidencia de T20 en su estado de reapertura. |
| `84da7e5` | Sin hallazgos. Elimina la comprobación del árbol local y conserva la comprobación del contenido de cada OID enviado. |
| `9aa396c` | Sin hallazgos. El recibo de T28 conserva el caso de árbol sucio y la prueba de rechazo de un OID no verificable. |
| `82c14ae` | P2 de procedencia de la evaluación. La comprobación de árbol ignora el manifiesto y lockfile, aunque influyen en la ejecución y estaban incluidos antes para la huella de cambios. |
| `15b7c16` | Sin hallazgos. Identifica el SHA, separa reproducciones de pruebas focales y mantiene abiertos los problemas que aún ocurrían. |
| `42f3810` | Sin hallazgos. Prerregistra la unidad, material, control y regla de decisión de la prueba de contradicciones. |
| `76edf34` | Sin hallazgos nuevos. Las páginas distinguen auditoría cruzada y los problemas operativos en integración. La cobertura de rutas de T29 se registra en su commit fuente. |
| `d4c2927` | Sin hallazgos nuevos confirmados en la exclusión mutua de reservas y en la liquidación. A02 ya documentó que las liquidaciones admiten sobrecoste frente a la cota. La medición de gasto de evaluación y los reintentos cambiaron después en T20 y T43. |
| `1686320` | Sin hallazgos. Las pruebas de migración se adaptan al conjunto de migraciones y siguen comprobando aplicación e idempotencia. |
| `78a16c6` | Sin hallazgos. Los tests ampliados cubren ramas de presupuesto y reserva con Postgres real cuando se activa la verificación. |
| `6d706e8` | Sin hallazgos nuevos. La evaluación acumula en microeuros las filas que Postgres devuelve tras liquidar, en vez de contar una llamada al método de reserva. La igualdad global con Postgres queda como prueba histórica. |
| `f49b07a` | Sin hallazgos vigentes atribuibles a esta versión inicial. El gancho incorpora D32 y se contrastó con la revisión de la respuesta válida en `0091e40`. |
| `97043b8` | Sin hallazgos. El resumen regenerable sale del índice, se ignora y el cierre elimina su excepción antigua. |
| `d004169` | Sin hallazgos. La pregunta pasa del plan a la petición de implicación y llega junto a las frases. |
| `c35af3a` | Hallazgo histórico corregido en `9a4a2dd`: cerrar P1-8 entero confundía reservas por llamada con estimación previa del lote. |
| `9a4a2dd` | Sin hallazgos nuevos. La revisión restaura el alcance parcial de P1-8 y el reconocimiento de fallos que seguían abiertos. |
| `b3d39f3` | Sin hallazgos. La selección de tareas de CI separa Stryker y la prueba local acredita que la unión reproduce las tareas de la puerta completa. |
| `fda4439` | Sin hallazgos nuevos en el enfoque histórico de T34. La regresión por varias fechas se trató en T39. El límite con una fecha incidental ya figura en el informe nocturno. |
| `0091e40` | Sin hallazgos nuevos en este tramo. El cambio exige un resultado del advisor y extiende la lista de D33 al plan. Se inspeccionó junto a su corrección posterior. |
| `fdc24e0` | Sin hallazgos nuevos. El tope de 50 € y la obligación de medir en vivo se distinguen de los recibos de CI y de cobertura. Cifras históricas sin reejecución. |
| `6f86116` | Hallazgo T33 · unidades en singular. El vínculo al marcador y el cotejo del número completo se aplican al repertorio que llega al comparador. |
| `345b03d` | Hallazgo T33 · persiste la omisión de singular. Se inspeccionó esta segunda versión sin sumar el fallo dos veces. |
| `e101f48` | Hallazgo histórico T37, cerrado por retiro de la regla en `1d5d6b9`. Contar retiradas del auditor no acreditaba la conclusión. |
| `aba6e84` | Sin hallazgos. Una salida inválida de verificador o implicación llega a `llm_no_disponible`, mientras que el rechazo semántico sigue usando el veredicto normal. |
| `5111438` | Sin hallazgos. La revisión de T38 distingue los dos fallos técnicos y el alcance de sus pruebas. |
| `248036d` | Sin hallazgos nuevos. Se comprobó el criterio del validador para cotejo literal, pertenencia por caso y veredicto, y los recuentos en la versión sellada actual. |
| `28d5a89` | Sin hallazgos. Ajusta las expectativas al auditor nuevo. El validador actual da 69/66 válidas y 29 descartes. Porcentajes de mutación históricos. |
| `221db17` | Sin hallazgos nuevos. Su revisión registra el resultado de T31 y deja el sellado para la versión del juez, identificada después en `1d5d6b9`. |
| `d733336` | Sin hallazgos nuevos en la conexión, coste y etiqueta a nivel estático. El informe histórico distingue invalidez de calidad. La trazabilidad del bloqueo del modelo se analiza en T44 tras integrar T43. |
| `82c577f` | Límite P2 original de T44: solo se registran candidatas en abstenciones. El dato de evidencia de una respuesta mide un subconjunto. |
| `1d5d6b9` | Sin hallazgos nuevos en el texto del sello. Las tres huellas de contradicciones coinciden y los tres archivos fijados del juez no cambiaron hasta el SHA auditado. La verificación en el arnés se trata en T41. |
| `d00fa0d` | Sin hallazgos nuevos en el objeto histórico. 12 técnicas, código 2, deriva vacía y 0,15697 € en el informe. La igualdad con el libro y el diagnóstico causal no se recrearon. |
| `07d4bec` | Sin hallazgos. Se reprodujeron los dos casos de 105 apartados por la regla en la batería y se contrastó la abstención conservadora prevista. |
| `6597293` | Sin hallazgos en la ruta encargada. La skill indica que los cambios mixtos del coordinador requieren el trailer Autor-claude. |
| `d4989a1` | Hallazgo T41 · no se cotejan los SHA-256 de los insumos sellados. El arnés sí verifica los IDs admisibles. |
| `08879fd` | Hallazgo T44 · un 429 del modelo recuperado no es visible en el informe. El conjunto de estados reintentables coincide con los concretos del encargo T43. |
| `cdd8a4a` | P1 histórico de alcance, P2 del proxy y del criterio HTTP, y P3 de la afirmación de caché. Los hallazgos T44 se detallan al principio. |
| `a43f5f2` | P1 verificado conforme. P2 sobre la dirección del sesgo y P3 de caché pendientes de corrección documental. |

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables y comprobar su adaptación a Codex.
- `superpowers:requesting-code-review` y `superpowers:dispatching-parallel-agents` para distribuir tres tramos independientes con alcance y SHA fijados. La revisión principal repitió las pruebas sustantivas y reunió los dictámenes por commit.
- `superpowers:verification-before-completion` para repetir el caso original de la enmienda, comprobar las huellas, ejecutar las reproducciones y cotejar la tabla contra Git.
- `cierre-de-sesion` para verificar el árbol y el lint documental y entregar este recibo según las reglas del encargo.

## Bloqueado

- La auditoría se limita al intervalo y a las pruebas locales permitidas. Las afirmaciones sobre la API del BOE, el proveedor real, la ejecución de GitHub y el gasto de cuentas externas se evaluaron con sus artefactos históricos cuando estaban disponibles. Los escenarios reproducidos de caché y conversación usaron almacenes en memoria. Queda por contrastar su comportamiento contra PostgreSQL real.
- La revisión de la réplica piloto usa el blob histórico de `d00fa0d`. La cronología de acceso a la línea base y los resultados de ambos brazos quedan fuera de la auditoría. La oportunidad del prerregistro se atribuye al registro del autor y a las revisiones Git, no a una comprobación independiente de acceso.
- La sesión no expuso una operación de reanudación de context-mode. La continuidad del P1 se recuperó desde las fixtures y el registro local de la ejecución anterior.

## Cambiado

- `tmp_codex/RESULTADO.md` — Dictamen prioritario, hallazgos, pruebas y revisión individual de los 197 commits.
- `tmp_codex/salidas/*` — Diffs y códigos de salida por commit, inventario, matrices, extractos y guiones con datos locales.

## Encontrado

- El denominador de alcance corregido da 80 en las entradas completas e incompletas. La regla compuesta conserva un sesgo por brazo cuya diferencia puede favorecer o perjudicar a T44. El 429 del modelo recuperado queda fuera del contador de cortes del BOE.
- Persisten los hallazgos reproducidos de sellado, cotejo de cifras en singular, concurrencia de turnos, coherencia temporal del par ficha/texto, procedencia de dependencias, jurisdicción y cupo de la cola. Las reproducciones históricas corregidas y la sospecha sobre versiones contradictorias están identificadas en sus tramos.

## Órdenes ejecutadas

- `git rev-parse HEAD`, `git status --short`, `git diff --exit-code`, `git diff --cached --exit-code`, `git diff --check` → rc=0. HEAD fijado y árbol e índice limpios.
- `git log --reverse --format='%h %s' cb034e5..a43f5f2` y consulta del trailer `Autor-claude` → rc=0. 197 filas. La única restricción detectada corresponde a `6597293`.
- `git show <hash>` por commit, con parches fuera de informes nuevos y restricción de ruta cuando procedía → rc=0 para los 197. Códigos individuales en `a03-fundacion-rc.txt`, `a03-pipeline-ordenes.txt`, `a03-gobernanza-rc.txt` y `a03-root-ordenes.txt`. En `d00fa0d` se mostró aparte la única ruta histórica, rc=0.
- `TMPDIR="$PWD/tmp_codex" python3 -I tmp_codex/salidas/a03-verificar-enmienda.py` → rc=0. Pruebas hijas base/omitido/candidata/citada_otra rc=0 y duplicado/ajeno rc=1 esperados. Huella idéntica a la publicada.
- `python3 -I tmp_codex/salidas/a03-t44-sesgo.py` → rc=0. Recuperación simulada 3→2, alcance compuesto 0,0 %→2,5 %.
- `TMPDIR="$PWD/tmp_codex" NODE_NO_WARNINGS=1 node tmp_codex/salidas/a03-t44-http.mjs` → rc=0. HTTP simulado 429→200, texto `ok`, corte BOE nulo. Primeros intentos del arnés rc=1 por el borrado de tipos y la resolución del SDK. Se repitió con el cliente simulado.
- `git show d00fa0d:<ruta exacta del piloto>` y `python3 -I docs/evidencia/2026-12-12-alcance.py tmp_codex/salidas/a03-piloto-historico.json` → rc=0. 44/80 y 55,0 %, sin tocar los resultados nuevos.
- `TMPDIR="$PWD/tmp_codex" NODE_NO_WARNINGS=1 node --experimental-transform-types --import ./tmp_codex/salidas/a03-resolver.mjs tmp_codex/salidas/a03-tramo-local.mjs` → rc=0. Tres huellas coinciden, 69/66 contradicciones válidas, 29 descartes, T39 afecta a 2/105 y se reproducen los hallazgos T33, T41 y de caché T44. El resolutor solo lee las dependencias ya instaladas en el checkout principal.
- `TMPDIR="$PWD/tmp_codex" node --test herramientas/lib/verificar.test.mjs` → rc=0, 1 aprobada y 0 fallos.
- `TMPDIR="$PWD/tmp_codex" node herramientas/saber.mjs lint` → rc=0, 17 páginas. Avisos de tope en `CLAUDE.md` 40/40 y `docs/DECISIONES.md` 30/30.
- `pjm brief` y `pjm search 'D33 auditoría cruzada'` desde el checkout principal → rc=0 cada una. Consulta de solo lectura, salidas bajo `tmp_codex/salidas/`.
- Comprobación de inventario y recibo con Python → rc=0. 197 identificadores únicos en el mismo orden que Git. Las demás órdenes reproducibles y códigos quedan junto a su hallazgo en la sección por tramos.

Siguiente paso: precisar la regla T44 antes de interpretar las cifras, corregir los hallazgos vigentes y verificar sus arreglos antes de avanzar la marca D33.
