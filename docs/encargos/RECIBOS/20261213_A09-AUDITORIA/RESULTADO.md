# A09 · Auditoría cruzada D33

**Dictamen NO CONFORME en la evidencia y el cumplimiento documental de la regla.** No encontré un P1 que invierta la decisión de T44 o T44B. Se reproducen el rechazo de T44, la invalidez del primer T44B, la adopción conjunta por la repetición y los controles numéricos de la búsqueda local. No reproduje un cruce de respuestas o causas en T62. Quedan afirmaciones que los informes contradicen o que el sistema no mide. Mantendría la marca de D33 en su sitio hasta la corrección del autor y su verificación.

Rango fijo `cb034e5727a43e1a00bb53c079d1dc72e4861ec7..46e4e207f60c4ee86a10dc5ea40d67f68a541977`. En este informe, BZ y BL designan respectivamente `docs/evidencia/2026-12-12-brazos.md` y `docs/evidencia/2026-12-12-busqueda-local.md`. Las rutas de recibos se abrevian por tarjeta bajo `docs/encargos/RECIBOS/`. Para las órdenes, desde la raíz, `s=tmp_codex/salidas`, `export TMPDIR="$PWD/tmp_codex" NODE_PATH="$PWD/../n8nJuridico/node_modules"`. Todas las pruebas de hallazgos devolvieron 0 salvo donde indico otra cosa.

## Skills usadas

- `superpowers:requesting-code-review` para el contraste independiente por tres revisores de integración y juez, atribución concurrente y orden de la búsqueda. Reconcilié sus pruebas con los informes y repetí las sondas.
- `superpowers:verification-before-completion` para volver a ejecutar las comprobaciones locales, también con `GIT_DIR=/nonexistent`, y separar las cifras reproducibles de la evidencia que falta.
- Leídas las descripciones de las tres skills del repositorio. Reservan el encargo y la integración a la coordinación y remiten el cierre de Codex a este recibo. Auditoría de solo lectura, sin ciclo de implementación.

## Bloqueado

- Sin acceso al libro de gasto, reservas ni datos de Postgres por el alcance. No ejecuté sincronizaciones, carga, migraciones, llamadas de red, APIs, Vitest, Stryker ni verificación del producto. No abrí secretos. Los importes se cotejan con los JSON, los saldos y lo declarado en los cierres. El estado físico, el orden humano de consulta, las horas de aplicación y la salida original del modelo no se reconstruyen con Git.
- El worktree carece de las dependencias locales de ejecución. Usé TypeScript y paquetes ya instalados del principal en lectura para transpilar en memoria. Todos los auxiliares, fixtures generados e informes sintéticos están en `tmp_codex/salidas/`.
- La comparación T65 no existe en el árbol fijado. Consulté solo como anexo pedido el blob `4e08352:docs/evidencia/2026-12-12-compara-t65.ts` y la aclaración de ese commit sobre T66. No atribuyo esos cambios al rango. El auxiliar original del coordinador para T66 dependía de un worktree ya cerrado.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, límites, pruebas y órdenes.
- `tmp_codex/salidas/*` — inventario, lecturas, bitácoras y sondas locales con sus salidas. Sin cambios en archivos versionados, ramas, índice ni marca de auditoría.

## Encontrado

### Hallazgos reproducidos

**P2 · Un 429 recuperado es invisible en el informe.** BL:214-217,227-228 y `eval/PRERREGISTRO.md:317-322`. La frase «ningún 429» en N=100 excede la medición. `src/llm/anthropic.ts:27-28,85-96,167-186` reintenta internamente. `eval/run.ts:324-334,553-560,716` cuenta reintentos del evaluador. Prueba `node "$s/reintentos.cjs"` con proveedor real del producto, transporte y gasto en memoria, 100 tareas y un único 429 sintético seguido de éxito. Salida `attempts=101, releases=1, n=100, reintentos=0, erroresPipeline=[], tecnicas=0, http429=0`. La afirmación sostenible es cero 429 finales observados. Que hubiera un 429 recuperado en los lotes históricos es una **sospecha sin prueba**. La regla solo penaliza el no recuperado.

**P2 · La exclusión causal de la concurrencia subsiste en la nota de N=25.** BL:211-213 frente a 223-226, incluso después de `be5ea04`. `python3 -I "$s/atr-h.py"` identifica en `1c6e3cf3` r1:799,2148 a `lit-lgt-sancion` y `pre-lec-recurso`. La salida de `python3 -I "$s/comprobar.py"` sitúa los anteriores en `temp-lau-a38-octubre-ocho` y `der-lsc-nueva-empresa`. Coincide la clase de error. Faltan la salida inválida y un control en serie con búsqueda y juez iguales para afirmar la misma causa o excluir concurrencia. El cierre ya reconoce ese límite. La hipótesis de atribución cruzada queda sin demostrar.

**P2 · Los denominadores de carga y de validez se mezclan.** `eval/PRERREGISTRO.md:314-318`, BL:204,216,221-223,235-241, `.projectmem/plan.md:44-45`, BZ:93-99,116-119. `python3 -I "$s/desglose.py"` da 105 respuestas por réplica, cinco canarios en posiciones 56-60. `eval/run.ts:589-607` reparte en orden con máximo N. En N=100 entran primero 95 ordinarios y cinco canarios. Los otros cinco necesitan un hueco. Se lanzan 315 por lote y 1.260 en total, con 300 y 1.200 ordinarios respectivamente. Los 57 s declarados cubren el lote completo. El coste por ejecución es 2,323236/1.260 ≈ 0,001844 €, o 0,001936 € por ordinario incluyendo el coste de los controles. `eval/judge.ts:218-224,231-239,249-254` calcula el umbral sobre 105 y cuenta técnicas de canarios, aunque publica total 100. T44B inválida tiene 3/105, una en canario. Las dos técnicas de la repetición r2 incluyen otro canario. 2/105 = 1,905 %, máximo entero admisible, no exactamente 2 %. N=25 r1 también tiene 2/105. Se conserva el veredicto en todos.

**P2 · El plan 2 atribuye cuatro abstenciones de canarios al conjunto ordinario.** `.projectmem/plan.md:66-71` (`a02ecd5`) frente a BZ:133-135. `python3 -I "$s/desglose.py"` sobre `0b6691bb` devuelve `28 + 37 + 37 = 102` indebidas. Se llega a 106 incluyendo cuatro canarios, uno técnico. Entre las 102 hay 30 retiradas por auditoría (29,4 %). El 27 % del plan no sale directamente de esa clasificación. Revisar la distribución usada para priorizar mejoras y hacer explícito el criterio de reparto. El error no está en la tabla de adopción.

**P2 · La regla exige datos de configuración y gasto que faltan en parte de la evidencia.** `eval/PRERREGISTRO.md:228-230,263-264,279-289,346-347`, BL:31-38,148-159,173,187-192,208-217,240-243. `python3 -I "$s/desglose.py"` imprime `None` en los nueve campos de juez de etapa y `juez-v3` en las doce réplicas completas. Es el comportamiento previsto en `eval/run.ts:615-628` para una etapa sin veredictos. BL:173 lo reconoce, pero el prerregistro lo exigía en cada informe. Además, `grep -nE 'max |id máximo|reservas|11.446' docs/evidencia/2026-12-12-busqueda-local.md` muestra el máximo explícito de inicio de la remedición en 7650 y el saldo final de N=100 con 11.446 cargos, sin id máximo ni reservas finales. El número de filas no demuestra el id máximo. La cadena de saldos apoya la aritmética. No acredita por sí sola el control por id y hora, especialmente ante la cota errónea reconocida de N=25. No hay un descuadre probado.

**P2 · El juez v3 puede aprobar lo que v2 rechazaba.** `eval/PRERREGISTRO.md:257-261` (`8873db3`), `src/core/normalize.ts:3-8`, `src/core/quotes.ts:8-17`. `node "$s/int-oro.cjs"` valida los casos sintéticos con el esquema, oro y corrupta en ambas versiones. Fuente «El importe es < 500 euros y > 100 euros. Se sujeta a un requisito adicional de domicilio.» y cita de la primera frase. V2 pasa de 40 a 24 caracteres, da `too_short`, literalidad 0, P0 `cita_inventada` y suspende. V3 conserva la cita, literalidad 2, sin P0 y aprueba. En la otra sonda, omitir la comparación pasa de aceptado a `not_found`. T60 corrige el ejemplo previsto, pero «nunca más permisivo» es falso. La expresión reconoce formas de etiqueta, sin validar un catálogo HTML. No se demostró impacto en los brazos v2.

**P2 · El diagnóstico por orden generaliza más allá de las trazas.** BL:48-53,62-65,96-97, `src/pipeline/run.ts:132-143`. `python3 -I "$s/ord_casos.py"` encuentra 14/13/10 aciertos posteriores a la primera candidata en `94e1d6d0` y 2/2/5 en `be499327`. El corte depende de llenar las ocho plazas. En `94e1d6d0` r1:591-622, `lit-lpac-reposicion` aporta 3 bloques de la primera y 5 de la segunda, esperada. En `be499327` r1:3280-3313 la tercera aporta el art. 38. En `94e1d6d0` r2:331-359, `lit-et-forma` termina con «Estatuto Trabajadores forma del contrato de trabajo» y `BOE-A-2025-24011`. La consulta de solo título no comprueba esa réplica. El patrón respalda probar el desempate. No acredita que el primer puesto decida siempre ni que los nueve fallos del Estatuto tengan una causa única.

**P2 · T65 no acredita la comparación exacta exigida.** `T65-BUSQUEDA-RAPIDA/ENCARGO.md:33-35`, `RESULTADO.md:10,22-24,45`, `REVISION.md:11-18`. Las 20+80 consultas solicitadas se probaron en una reconstrucción de 12.436 fichas, sin 68. Para la copia completa, el anexo `4e08352:docs/evidencia/2026-12-12-compara-t65.ts:6-16` toma dos términos como máximo por caso sin título y ordena por id. `node "$s/consultas.mts"` ejecuta solo la selección de entradas y da `20 118 0 103` (banco, frases, frases con título, frases distintas). `docs/evidencia/2026-12-12-carga-busqueda.ts:18-25` combina título y primer término. La igualdad declarada en 138 consultas es evidencia complementaria. Queda por comprobar el juego pedido en la misma copia completa aislada. El JOIN conserva la versión y la clave de `db/migrations/001_init.sql:17-23` respalda la equivalencia. No observé una diferencia de resultados de producto.

**P3 · La sonda no publica la variante descartada.** BL:103-108 y `docs/evidencia/2026-12-12-sonda-candidato.ts:20-27`. `node "$s/ord_sonda.ts"` sobre filas sintéticas imprime `hoy A,B,C | candidato A,B,C` e `iguales 1 de 1`. Con `sed 's/void candA;/console.log("instrumentado A",candA);/' "$s/ord_sonda.ts" | node --input-type=module-typescript` aparece `[D,A,B]`. El script calcula A y la descarta. Su salida normal no permite verificar el 14/20 ni las expulsiones atribuidas a A. No se infiere que esas cifras sean falsas.

**P3 · Umbral de cobertura redondeado en una comparación sin redondeo.** BZ:19,27,53,131 y `eval/PRERREGISTRO.md:126-130,227-229`. La orden `python3 -I "$s/cierre.py"` lee el mínimo de `resumen.cobertura` de `e5031d58` y da `0.26666666666666666 == 20/75` verdadero y `20/75 >= 0.26667` falso. Exigir literalmente 0,26667 requiere 21 aciertos. Con 31 y 32 como peores recuentos de los dos candidatos válidos, esta ambigüedad no decide.

### Decisiones comprobadas

**1. T44 y T44B.** `python3 -I "$s/huellas.py"` comprueba 36 JSON byte por byte contra los commits que los incorporaron y 36/36 prefijos SHA-256 publicados. `comprobar.py` recalcula la huella de configuración, verifica la batería `7f80f13d…`, orden e identidad de los 105 casos, cruza cada motivo con su veredicto, reconstruye los campos de la tabla y suma con decimales. Ejecuta los scripts sellados de validez `84b2a0e8…`, alcance `99d427dd…` y la comprobación auxiliar de bloques. Las columnas triples están en orden r1/r2/r3.

| Lote | Técnicas | Código ejecutor | Alcance /80 | H | P0 | Aprobados /75 | Cobertura | Indebidas | Coste € |
|---|---|---|---|---|---|---|---|---|---|
| Base e5031d58 | 1/1/0 | 1/1/1 | 39/39/48 | 5/2/5 | 1/3/3 | 23/20/27 | 0,30667/0,26667/0,36000 | 43/50/39 | 0,629739 |
| T44 96f79f5a | 1/0/1 | 1/1/1 | 64/63/65 | 3/3/3 | 4/5/7 | 31/42/36 | 0,41333/0,56000/0,48000 | 35/27/33 | 0,702439 |
| T44B 823301d9, excluido | 0/0/3 | 1/1/2 | 63/68/65 | 3/0/2 | 0/1/0 | 42/40/34 | 0,56000/0,53333/0,45333 | 28/31/30 | 0,703317 |
| T44B 0b6691bb | 0/2/0 | 1/1/1 | 65/60/62 | 2/3/2 | 1/0/1 | 41/32/35 | 0,54667/0,42667/0,46667 | 28/37/37 | 0,712625 |

En las 12 réplicas, citas correctas 1 frente a 0,95 y vigencia falsa 0. H cuenta respuestas sin la norma esperada. Base A+H = 44/41/53, por lo que hay que alcanzar 54. Máximo P0 permitido 3. T44 incumple incluso en su mejor réplica. El primer T44B es inválido por un corte de 103.980 tokens y dos verificadores inválidos en r3. El script de validez devuelve 1 para ese lote y 0 para los demás. La repetición tiene dos cortes en r2, 103.980 y 113.676 tokens. Cumple todas las guardas. Se mantienen los dos P0 de `sin-lsc-firma` y `sin-et-acta`. Los 45 casos sin respuesta por brazo dan 7, 16 y 2 respuestas en base, T44 y repetición, todas con verificador a favor.

Los tres brazos candidatos y la base llevan juez v2, misma fuente, precios, modelo Haiku, umbral 0,3, esfuerzo medium, verificador activo e implicación apagada. Huellas de T44 `6c3080be…` y de ambos T44B `b2682879…`. El artículo esperado aparece en 32/33/39, 52/52/56 y 55/51/53 para base, T44 y repetición. Desglose de alcance por candidatas y evidencias respectivamente, 10+29/15+24/14+34, 23+41/15+48/22+43 y 16+49/21+39/23+39.

- Orden de commits en `ordenGit.txt` con zona +01:00. Base `9d903f1`, umbrales `c1acab9`, T44 `49119f2`, cierre `586d81e`, regla B `aa7fe2c`, condiciones `7aaa5c0`, lote inválido `0a74063`, enmienda `7b3fcf4`, condiciones `44637de`, repetición `93d65f8`, cierre `8df1200` e integración `0c96eba`. La enmienda es posterior a conocer la invalidez y anterior a la única repetición registrada. Hay tres réplicas por identificador, sin mezcla. El ejecutor de `3d3e3ed:eval/cli.ts:91-95` imprime los resúmenes. Git no acredita quién los vio ni cuándo. Orden de apertura del primer lote **declarado, no verificable**. BZ:100-103 explicita los datos vistos durante el diagnóstico.
- D3. Los saldos iniciales se recuperan como 50 menos `estimacion.saldoEur`, que tiene en cuenta las reservas. Desde la base, 2,179111 → 2,808850 → 3,511289 → 4,214606 → 4,927231 €. Coinciden con las sumas sucesivas de los informes y la evidencia. La etapa de referencia T44 anterior termina en 2,167949 €, con un intervalo de 0,011162 € antes de la base. Las grabaciones intermedias se declaran en `2026-12-12-etapas-busqueda.md:71-74`. No lo imputé a los brazos. Las marcas declaradas sitúan los fines dentro de 24 h. No comprobé el vaciado físico de caché ni los cargos individuales.

**2. Integración.** Las etiquetas resuelven a `412e61e` y `3d3e3ed`. El segundo es hijo del primero y añade la línea literal de la regla y su test. Frente a `56e5a7c` cambian únicamente los seis archivos previstos fuera de documentación e informes. Los árboles de `src/pipeline` y `tests/pipeline` en la integración `0c96eba` son idénticos a los de `3d3e3ed` (`354fe7e0…`, `51126ed6…`). En el extremo fijado y en el main consultado (`f9b2869`) el árbol de producto es `77b2ad0c…`. Desde la integración T58 añadió la selección opcional de redactor en `run.ts` y cambió su prueba. La identidad literal vale al integrar. T60 ya había cambiado el núcleo fuera de ese árbol.

`T44B-BUSQUEDA/INICIO.json:6` y `META.json:5` conservan la base `83e1bc4`. `codex.diff` desde la línea 11 coincide byte a byte con la diferencia conjunta de ambos commits. Las diez líneas iniciales reflejan la configuración previa excluida (`RESULTADO.md:8`). `lineasDiff` da 132 y, sin esa configuración, 130. El recibo refleja el efecto acumulado compatible con `reset --soft` y la integración única (`REVISION.md:11-12`, actualización T44:19-21). No registra esa orden literal ni prueba el movimiento local de la rama.

**3 y 4. Juez y T58.** El único cambio de `src/core` y `eval/judge.ts` entre el candidato y T62 es `normalize.ts`. `e6144dc` sube JUEZ a v3. La excepción a la supuesta monotonía consta arriba. En `15d7633:tests/eval/run.test.ts:1219-1222` la explicación de `T58-REDACTOR/REVISION.md:22-24` se sostiene para ese fixture. Aislando el prompt del planificador, pasa de 891 a 1.201 bytes JSON y de 0,579436/0,289718 a 0,580988/0,290494 € para dos réplicas de `ejemplo-lau-9`. Ya ocurre antes de T58. Restituir solo el prompt previo devuelve las cifras originales. Huella Haiku `510f5dee…` constante.

**5. Búsqueda local y T62.** El paso 1 y su remedición cumplen la secuencia sellada `3888a6b` → `4c5e700` → `03c135a` (parada) → `f903302` → `315db18` → `f0d32c1` → `7c1dd9a` → `5867f0c`. Solo hay una remedición decisoria publicada. El lanzamiento frustrado sin cargos es una declaración de BL:171-172. Hubo después una etapa informativa a 10 y cuatro lotes distintos, cada cierre precede al siguiente. T65 y T66 son los únicos cambios de producto desde la primera etapa hasta la remedición.

| Etapa | Alcance | Siempre | Cortes previstos | Coste € |
|---|---|---|---|---|
| T44 0d6d6035 | 64/66/61 | 59 | 0/0/0 | 0,069582 |
| Local 94e1d6d0 | 65/60/62 | 53 | 0/0/0 | 0,064966 |
| Remedición be499327 | 69/72/71 | 68 | 0/1/0 | 0,066080 |
| Informativa 84740371 | 69/74/71 | 66 | 0/0/0 | 0,068734 |

En las nueve réplicas locales el ejecutor da 0, sin técnicas ni respuestas. El peor pasa de 60 a 69 frente a 61. La remedición gana 0→3 en `lit-et-forma`, `lit-et-jornada`, `pre-et-indefinido` y `lit-lsc-formulacion`. Pierde 3→0 en `lit-rgpd-representacion`. Catorce intermitentes se vuelven fijos. Artículo esperado 54/54/57 → 61/61/59. Las medias de candidatas de BL:174 son sobre los 80 elegibles. Son mediciones de desarrollo con selección posterior al diagnóstico.

| N y lote | Técnicas | P0 | Aprobados /75 | Indebidas | Mediana/p95 en ms | Coste € |
|---|---|---|---|---|---|---|
| 10 · 68040639 | 0/1/0 | 0/2/2 | 40/43/40 | 32/25/28 | 6341/10936, 6239/11987, 6486/12104 | 0,604391 |
| 25 · 1c6e3cf3 | 2/0/0 | 1/1/1 | 43/49/45 | 25/21/28 | 6530/10733, 6450/11695, 6334/10683 | 0,557856 |
| 50 · 04ddd8bc | 0/0/0 | 1/4/1 | 45/40/40 | 26/28/31 | 7062/10699, 7015/11855, 6357/10178 | 0,579200 |
| 100 · 9b4d4752 | 1/0/0 | 1/2/1 | 35/40/44 | 34/31/25 | 8943/14503, 8208/13067, 8852/13644 | 0,581789 |

Doce réplicas válidas con código 1, citas 1 y vigencia falsa 0. Los 17 P0 se reparten 10/3/2/1/1 como en BL:231-234. Los 21 informes locales tienen cero consultas BOE registradas, concurrencia prevista, sin redactor alternativo. `fuente=boe-vivo` corresponde al vigilante. La suma de los cuatro escalones es 2,323236 €. Saldos locales 4,927231 → 4,992197 → 5,058277 → 5,127011 → 5,731402 → 6,289258 → 6,868458 → 7,450247 €. La última cifra es la suma calculada y declarada, sin otro saldo inicial posterior que la confirme. Las duraciones de lote se toman de BL. Las de caso sí se recalcularon.

`eval/run.ts:541-574,589-611,712-723` conserva traza, respuesta y tiempos por invocación, asigna el resultado por índice y reúne los veredictos por id. `src/pipeline/run.ts:225-229,251-262,278-284` propaga la causa del caso. En los históricos coinciden orden, identificadores y motivo en 1.260/1.260 filas. Las cuatro causas son `verificador_invalido` en `der-lsc-objeto`, `lit-lgt-sancion`, `pre-lec-recurso` y `turn-lrjsp-prorroga`. En el ensayo con pipeline real y proveedor doble compartido, N=1/10/25/50/100 alcanzó máximos 1/10/25/50/100. Al invertir las terminaciones de la primera tanda se conservaron las marcas de 105/105 casos por N y los errores inyectados en 0,24,55,104. No se puede reconstruir el intercambio remoto original.

**6. Recibos.** La corrección de `415b2f9` en T61:28-32 tiene fundamento. La ruta de integración puede migrar antes del avance de main por `herramientas/codex.mjs:385,460,523,528`, `herramientas/verificar.mjs:106,131-132,224`, `herramientas/lib/postgres.mjs:8-18`, `tests/integration/repo.db.test.ts:10-17` y `src/cache/migrate.ts:33-43`. La ruta sigue presente. La hora y la atribución concreta de la 004 proceden del recibo. La 005 de T64 conserva SHA-256 `1986840024c525defd9bccaa1cfc436e12e2bd823db417d793bc8536877ca9f9`.

T64:16-20 advertía los NULL y difería medir el coste del IN por pares. BL:23-27 documenta 297 recorridos y 737,6 ms. T65 vuelve a calcular un array por frase. Los 14,3 ms de su recibo corresponden a otra reconstrucción. La comparación útil es el p95 del banco a 50 para pools 20/80 en BL:14,126,140, de 395/298 a 37,6/43,6 y después 33,9/41,6 ms. Consta la corrección del script de carga `4d7973cc…` → `c3f6742a…` → `860fe8fc…`. No repetí esas cargas. T66 en `src/sources/boe/local.ts:31-60` implementa literalmente la fórmula de `f903302`, relevancia descendente, id en empate o sin título. La ordenación estable de `src/sources/boe/parse.ts:184-195` conserva el orden dentro de cada clase y se corta después. Sin diferencias de producto o pruebas entre `315db18` y `f0d32c1`.

**7. Muestreo y límites.** De 348 commits del rango, el clasificador D33 devuelve 270 pendientes. Ejecuté `git show` por pendiente, con las rutas declaradas en los cinco mixtos. `rango.txt` registra asunto, motivación abreviada, archivos de muestra, tamaño del diff y rc. El examen profundo comienza después de `a78b2dc` (77 pendientes). Los 193 anteriores se cubren por inventario y lectura de los recibos A03-A08, sin revalidación exhaustiva. A03, A04 y A07 figuran parciales. El muestreo complementario incluye las correcciones de A08, coincidencia de D24 en lanzador y configuración con shadcn desactivado (`188de48`, `1573234`), la nota de T59 en `68868a3`, el límite de demos del despliegue D en diseño y plan de expedientes y el plan de producto. `git show --stat 701f637` da solo `docs/empresa/plan-de-empresa.md`, 447 altas y 422 bajas. Fidelidad al original de Codex de escritorio **declarado, no verificable**. No doy por verificadas las fuentes externas de licencias, precios, servicios ni el resto de propuestas de diseño.

## Órdenes ejecutadas

Las bitácoras por orden y rc son anexos de este recibo en `tmp_codex/salidas/`. `ordenes.txt` recoge los bloques del auditor, `rango.txt` los 270 `git show`, `int-ordenes.log`, `atr-bitacora` y `ord.log` las tres revisiones. `confirmacion.txt` recoge la repetición final y `medir-con.err` la salida de los scripts sellados por lote, incluidos sus rc. Las rutas cortas siguientes usan las variables indicadas arriba.

| Orden o grupo reproducible | rc y salida |
|---|---|
| `git rev-parse HEAD`, lecturas de AGENTS, mapa, página de encargos y D33 | 0, extremo fijado 46e4e20 |
| En el principal, `pjm brief`, `pjm search "106 abstenciones"`, `pjm search "embudo"` | 0 cada una, las búsquedas sin coincidencias |
| `node "$s/rango.mjs" cb034e5727a43e1a00bb53c079d1dc72e4861ec7 46e4e207f60c4ee86a10dc5ea40d67f68a541977` | 0, 348/270, 270 lecturas rc 0 |
| `python3 -I "$s/huellas.py"` | 0, 36/36 y línea literal de T44B |
| `git diff --exit-code 3d3e3ed 0c96eba -- src/pipeline tests/pipeline` y `git diff --exit-code 315db18 f0d32c1 -- src db tests eval` | 0 ambas |
| `git diff 83e1bc4 3d3e3ed -- src/pipeline tests/pipeline \| cmp - <(tail -n +11 docs/encargos/RECIBOS/*_T44B*/codex.diff)` | 0 |
| `git show 4e08352:docs/evidencia/2026-12-12-compara-t65.ts` y `node "$s/consultas.mts"` con y sin Git | 0, solo selección en memoria |
| `sh "$s/confirmar.sh"` | 0, 16 ejecuciones satisfactorias en dos entornos y ocho cotejos iguales |
| `python3 -I "$s/comprobar.py"` en ese lote | 0. Cada invocación de alcance y bloques dio 0. Validez dio 1 en 823301d9 y 0 en los otros once lotes |
| `python3 -I` con `desglose.py`, `ord_casos.py` y `atr-h.py` por separado | 0 cada una, denominadores, diagnóstico y causas |
| `node` con `ord_sonda.ts`, `atr-prueba.cjs`, `reintentos.cjs` e `int-oro.cjs` por separado | 0 cada una, con Git y con `GIT_DIR=/nonexistent` |
| `python3 -I "$s/cierre.py"` con y sin Git | 0 ambas, 8 P2, 2 P3, 17 P0 del sistema del mismo tipo y extremo de cobertura |
| `git diff --check` y `git status --porcelain` | 0 ambas, sin diferencias versionadas |

Incidencias de exploración detalladas en los anexos. El primer ensayo concurrente dio rc 1 por exigir al auxiliar que ninguna tarea posterior se intercalara en la primera tanda. Se corrigió esa aserción del auxiliar y se repitió. No se cambió el producto. Las consultas de rutas ausentes y la expansión incorrecta de una variable se repitieron con las rutas o expresión correctas.

Siguiente paso: el autor debe corregir los hallazgos, aportar las comprobaciones pendientes o delimitar lo no acreditado y pedir la verificación D33 antes de avanzar la marca.
