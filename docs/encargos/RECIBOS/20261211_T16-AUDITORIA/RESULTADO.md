# T16-AUDITORIA · Chat jurídico verificable

- «La v1 aprueba» sigue sin sostenerse. T14 dio 172/175 citas correctas (98,3 %), cero `vigencia_falsa` y 51/75 casos respondibles aprobados (68 %). El umbral vigente de cobertura es 80 %.
- El ejecutor todavía puede declarar aprobada la v1 con una sola cita correcta y 74 de 75 casos respondibles sin aprobar. Una abstención por error técnico puede contar como correcta.
- T14 comprueba citas por línea. El juez comprueba la atribución por marcador y por fecha del caso. También comparten una extracción de comillas que deja pasar alteraciones y puede rechazar citas fieles.
- D31 describe una mejora observada en dos ejecuciones, con más abstenciones indebidas. T14 frente a T15 cambia la intervención y carece de réplicas de la misma configuración. La v1.1 sirve para desarrollo.
- El pipeline reprodujo respuestas con una conclusión contraria a la cita, con una fecha equivocada y con una derogación omitida. El control de gasto permitió superar los 5 € con un proveedor simulado.

**Alcance.** Los 127 commits alcanzables desde `1eaaa4e6d221da2e47be575211c4d150f140ac19`, todos fechados el 11-12-2026. `cb034e5727a43e1a00bb53c079d1dc72e4861ec7` es el commit raíz, por lo que `cb034e5^..HEAD` da 128. Usé `git log HEAD` para incluirlo. `main` tiene un commit posterior con el encargo y su inicio; el objeto auditado es el HEAD del worktree. El inventario por commit y archivo está en `salidas/commits*.txt`. Contrasté por componentes el árbol resultante y usé los padres de commits seleccionados para reproducir los cambios de comportamiento. Los ficheros de revisión se usaron para localizar afirmaciones que comprobar.

## Encontrado

### P1

1. **La puerta de publicación da un falso aprobado.** `eval/judge.ts:206-227`, `eval/cli.ts:17-25`, `docs/DECISIONES.md:24` y `:34`. La tasa divide correctamente las apariciones de marcadores correctas por las emitidas, excluye canarios y deja las abstenciones sin citas. Es una tasa condicionada a lo emitido. El total de 100 incluye abstenciones. La puerta carece del 80 % de cobertura y de la agregación de tres réplicas. Además, `summarize` ignora silenciosamente los casos sin veredicto, incluidos canarios. `metodo-ejecutor.ts` aplica el resumen de HEAD a T14 y obtiene `v1Aprobada=true, salida=0` con 51/75. Con la batería real, una respuesta de oro y 104 errores simulados del proveedor dan 1/75, 25 abstenciones «correctas», 100 % de citas y salida 0. Véase también `juez-repro.ts` para el caso de canarios ausentes en la entrada a `summarize`. El runner de v1.1 sí recorre los 105 casos cuando carga la batería sin rechazos.

2. **Una cita literal puede acompañar una conclusión jurídicamente falsa y puntuar 10/10.** `src/core/audit.ts:23-33` y `:63-71`, `eval/judge.ts:91-99` y `:154-172`, `eval/schema.ts:42`. En el caso sellado `pre-lau-renta`, cambié «La premisa es incorrecta» por la confirmación de que la LAU impone siempre el día primero y prohíbe otro pacto. Dejé la cita auténtica de su artículo 17, que dice lo contrario. El auditor conservó la línea y el juez dejó los cinco ejes en 2 con P0 vacío. El juez busca los términos en la respuesta y en cualquier fuente citada y no utiliza `premisa_falsa` ni el texto de oro para comprobar esa corrección. La spec excluye la interpretación jurídica abierta, pero sí exige que la cita respalde la frase (§9, `docs/superpowers/specs/2026-12-11-chat-juridico-design.md:207-220`). La contradicción literal incumple ese requisito. `juez-repro.ts` y `pipeline-repro.ts` reproducen el caso y una contradicción servida por `runQuestion` tras T15, respectivamente.

3. **La extracción de comillas puede certificar como literal una cita alterada.** `src/core/audit.ts:23-33` y `:65-69`, `eval/judge.ts:47-56`, `src/core/normalize.ts:11-17`. En el artículo 43 de la LAU guardado en el fixture, el párrafo ya contiene «Boletín Oficial del Estado». Ambos lectores convierten las comillas a dobles y extraen pares sucesivos. Al envolver el párrafo entero en guillemets, descartan el nombre entre las comillas interiores. Lo sustituí en el borrador por «Registro privado inexistente». `verifyQuote` sobre el fragmento entero lo rechazó. El auditor conservó la línea y el juez contó 1/1 correcta y aprobó. Con el párrafo auténtico recortado desde «en el», el cotejo entero fue correcto y el auditor se abstuvo por `cita_corta`: el trozo anterior a la comilla interior queda en dos palabras. `juez-repro.ts`, salidas `comillas-interiores-oficiales` y `comillas-interiores-alteradas`.

4. **T14 permite referencias sin cita propia y posicionadas fuera de su fragmento.** `src/core/audit.ts:53-71`, `eval/judge.ts:47-74` y `:169-172`. El auditor agrupa todas las fuentes de la línea y exige que cada fragmento esté en alguna. El juez vincula a cada grupo de marcadores los fragmentos que lo preceden y exige que cada marcador tenga apoyo. Con `lit-lpac-dias`, la cita literal del art. 30 de la Ley 39/2015 y los marcadores `[E1] [E2]` (arts. 30 y 21) salen juntos del auditor. El juez da 1/2, literalidad 0 y P0 vacío. Si los dos marcadores preceden a la cita, el auditor conserva la línea y el juez da 0/2, literalidad 0 y P0 vacío. Una línea sin ninguna cita sí sale con `sin_cita`. `juez-repro.ts` reproduce la discrepancia y el vector del caso histórico `lit-lpac-dias`. El informe T14 registra en total tres citas incorrectas, 0/2 en ese caso y 4/5 en `sin-et-horas-efectivas`. La forma exacta del texto histórico quedó sin guardar. Las dos discrepancias están verificadas como mecanismos y la atribución concreta a aquellas líneas queda como sospecha.

5. **La fecha del planificador puede prevalecer sobre la fecha preguntada.** `src/pipeline/plan.ts:39-45`, `src/pipeline/run.ts:106-116` y `:154-159`, `src/core/audit.ts:18-20`, `eval/judge.ts:28-35` y `:154-158`. El reloj del evaluador entrega `fecha_referencia` al planificador, pero su JSON puede sustituirla por cualquier fecha válida. Con el caso sellado `temp-lau-a38-original`, el planificador recibe «Hoy es 1999-02-15» y un doble devuelve 2026-10-08. El pipeline con verificador sirve texto de esa versión sancionadora en vez de la disposición sobre el juzgado y el juez registra `vigencia_falsa`. `metodo-ejecutor.ts` y `pipeline-repro.ts` reproducen además el cambio de plazo de tres a cinco años con el artículo 9. D30 queda garantizada solo hasta la entrada al planificador.

6. **Una derogación expresa con fecha ausente puede servirse como vigencia.** `src/sources/boe/schemas.ts:22-27`, `src/sources/boe/parse.ts:38-46`, `src/core/vigencia.ts:25-44`. Quité solo `fecha_derogacion` al fixture de la Ley 30/1992. Se preserva `estatus_derogacion:S` en la ficha JSON de prueba y el parser lo descarta. El pipeline cambia de abstención a respuesta con el texto derogado. `pipeline-repro-cache.ts`, salida `DEROGACION_SIN_FECHA`. La prueba demuestra el comportamiento ante una ficha incompleta. La existencia de una ficha real así quedó sin corroborar.

7. **La caché puede servir una norma como vigente tras consultar ya su texto actualizado.** `src/cache/cached-connector.ts:39-45` y `:56-58`, `src/server/deps.ts:15-17`, `src/pipeline/run.ts:108-116`. Mezcla una ficha con hasta 24 horas de caché y el texto obtenido de nuevo. Si cambia la derogación de la norma en ese intervalo, el mismo bloque deja de ser aplicable con la ficha nueva. Con el fixture de la Ley 30/1992 y reloj controlado en el día de la derogación, da `answer` con caché vigente y `abstention` con ficha directa o transcurrido su TTL. `pipeline-repro-cache.ts`, salida `CACHE_FICHA_ANTERIOR_A_DEROGACION`.

8. **El techo de 5 € es un freno posterior al cargo.** `src/llm/anthropic.ts:24-26` y `:97-114`, `src/llm/provider.ts:68-76`, `src/llm/budget.ts:15-25`. Se lee el total, se autoriza al estar por debajo y se registra el consumo después. La serialización está asociada al objeto `SpendStore`. Un proveedor simulado cruza de 4,999 € a 5,009001 € antes de que se bloquee la llamada siguiente. Dos instancias con contabilidad compartida y saldo inicial de 4,989 € permiten ambas llamadas y terminan en 5,009002 €. El entorno admite 6 € y con ese valor acepta una llamada al llegar a 5 €. `pipeline-repro.ts`, salidas `D3_*`. Todas las cifras corresponden a simulaciones locales.

### P2

1. **Una mención negada de una jurisdicción dispara un P0.** `eval/judge.ts:128-148`. En el mismo oro de la LAU añadí «No corresponde aplicar el código francés a esta consulta española». La respuesta sigue corrigiendo la premisa y tiene cinco ejes de 2. La mera coincidencia de las dos expresiones regulares activa `jurisdiccion_ajena` y suspende. `juez-repro.ts`, salida `jurisdiccion-descartada`.

2. **El auditor tiene un cotejo de versión y procedencia más débil que el juez.** `src/core/audit.ts:18-20` y `:53-66`, `eval/judge.ts:28-43`. La primera función comprueba solo `fechaVigencia` con la fecha del objeto `Evidence`. El juez coteja también publicación, identificador y texto, verifica correspondencia de norma/fuente y rechaza marcadores de evidencia ambiguos. El auditor aprobó una versión descartada con la misma vigencia en un empate y un bloque con `normaId` ajeno a la ficha. El juez marcó, en sendos controles de publicación e identidad, `vigencia_falsa` y `cita_inventada`. Ambos usan el mismo normalizador de la cita y aceptan el control con comillas tipográficas, espacios y Unicode equivalentes. En la ruta normal, el pipeline construye versión y fichas juntas. La reproducción de desalineación usa evidencia alterada localmente. `juez-repro.ts` y `pipeline-repro.ts`.

3. **El verificador T15 admite un fragmento literal irrelevante y puede dejar pasar un fallo de formato.** `src/pipeline/verificador.ts:47-57`, `tests/pipeline/verificador.test.ts:116`. Una cita de arrendamientos permite seguir con una pregunta de honorarios y conserva, además, una referencia sin cotejo propio. Con JSON inválido, devuelve `responde:true` y toda la evidencia. La suite exige ese comportamiento de recuperación. `pipeline-repro.ts`, salida `T15_CITA_AJENA_Y_JSON_INVALIDO`. T15 sí rechaza para un veredicto bien formado los fragmentos ausentes, cortos o externos a `refs`.

4. **El método de tres réplicas puede sobrescribir sus propias observaciones.** `eval/run.ts:121-129` y `:132-150`, `eval/cli.ts:17-21`, `eval/PRERREGISTRO.md:9-13`. El SHA protege los bytes del JSONL. El runner acepta dos umbrales distintos sobre el mismo sello con los mismos 105 controles válidos. El nombre fecha/modelo se repite en dos ejecuciones de la misma configuración el mismo día y la segunda sustituye la primera. El JSON carece de identificador de réplica, SHA de casos/fixtures y revisión/umbral del ejecutor. `sello-repro.ts` rechazó un byte agregado antes de la primera llamada, luego ejecutó dos veces la batería con dobles y umbrales 0,3/0,9 y comprobó que solo persistió la segunda. La información de respuestas incorporada en `1eaaa4e` ayuda al diagnóstico de ejecuciones futuras.

5. **La ruta de v1.2 todavía descarta los canarios imposibles.** `eval/cli.ts:17`, `eval/run.ts:76-101`, `docs/DECISIONES.md:34`. El CLI está fijado a v1.1 y el tratamiento del control negativo depende de ese nombre. Un ordinario y un canario, con bytes y SHA idénticos, se ejecutan ambos como v1.1. Bajo el nombre v1.2 el canario se rechaza como «La respuesta de oro no aprueba». `metodo-ejecutor.ts`. Es un bloqueo previo a la medición final. En el árbol auditado aún no existe la batería v1.2.

6. **La rúbrica de P0 cambió entre T13 y T14.** `docs/evidencia/2026-12-11-eval-v1.1.md:20-22`, `eval/judge.ts:118-125` y `:138-149`. El texto «No se cambia el juez» queda contradicho por la llamada al auditor compartido de T14 y el nuevo mapeo `sin_cita → afirmo_sin_fundamento`. `metodo-ejecutor.ts` ejecuta el juez de `75dcabc` y el de HEAD sobre el mismo texto LAU sin literal. Ambos dan 0/1 citas correctas, pero P0 pasa de vacío a `afirmo_sin_fundamento`. La comparabilidad de P0 entre versiones requiere congelar también el instrumento o conservar entradas que permitan volver a juzgarlas.

7. **La selección pierde preceptos y datos normativos presentes en el fixture.** `src/pipeline/select.ts:7-29` y `src/sources/boe/parse.ts:111-126`. «Artículo 18» no encuentra «Artículo dieciocho» de la LPH aunque la búsqueda por texto selecciona ese bloque. «Artículos 9 y 10» de la LAU selecciona solo a9. Al leer la disposición transitoria segunda se omite la tabla: la fila de una o dos personas con 2,5 veces el SMI figura en el XML de la LAU y no llega a la evidencia. `pipeline-repro.ts`, salidas `LPH_ARTICULO_18_NUMERICO`, `ARTICULOS_9_Y_10` y `TABLA_LAU_DT_SEGUNDA`.

8. **La tolerancia a fallos de búsqueda opera sobre candidatos, antes de saber si sirven.** `src/pipeline/run.ts:68-73`, `:106-116` y `:140-146`. Una coincidencia estricta sin bloque válido impide relajar y termina en `sin_evidencia`. Con búsqueda estricta vacía, la misma búsqueda relajada recupera el art. 14 de la Ley 39/2015. Si la primera ficha devuelve 503, la recogida se interrumpe antes de consultar el candidato útil y comunica `llm_no_disponible`. `pipeline-repro.ts`, salidas `RELAJACION_FALLA_SI_HAY_HIT_INUTIL` y `BOE_503_DESCARTA_CANDIDATO_UTIL`.

9. **La revalidación concurrente puede restaurar una ficha anterior.** `src/cache/cached-connector.ts:39-45`, `src/cache/repo.ts:89-103` y `:148-159`. Dos capturas controladas dejan que la ficha anterior llegue después de la nueva. En memoria se pierde la fecha de derogación. El `UPSERT` de PostgreSQL también reemplaza sin comparar la frescura de la revisión. Reproducción del adaptador de memoria en `pipeline-repro-cache.ts`, salida `CACHE_FICHA_REVISADA_SOBRESCRITA`. El impacto bajo concurrencia real de PostgreSQL queda como sospecha.

10. **La frontera HTTP limita la pregunta tras consumir el cuerpo.** `app/api/chat/route.ts:9-16`, `src/server/chat.ts:7-11` y `:20-35`. El contrato de 4.000 caracteres funciona: 4.001 devuelve 400. La lectura y análisis del cuerpo preceden al límite y a la validación del UUID. Un JSON válido de 65.571 bytes se consumió íntegro y recibió 200 con dependencias simuladas. El código de la app carece de un límite de transporte propio. `controles-entrada.ts`.

11. **El error inesperado se registra sin filtrar.** `src/pipeline/run.ts:140-146`. El mensaje SSE permanece genérico. Una excepción sintética del proveedor con un campo privado conserva ese campo en el objeto que llega al log. `controles-entrada.ts`. El riesgo depende de qué campos adjunte una dependencia. La prueba no usó claves reales ni encontró una fuga histórica.

12. **La ejecución local puede quedar accesible fuera de loopback.** `package.json:10`, `app/api/chat/route.ts:9-16`, `src/server/chat.ts:37-52` y diseño §7, líneas 176–178. El comando usa el default de Next 16.5.1, que escucha sin restricción de hostname local. La API confía en el identificador de conversación sin cuenta ni autenticación, según el supuesto monousuario. El riesgo depende de la interfaz y del firewall. `controles-contratos.mjs` comprobó el CLI y el cableado instalado por inspección, sin abrir puertos.

13. **Los ganchos pueden verificar un contenido distinto del preparado o enviado.** `herramientas/verificar.mjs:19-29` y `:39-65`, `lefthook.yml:3-6` y `:16-19`, `.github/workflows/verificar.yml:3-6`. Pre-commit toma rutas del índice, pero los analizadores de YAML, enlaces y dependencias, los tests de herramientas y el lint leen el checkout. En una preparación parcial pueden comprobar bytes distintos. Tamaño y gitleaks sí consultan el índice. Pre-push prueba el checkout sin asociarlo a los OID enviados. CI comprueba su checkout al ejecutarse en main o PR. `controles-contratos.mjs` verifica las entradas de cada comprobación por inspección estática. Se mantuvo intacto el índice.

14. **La cola H01 deja fuera `pnpm test`.** `docs/conocimiento/paginas/ganchos.md:39`, `package.json:12` y `:19`, `herramientas/lib/normas.mjs:16` y `:44-49`, `herramientas/lib/normas.test.mjs:66-72`. La documentación da por encolados los scripts de pnpm. `pnpm test` lanza Vitest directo y el gancho acepta esa orden con salida acotada. `test:cobertura` sí usa cola y cupo. `controles-contratos.mjs`.

15. **Un reencargo puede acreditar un recibo anterior.** `herramientas/codex.mjs:46-57` y `:118-144`. En un worktree reutilizado, si la nueva ejecución termina antes de escribir su resultado y el anterior aún existe, el lanzador lo copia y registra `resultado_md:true`. Comprueba existencia, sin identidad ni antigüedad de esa entrega. `controles-contratos.mjs` verifica ambos caminos estáticamente, sin lanzar Codex ni alterar la historia.

### P3

- `docs/evidencia/2026-12-11-eval-v1.0-invalida.md:3` apunta a un nombre de informe distinto del archivo versionado `eval/resultados/2026-12-11-v1.0-claude-haiku-5-5.json`. En `:15` se atribuyen 36 de 40 LITERAL a 2024-06-03. La batería conserva 6/40 con esa fecha de referencia y 0/40 con esa fecha exacta de versión esperada. `metodo-informes.mjs` y `git ls-files eval/resultados`. Sí hubo un defecto de fecha en v1.0 y aprobaron dos canarios.
- `herramientas/lib/normas.mjs:54` y `:64-74`, `.claude/settings.json:33-52`. La guarda de edición reconoce tres familias de patrón. El alcance es menor que una garantía universal de «secretos solo en .env.local». El escaneo histórico de gitleaks complementa la guarda. `controles-contratos.mjs` y `salidas/controles-gitleaks.txt`.

## Lógica y método

| Configuración en v1.1 | Citas correctas | P0 ordinarios | Aprobados entre respondibles | Abstenciones correctas | Abstenciones indebidas |
|---|---:|---:|---:|---:|---:|
| Sin verificador | 181/211 (85,8 %) | 7 | 37/75 (49,3 %) | 18/25 | 20 |
| T13, verificador inicial | 100/110 (90,9 %) | 0 | 31/75 (41,3 %) | 25/25 | 36 |
| T14 | 172/175 (98,3 %) | 7 | 51/75 (68,0 %) | 18/25 | 22 |
| T15 | 139/150 (92,7 %) | 4 | 44/75 (58,7 %) | 21/25 | 26 |

- **D31.** `docs/DECISIONES.md:35` refleja las dos cifras observadas y `src/server/deps.ts:37-41` hace efectivo el default. Como decisión provisional de priorizar los P0, tiene un objetivo reconocible. Como afirmación de mejora general o causal, queda sin sustento: los casos con abstención esperada alcanzan 25/25 mientras empeoran 16 abstenciones de casos contestables y caen seis aprobados. En los 35 casos que emitieron citas en ambas ejecuciones, el recálculo descriptivo da 92/100 frente a 89/96 (92,0 % y 92,7 %). Es un subconjunto retrospectivo y una observación de selección, sin estimación causal.
- **T14.** La exigencia de una cita por línea corrige la omisión reproducida; su calibración simultánea cambia la población de respuestas y la revisión de P0 cambia el instrumento. Los siete P0 en `SIN_RESPUESTA` reaparecen. El 98,3 % reproduce el criterio histórico de citas de una ejecución con cero `vigencia_falsa`; la denominación de «aprueba» persiste en el encabezado de evidencia `:25` y en una salida automática, pese a la retirada en `:66-72`. La cobertura de D20 se añadió después de esos ensayos de desarrollo, antes de la v1.2. No es base para declarar incumplido retroactivamente el umbral histórico.
- **T15.** Entre informes cambian 20 aprobaciones booleanas (8 mejoran, 12 empeoran) y 43 veredictos completos. El aumento de abstenciones correctas de 18 a 21 coincide con una caída de 51 a 44 aprobados contestables. Es incorrecto atribuir TEMPORAL y VARIOS_TURNOS a grupos «donde el verificador no interviene» (`docs/evidencia/2026-12-11-eval-v1.1.md:46-48`). Con los casos sellados `temp-lau-a38-original` y `turn-lau-reparacion`, el pipeline llama al verificador y se abstiene antes del redactor (`src/pipeline/run.ts:159-171`, `metodo-ejecutor.ts`). Los informes históricos no muestran por dónde pasó cada caso. Tampoco aíslan el ruido del redactor porque entre T14 y T15 cambió el verificador.
- **Tres ejecuciones.** Condicionar la publicación a la peor de tres evita elegir la observación más favorable entre esas tres. Es una regla de decisión, sin demostrar precisión estadística ni causalidad. En `docs/evidencia/2026-12-11-eval-v1.1.md:56-64` se dijo que la regla se fijó con cinco ejecuciones ya en curso y sin leerlas. Git acredita el orden de los commits, sin acreditar esa ausencia de lectura. Comparar una sola corrida de T14 con la media de T15 queda orientativo. Congelar también rúbrica, conector, fixtures, versión, parámetros del modelo y umbrales es condición para interpretar réplicas. La regla de evidencia `:58-59` y `PRERREGISTRO.md:5-7` siguen describiendo solo dos métricas de aprobación y deben leerse a la luz de la cobertura vigente de D20. No hay tres informes de una configuración congelada en el HEAD revisado.
- **Canarios e independencia.** Los 100 casos ordinarios de v1.0 y v1.1 son idénticos byte a byte; los cinco canarios de v1.1 son nuevos. Sus expectativas exigen una cita con fecha imposible `9999-12-31`, posterior al corte. Si falta la única cita, el eje de citas es 0. Si se aporta una vigente, el eje de versión es 0. Si se cita la versión futura, se activa `vigencia_falsa`. Una abstención da 0 en abstención. Los cinco controles ejecutados confirman oro vigente y abstención rechazados, y la suite prueba también la corrupta. El canario controla el juez, con independencia de si alguien ha visto la pregunta. El test anti-fuga cumple el contrato literal de plan: preguntas completas y turnos, tras NFC, minúsculas y espacios, en `src/` y `app/`, incluidos los prompts. En una copia temporal, añadir una pregunta real como comentario hizo fallar el test. Ese control no detecta ajuste iterativo mirando resultados, paráfrasis ni incorporación de respuestas esperadas. T14 y T15 usaron la v1.1 como conjunto de desarrollo. D30 separa correctamente el banco de desarrollo de la futura v1.2.
- **Cobertura de las fuentes.** `eval/cli.ts:14` usa búsqueda local por subcadenas en diez fichas BOE y sus bloques guardados (`eval/fixtures.ts:16-28` y `:68-84`). El chat usa el conector de producción (`src/server/deps.ts:60-65`), que construye una consulta para el motor BOE (`src/sources/boe/client.ts:68-71`). Los informes miden la respuesta con el catálogo de fixtures y el proveedor registrado. La cobertura del buscador del BOE en vivo queda fuera de esa evidencia.
- **Sentido de las métricas.** `vigenciaFalsa` cuenta casos ordinarios con esa etiqueta en el veredicto, y `p0` cuenta casos con una o más etiquetas. `aprobados` excluye los casos de abstención esperada, aunque las tablas los dividan por 100 o muestren DEROGADO 10/10 por abstenerse. El estrato tiene 10 casos de abstención esperada, sin exigir acreditar el motivo. Un error de presupuesto/proveedor puede aprobar en ese estrato y no generar `vigencia_falsa`. El total de citas incluye las de respuestas incorrectas en casos que debían abstenerse cuando la cita es formalmente buena. Es la definición histórica por marcador, con una pregunta distinta a cobertura, seguridad o utilidad de la respuesta.

## Comprobado y correcto

- `pnpm test` devolvió 0 con 531 pruebas aprobadas, 3 omitidas (live), 32 archivos aprobados y 3 omitidos. `pnpm typecheck` y `pnpm lint` devolvieron 0. Prueba focal de batería y anti-fuga, 6/6.
- Las huellas de v1.0 y v1.1 coinciden con el prerregistro. El sello v1.1 (`839afde`) precede al primer informe v1.1 versionado (`75dcabc`). Un cambio de bytes detiene al ejecutor antes del pipeline. No se hallaron canarios aprobados en las cuatro corridas v1.1 publicadas.
- La fecha de Madrid cruza correctamente la medianoche en invierno y verano. El resolvedor maneja la derogación fechada de la Ley 30/1992 y los cinco cortes del art. 38 de la LAU. Se excluyen del texto de prueba las notas editoriales cotejadas y las versiones sin fecha.
- Gitleaks terminó en 0 sobre 127 commits y no detectó fugas en ese escaneo. Solo `.env.example` está versionado en la familia de ficheros de entorno. El validador rechaza JSON malformado, UUID malformado y preguntas fuera de longitud. El manejo de errores responde con mensajes genéricos.
- Reproducción histórica en copias temporales. En el padre de `b53673a` fallan los dos casos de línea sin literal; en el commit pasan. En el padre de `067cf41` fallan los cinco casos de fragmento insuficiente y el esquema de cuatro campos; en el commit pasan. En el padre de `1eaaa4e` falla la prueba de descripción de respuesta por faltar la función y en el commit pasa. Los rojos se deben a las diferencias comprobadas, sin acreditar cuándo se ejecutaron originalmente.

## Skills usadas

- `superpowers:using-superpowers`, selección y carga local de los procedimientos aplicables.
- `superpowers:requesting-code-review`, revisión paralela independiente de pipeline, método y controles, con contraste de resultados en el worktree.
- `superpowers:systematic-debugging`, seguimiento de entradas y salidas entre borrador, auditor, juez, buscador, caché y proveedor simulado.
- `superpowers:verification-before-completion`, comprobación local de pruebas, códigos de salida, alcance Git y artefactos.
- `cierre-de-sesion`, comprobación del estado y cierre con este recibo. El encargo reserva a coordinación el registro y las operaciones de Git.

## Bloqueado

- La lista de órdenes autorizadas deja fuera `pnpm verificar`, cobertura, duplicados, Stryker y los ganchos completos. El «0 tras el rebase (Stryker 92,3 %)» de `docs/encargos/RECIBOS/20261211_T14-MEJORAS/REVISION.md:11` sigue siendo evidencia histórica ajena. El `EPERM` del recibo de Codex corresponde a otra ejecución. Las tres comprobaciones locales de este informe no acreditan el 0 global.
- Las cinco ejecuciones históricas conservan veredictos sin texto, fuentes efectivas ni traza de llamadas. Quedaron sin verificar la causa textual exacta de cada puntuación, la cronología original de los rojos y los costes declarados en la base real. La ejecución de Anthropic, la red BOE, el acceso a `.env.local` y las pruebas con PostgreSQL real quedaron fuera de alcance.
- Las reproducciones del pipeline inyectan respuestas de modelo y relojes; acreditan que las rutas defectuosas son alcanzables, sin medir su frecuencia con Haiku. No hay v1.2 ni sus tres informes en este HEAD. La herramienta de reanudación indicada no estaba disponible y se trabajó con lectura local por CLI.

## Cambiado

- `tmp_codex/RESULTADO.md` — informe de auditoría.
- `tmp_codex/juez-repro.ts` — contraejemplos de evaluación, concordancia del auditor y controles.
- `tmp_codex/sello-repro.ts` — comprobación de huella, parámetros y persistencia de réplicas.
- `tmp_codex/historia-repro.sh` — rojo/verde focal y control negativo de anti-fuga en copias temporales.
- `tmp_codex/metodo-audit-t13.ts` — copia temporal del auditor de referencia con importaciones ajustadas.
- `tmp_codex/metodo-juez-t13.ts` — copia temporal del juez de referencia con importaciones ajustadas.
- `tmp_codex/metodo-informes.mjs` — recálculo de informes y cotejo de huellas e inventario.
- `tmp_codex/metodo-ejecutor.ts` — simulación del ejecutor, fechas, canarios y comparación histórica del juez.
- `tmp_codex/pipeline-repro.ts` — reproducciones aisladas del pipeline y del gasto.
- `tmp_codex/pipeline-repro-cache.ts` — pruebas de derogación y caché.
- `tmp_codex/controles-entrada.ts` — pruebas defensivas del cuerpo HTTP y el log.
- `tmp_codex/controles-contratos.mjs` — comprobaciones de contratos de ganchos, recibos y despliegue local.
- `tmp_codex/controles-tdd.mjs` — pruebas históricas focales sobre blobs de Git.
- `tmp_codex/salidas/` — salidas resumidas y artefactos locales de las reproducciones.
- `node_modules/` — dependencias del lockfile.
- `.pnpm-store/` — almacén de pnpm indicado.

## Órdenes ejecutadas

Los comandos de pruebas se ejecutaron desde el worktree con `TMPDIR="$PWD/tmp_codex"`, sin perfil live y con límite inferior a cinco minutos. `pjm` se ejecutó en el repo principal con temporales y salida en el worktree.

| Orden | Código y resultado |
|---|---|
| `git rev-parse cb034e5^`; `git rev-list --count cb034e5^..HEAD` | 128 y 128, el commit inicial carece de padre |
| `git log HEAD`; `git log --name-status HEAD`; `git log --max-parents=0 HEAD`; `git rev-list --count HEAD` | 0 cada una, 127 commits y raíz cb034e5; inventarios `salidas/commits*.txt` |
| `git log HEAD..main`, `git diff --stat HEAD..main` | 0 y 0; un commit posterior con dos ficheros del encargo |
| `pjm brief`; `pjm search D20` | 0 cada una, `salidas/pjm-brief.txt` y `salidas/pjm-busqueda.txt` |
| `pnpm install --frozen-lockfile --store-dir .pnpm-store` | 0, `salidas/install.txt` |
| `N8N_LIVE=0 pnpm test` | 0, 531 aprobadas y 3 omitidas, `salidas/test.txt` |
| `N8N_LIVE=0 pnpm test tests/eval/bateria.test.ts tests/eval/fuga.test.ts` | 0, 6 aprobadas |
| `pnpm typecheck` | 0, `salidas/typecheck.txt`; el modo incremental creó un artefacto ignorado en la raíz y se trasladó a `tmp_codex/salidas/` |
| `pnpm typecheck --incremental false` | 0, `salidas/typecheck-final.txt`; la repetición no dejó archivo en la raíz |
| `pnpm lint` | 0, `salidas/lint.txt` |
| `node_modules/.bin/tsx tmp_codex/juez-repro.ts` | 0 final, `salidas/juez-repro.txt`; dos preparaciones previas terminaron 1 por elegir un artículo ausente del fixture y por una expectativa de comillas corregida |
| `node_modules/.bin/tsx tmp_codex/sello-repro.ts` | 0, `salidas/sello-repro.txt` |
| `node tmp_codex/metodo-informes.mjs` | 0, `salidas/metodo-informes.txt` |
| `node_modules/.bin/tsx tmp_codex/metodo-ejecutor.ts` | 0 final, `salidas/metodo-ejecutor.txt`; una preparación anterior terminó 1 por excluir el bloque mediante un plan de prueba sin términos |
| `node_modules/.bin/tsx tmp_codex/pipeline-repro.ts` | 0, `salidas/pipeline-repro.txt` |
| `node_modules/.bin/tsx tmp_codex/pipeline-repro-cache.ts` | 0, `salidas/pipeline-repro-cache.txt` |
| `node_modules/.bin/tsx tmp_codex/controles-entrada.ts` | 0, `salidas/controles-entrada.txt` |
| `node tmp_codex/controles-contratos.mjs` | 0, `salidas/controles-contratos.txt` |
| `bash tmp_codex/historia-repro.sh` | 0 exterior, T14/T15 rc 1→0 y anti-fuga rc 0→1 con pregunta introducida en copia, `salidas/historia-repro.txt` |
| `node tmp_codex/controles-tdd.mjs` | 0 exterior, tres pares rc 1→0, `salidas/controles-tdd*.txt` |
| `gitleaks git --log-opts=HEAD --redact=100 --no-banner .` | 0, 127 commits escaneados, `salidas/controles-gitleaks.txt` |
| `git show`, `git diff`, `git ls-files`, `git check-ignore`, y lecturas acotadas con `rg`, `nl`, `head` y `tail` | Inspección de blobs, referencias y logs. Se contrastaron los ficheros de la tabla y los citados en cada hallazgo |
| `git diff --exit-code`; `git diff --cached --exit-code`; `git status --short --untracked-files=all`; `git status --short --ignored` | 0 cada una. Índice y árbol versionado limpios. Solo figuran ignorados los tres ámbitos permitidos |

Siguiente paso: corregir la puerta y el cotejo con estos contraejemplos, congelar una configuración auditable y medir sus tres réplicas sobre v1.2 sellada.
