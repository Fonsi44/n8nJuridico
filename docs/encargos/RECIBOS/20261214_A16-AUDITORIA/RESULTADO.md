# A16-AUDITORIA · Dictamen independiente D33

**Sin P1 atribuibles a los cambios auditados. Hay 3 P2 y 5 P3 nuevos.** Se mantienen además los 4 P2 y el P3 de A15 (#0070–#0074). En conjunto, **0 P1, 7 P2 y 6 P3**. Los P1 que motivaron devoluciones de trabajo de Codex no son defectos nuevos de la decisión de devolverlo.

**La marca puede avanzar por el criterio de D33** (docs/DECISIONES.md:35) tras la revisión del coordinador. No la he movido. Corresponde a coordinación asignar las incidencias nuevas a Claude, conservar las cinco existentes sin duplicarlas y pedir a otro auditor que verifique cada reparación. Evitaría el cierre automático de worktrees hasta cotejar la identidad de cada árbol por A16-01.

Base excluida `8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5`. Punta incluida y HEAD local `8eb6fd2fd8d0335d78837afcff308cc4c380d545`. El historial contiene 88 commits. El selector D33 devuelve exactamente los 54 solicitados y excluye 34. En los dos mixtos limité el diff y el juicio a la ruta indicada. Las referencias sin otro SHA corresponden a la punta.

## Skills usadas

- `superpowers:using-superpowers` para identificar las guías aplicables. Comprobé la cabecera de `encargo-codex`, reservada a quien prepara encargos. No apliqué sus operaciones de lanzamiento, integración ni cierre.
- `superpowers:requesting-code-review` para la segunda lectura independiente de 35e587e y 48d4ba7. Contrasté sus pruebas con los fuentes, repetí los dobles y cotejé los códigos de A15 antes de clasificar.
- `superpowers:verification-before-completion` para repetir las pruebas, verificar códigos, contar omisiones y distinguir evidencia histórica, simulaciones y observaciones locales. No corresponde rojo de implementación en una auditoría de solo lectura.

## Bloqueado

- Ningún bloqueo para el dictamen del rango. Sin dependencias instaladas en la raíz ni en web. No ejecuté Vitest web, compilación, Playwright, Stryker ni verificación global. Las cifras de esos procesos proceden de recibos históricos. No instalé paquetes ni usé bases, APIs, sesiones de proveedor, credenciales, correo o red.
- Sin salir del árbol no se puede cotejar el servicio instalado del BOE, el primer disparo tras la recarga, las consolas de Google y Entra, el correo de SGNTJ, la confianza de los ganchos en otras rutas ni los originales externos de H07. No afirmo que se ejecutara un gancho de proyecto en Claude, que se perdieran datos o que el equipo entrara en suspensión real.
- Las vueltas A–D de F2 quedan **sin acreditar por completo**. En `salidas/vueltas.txt` constan encargos y META hasta C, revisiones hasta B y ninguna D de esas dos familias. REFERENCIASC figura con salida 143 y vencimiento. No infiero que no hubiera trabajo fuera de Git. La retirada está justificada por las devoluciones visibles aunque no pueda contar cuatro vueltas.
- Los permisos de reutilización, el saldo económico y la eficacia de las variantes requieren sus propias comprobaciones. No se ha abierto material ciego ni aprobado gasto, publicación o despliegue.

## Cambiado

- `tmp_codex/RESULTADO.md` — este dictamen.
- `tmp_codex/salidas/` — evidencias locales ignoradas. El inventario por archivo está en `inventario.txt`. Incluye los 54 diffs, registros, sondas, listas de migraciones simuladas y resultados. Sin cambios en producto, configuración, documentación versionada, índice, ramas, marca o projectmem.

## Encontrado

### Hallazgos nuevos

Órdenes desde la raíz con `export TMPDIR="$PWD/tmp_codex" S=tmp_codex/salidas`. Las sondas muestran la observación incluso cuando el proceso de ensayo acaba con 0. Las líneas de salida indicadas están en `$S`. Responsable propuesto en todos los casos, Claude como autor, con seguimiento del coordinador.

**A16-01 · P2 · Se puede retirar un worktree distinto del revisado.** 48d4ba7, `herramientas/codex.mjs:46-50,141-150,270-278,329-334`, `herramientas/lib/codex.mjs:341-342` en `auditoriasPorCerrar`. Se selecciona un recibo por revisión y rama fusionada, se conserva solo la tarjeta y se vuelve a buscar el recibo más reciente. Además, el cierre usa la ruta guardada sin verificar la rama actual ni el bloqueo de lanzamiento. `bash -e "$S/rev-pruebas.sh"` → rc 0, `replica.txt:10-12`. Con dos recibos de A15 y solo el antiguo revisado se solicitan `worktree remove /nueva` y `branch -d codex/nueva`. Con rama cambiada o lanzamiento activo, se solicita retirar `/a15`. Los dobles anotaron las órdenes, sin ejecutarlas. Que Git rechace cambios versionados no protege el trabajo ignorado de `.gitignore:10`. Conservar la identidad del recibo y comprobar ruta, rama y actividad inmediatamente antes del cierre.

**A16-02 · P2 · La cola permite llegar a la medición sin preparar el juez.** 86a6afb/5784b15, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:47-52,163-164`, `herramientas/tarjetas.json:29,168,171`, `herramientas/lib/tarjetas.mjs:128-130`. F6-V12 incluye el razonamiento de F0-BATERIAS con juez calibrado, pero F0-BATERIAS no figura entre sus antecesoras directas ni indirectas. `GIT_DIR=/nonexistent node "$S/pruebas.mjs"` → rc 0, `pruebas-aislado.txt:2-3`. Marcando hechas solo las antecesoras de cada destino en memoria, tanto F6-V12 como E5-BETA devuelven `F0-BATERIAS pendiente depende false ofrecida true`. El control F1-RECARGA sí bloquea F6. Es un defecto de planificación, sin evidencia de medición prematura. Añadir la dependencia y probar el bloqueo transitivo.

**A16-03 · P2 · D18 pierde la denegación con una asignación de entorno.** c301904/4704391, `herramientas/gancho.mjs:290-293`, `herramientas/lib/normas.mjs:60-63`, `herramientas/lib/ganchos.mjs:10-22`, frente a `docs/conocimiento/paginas/ganchos-codex.md:13-16`. La conexión nueva hereda un analizador que solo reconoce Git como primer token. `node "$S/pruebas.mjs"` → rc 0, `pruebas-normal.txt:9-13`. Al enviar JSON al gancho real, los dos controles de commit sin verificación y reset destructivo dan `deny`. Añadir únicamente la asignación de idioma da `sin respuesta` en ambos. El control de lectura pasa. Ninguna orden del JSON se ejecutó. No atribuyo a esta prueba efectos sobre lefthook ni sobre la confianza de otra sesión.

**A16-04 · P3 · Una auditoría incompleta puede producir error después de publicar la marca.** 48d4ba7, `herramientas/codex.mjs:135-150`, `herramientas/lib/auditoria.mjs:54-69`. La enumeración acepta cualquier carpeta de auditoría con nombre válido. La lectura nueva de INICIO es incondicional y queda fuera del manejo de errores por cierre, incluso sin REVISION. `bash -e "$S/rev-pruebas.sh"` → rc 0, `replica.txt:9` da `sinInicio {"marca":true,"ops":[],"error":"ENOENT /recibos/20261213_A15-AUDITORIA/INICIO.json"}`. Interrumpe los demás cierres y el llamante ve un fallo con marca ya cambiada. Caso sintético, sin carpetas así en la punta.

**A16-05 · P3 · Una petición explícita de auditoría puede salir con éxito sin dictamen.** 2f92b65, `herramientas/auditar-claude.mjs:64-75,89`, `herramientas/lib/auditar-claude.mjs:5-14`, `docs/conocimiento/paginas/auditorias-claude.md:13-19,31`. El filtro por tipo está documentado para el lote automático. También se aplica a `--commit`, que promete auditar un commit concreto. `node "$S/pruebas.mjs"` → rc 0, `pruebas-normal.txt:14-15`. Con el registro real de 5c96937 de tipo test y selección explícita, la rama de la CLI imprime «Ninguna integración de código sin subir.» y devuelve 0 sin revisor. El control e3c616c alcanza al revisor simulado que falla y devuelve 1. Conviene distinguir petición no admisible de auditoría superada. Sin llamada a Claude.

**A16-06 · P3 · El directorio del auditor puede quedar dentro del repo.** 2f92b65, `herramientas/auditar-claude.mjs:30-37`, `docs/conocimiento/paginas/auditorias-claude.md:23-24`. Se usa `os.tmpdir()` sin comprobar su ubicación. `TMPDIR="$PWD/tmp_codex" node "$S/extra.mjs"` → rc 0, `extra-normal.txt:10` da `cwd simulado tmp_codex/auditar-claude-prueba dentro true`. Es el TMPDIR de este encargo. Se simularon creación, proceso y borrado. Se prueba la falta de garantía de ubicación. **Sospecha sin probar** que en esa situación Claude cargue ganchos o entre en bucle.

**A16-07 · P3 · El estado publicado de F0-FUENTES no abre las tres F5.** 720dfee, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:35-39,159,169-170`, `herramientas/tarjetas.json:29,31,157-159`, `docs/PLANES.md:132,134,260-262`. El plan la declara hecha y dice que se abren las tres F5, con revisión todavía pendiente. La tabla que gobierna el orden sigue en curso. `node herramientas/tarjetas.mjs siguientes` y `node "$S/pruebas.mjs"` → rc 0. Ninguna F5 en la cola real. Cambiar solo ese estado en memoria añade `F0-BATERIAS, F5-CONVENIOS, F5-DOCTRINA, F5-EURLEX` (línea 8). Mantener la espera si falta revisión y explicitarla en el plan. También se sigue ofreciendo G-MFA-MULTI pese a su revisión favorable en 6227b5e y entrega 5c96937. No presupongo que una entrega parcial cierre toda una tarjeta.

**A16-08 · P3 · Queda ambiguo el sublímite de Sonnet.** 0c8baa1/e77990e/8eb6fd2, `docs/DECISIONES.md:10,15`, `docs/conocimiento/paginas/plataforma-claude.md:18,22`, `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:146`, `docs/evidencia/2026-12-14-embudo-t66.md:141-142`. `grep -E '^[+-]\| D9' "$S/e77990e.txt"` y `rg -n '35 €|200 USD' docs/conocimiento/paginas/plataforma-claude.md docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md docs/evidencia/2026-12-14-embudo-t66.md` → rc 0. D9 elimina la mención a 35 € y fija 200 USD (170 €) para el conjunto. El plan vigente sigue diciendo «Para Sonnet rige el tope de 35 €». Los dos importes pueden coexistir. Falta precisar si se conserva el sublímite. No interpretaría la ampliación como saldo disponible ni como levantamiento de la reserva de D3. Sin evidencia de sobrecoste.

### A15 reproducida, sin duplicar incidencias

35e587e, f224bb5. El recibo parcial y sus cinco incidencias concuerdan con las observaciones. `bash -e "$S/rev-pruebas.sh"` y `GIT_DIR=/nonexistent node "$S/cola.mjs"` → rc 0. Reloj, procesos, recursos, esperas y tickets simulados. El segundo ensayo extrae las funciones de admisión del padre y la punta con margen disponible. La espera se corta artificialmente tras observarla.

| Incidencia | Ruta y líneas | Resultado y consecuencia |
|---|---|---|
| #0070 P2 | `herramientas/pesado.mjs:171-186` y padre 09d794d:169-184 | `cola-aislado.txt:1-2` da padre con cupo 10, tres activos y sin espera. La versión actual espera con dos. El tope no cubre clientes antiguos de una cola compartida. |
| #0071 P2 | `herramientas/lib/reloj.mjs:9-16`, `herramientas/pesado.mjs:263-271` | `replica.txt:13` da 45.000 ms despierto, 60.000 medidos y 124 al despertar tras un salto de tres horas. El intervalo acotado todavía puede agotar el plazo. |
| #0072 P2 | `herramientas/codex.mjs:235-247,265` | `replica.txt:3` da `1s 3600000`, rc interno 0 y vencido falso. La conversión a NaN deja el temporizador sin corte. |
| #0073 P2 | `herramientas/pesado.mjs:26,178,332-342`, `herramientas/lib/pesado.mjs:59-60` | `cola-aislado.txt:3` da cupo nulo y espera con cero activos y máximo −1. En `replica.txt:6-8` el exclusivo tampoco entra y se admiten valores fraccionarios o infinitos. La espera precede al tope. |
| #0074 P3 | `herramientas/codex.mjs:235-247,316` | `replica.txt:1-4` da éxito en 2 s con límite 1 y en 7 s con límite 6. El control de 5 s sí vence al sondear. Al cerrar entre sondeos no se vuelve a comprobar el límite. |

### Contraste por commit

Cada fila resume el motivo y el contraste del diff individual. Cuando la prueba es un recibo, se acredita la trazabilidad del dictamen, con los límites de ejecución ya indicados. Las órdenes completas por SHA están en `salidas/seleccion.txt`. Los nombres cortos identifican además el fichero `salidas/<sha7>.txt`.

| SHA | Decisión y contraste |
|---|---|
| 3a1720a | Completar el recibo omitido de G-PROXY-TRABAJADORB. Ocho piezas y huella correcta. El tiempo de F2-MARCAS consta en el test, línea 6. #0038 concuerda con integraciones-proveedores:23. D3-CLIENTES pedía la siguiente migración. #0058 queda abierto. |
| 0ad5ca6 | Refrescar G-PROXY y F2-COMPARADOR después de sus predecesoras. Huella del primero bd1811bf… coincide con META y ambas tarjetas pasan a hechas después. #0059 registra el problema de integración y no afirma resolverlo. |
| a0a0f86 | Distingue pantalla de invitación, reinscripción de servidor y literalidad. La cola separa las dependencias y no acredita la reparación de UI por anticipado. |
| 76d9e67 | Reabre recorridos y separa alta de recuperación. Los cinco encargos revisados fijan pruebas por comportamiento y límites, incluidas horas e invitación B. |
| 48d4f23 | Mantener H07 pendiente está respaldado por 6.983 mutantes por pasada y distinta puntuación. Los cuatro cambios individuales requieren los originales. El saldo por archivo solo muestra dos diferencias netas. |
| d3baea1 | #0039 y #0064 corregidas en el grafo. I1-ENTRADA alcanza despliegue, decisión y legal. P6-ENSAYO incluye las cinco entregas y recorridos MFA. La preparación privada no abre el portal. |
| be4ae55 | Las reparaciones B preceden a consumidores. El portal exige comprobar datos ya cifrados y F4-ALCANCE exige comprobar la fuente visible. No acredita la entrega a clientes. |
| 5c47050 | Cierre de invitación y reinscripción respaldado por el recibo de seis recorridos. Distingo el 145/146 anterior del 146/146 posterior. D4-FIRMAB y F4-LIMITE conservan controles separados. |
| 76d27ac | Devolver referencias B por atribuciones falsas es coherente con su revisión. Se amplían pruebas de horas, recuperación y dimensiones y se incorpora UIB al ensayo. |
| af2defc | El TSV confirma 68 identificadores, 28 futuros y 40 sin versiones. El SQL abre lectura repetible. La ficha de integraciones distingue servicios habilitados de consentimiento y autorización. |
| 19794c4 | Revisiones favorables de alcance y preparación privada con META concordante. La revisión de escritos espera la tercera vuelta de referencias. La aprobación no incluye el acceso del cliente. |
| 50a1d6f | La duración de la carga resulta de restar las dos marcas, 172,8386280536 s. Los índices cuadran con la referencia. La observación de mediodía queda pendiente. Devoluciones por claves permutadas y estimación binaria documentadas. |
| db1918d | FIRMAC protege la revisión al reordenar claves y LIMITEB la identidad de la petición. El grafo incluye FIRMAC antes de validación y LIMITEB antes de la migración de salida. PALANCAS empieza por instrumentar. |
| d70606b | El listado de ese SHA no ofrece las dos familias congeladas ni sus consumidores. La congelación era operativa. La cuarta vuelta no se puede acreditar. |
| c301904 | Configura inicio y PreToolUse Bash con el subconjunto neutral. Los controles simples funcionan. A16-03 delimita el alcance de D18. |
| 4704391 | La prueba histórica se acota al checkout aprobado. El evento local reproduce la denegación simple. No se generaliza a worktrees ni a apply_patch. |
| 09d794d | G-BARRIDO exige serialización antes del barrido y separación entre bloqueo y fin de proceso. El código de prueba contiene bloqueo y liberación con la clave indicada. |
| 35e587e | Mejora la admisión homogénea, conserva cinco limitaciones reproducidas en A15. No acredita medida exacta del tiempo despierto. |
| af13190 | Catálogo cerrado, ambigüedad y abstención responden al riesgo de falsa atribución. Exige muestra, cobertura y partición antes de medir. La cifra de cuatro vueltas tiene el límite indicado. |
| 828c69d | Las seis antiguas se retiran y se crean seis nuevas. F2-REVISION espera batería, disposiciones, literalidad y dimensiones. D1 depende de detector y dimensiones según la especificación, líneas 100–101. |
| 7ddc314 | #0056 concuerda con `tests/expediente/bd/entorno.ts:90-94`. FIRMAC se circunscribe al PDF. La devolución de MFA es coherente con el 503 de resultado incierto y la limpieza pendiente. |
| 2f92b65 | La selección automática identifica 15 commits y sus 15 directorios de recibo. La última línea controla el bloqueo. A16-05 y A16-06 acotan la selección explícita y el directorio de ejecución. |
| 27ca424 | El nombre alternativo, la apertura exclusiva y el reintento por EEXIST protegen el informe existente. Prueba focal de nombre libre aprobada, sin escribir informes reales. |
| 584f682 | La primera aprobación de PALANCAS carecía de puntuación de contrato. Rectificada en 6227b5e antes de integrar. Los dos informes sobre acce0d7 se conservan y ambos dan 0/0/2. |
| c711a88 | LIMITEC exige capturar antes de estimar, eximir o generar. Conserva los negativos por efectos y separa la activación del contador. |
| 3fb4e45 | Catálogo y MFA multi fijan pruebas distintas para colisiones, pertenencias y último código. La recuperación asistida queda reservada al propietario. |
| f224bb5 | La revisión A15 enumera cuatro commits, cinco incidencias y la limitación parcial. La huella del resultado es 2f093483… y coincide. No cubre el rango completo. |
| 0927946 | Índice por fecha y vínculo OIDC son entregas parciales. Se pide contraste por JSON, consumo único y revocación, sin abrir sesión institucional ni conectar la pantalla. |
| 9b8b398 | Cambia el responsable y añade CENDOJ. La revisión de viabilidad no equivale a licencia de reutilización. |
| 6227b5e | Rectifica el SÍ de PALANCAS ante un informe vacío. LIMITEC conserva una prueba omitida en producto y el recibo de MFA consigna 95/95 y 619/619. |
| 86a6afb | La nueva dependencia de F0-BATERIAS respecto de fuentes es efectiva. Falta la posterior hacia F6-V12, A16-02. |
| e073634 | El nuevo encargo exige proyección consumida y mutación en la fuente antes vacía. La revisión de B, líneas 65–67, registra 1/1, 190/207 y 581/664 en criterio conservador. |
| 48d4ba7 | Pasan los tres tests de ubicación, reutilización y selección. En el recorrido completo simulado se comprueban A16-01 y A16-04. |
| d3ac21b | La marca transaccional distingue el intento conservado por omitir el borrado de la reversión efectiva. La devolución posterior reconoce la corrección y separa el interbloqueo nuevo. |
| 5c96937 | Solo `docs/evidencia/2026-12-14-recuperacion-varios-despachos.md`. Distingue consumir el último código para entrar o reinscribir y conserva el límite de soporte. Las cifras de las líneas 41–43 son históricas, concordantes con 6227b5e. |
| e3c616c | Solo `web/pruebas/indice-nucleo.test.ts`. Cubre bandera, fecha, límite, exclusión del extremo final, duplicados, errores y modificación de entrada por proveedor. Revisión estática. |
| 50efd38 | CATALOGOB exige corregir atribuciones, saltos y conexión y repetir los controles originales. La revisión posterior da ejemplos nuevos, sin validar el catálogo por la puntuación. |
| 9b07cac | La devolución de SSOB separa reversión ya probada y seis cruces bloqueados. No atribuyo a esta auditoría una reproducción de PostgreSQL. |
| fca7077 | SSOC conserva la reversión y extiende el orden de bloqueo a edición, creación, asignación y selección. Atiende #0075–#0077 en el encargo. |
| 247f225 | Devolver CATALOGOB por dos P1 y dos P2 coincide con #0078–#0081. Se separan prefijo duplicado, pérdida de destino, guiones y entorno heredado. |
| b0003bc | La gramática compartida exige índices UTF-16 originales, listas, intervalos y lectura entera de rúbricas. La delimitación completa queda en el detector. |
| 785a233 | CATALOGOC conserva controles previos y exige unicidad global y conexión comprobable. No afirma que se haya resuelto la lectura de toda la copia. |
| 720dfee | El detalle anual confirma los totales de DGSJFP. Petete queda sin canal masivo acreditado y CENDOJ sujeto a autorización. A16-07 afecta al estado de la cola. |
| 3459406 | P3-CONFIANZA conserva el rótulo de borrador, alcance y pendientes editoriales #0083–#0084. No implica certificación de accesibilidad ni revisión legal. |
| 5784b15 | Las cuotas, mínimos y controles del borrador pasan su ejemplo sintético. Se declaran pendientes inventario, custodia, calibración e identificadores. A16-02 afecta a la secuencia. |
| 9ab6caf | Dos P1 nuevos de catálogo, #0085 y #0086, justifican el NO pese a 69 pruebas. Se distingue el fallo en la copia de la colisión sintética. |
| ae9be14 | Autoriza medición y reserva adopción. La residencia para la híbrida se precisa en 0c8baa1 y el presupuesto se cambia en e77990e. |
| 4b75bfd | Las 15 réplicas pasan el recálculo. Incluir rechazadas cambia la prioridad frente a mirar solo abstenciones. El diagnóstico permite elegir el primer ensayo, sin demostrar mejora. |
| f64c0a5 | La nota distingue alta de homologación y recepción de presentación. La correspondencia privada no se puede comprobar aquí. |
| 6e8913e | El encargo exige comparar por etapa, entrada, candidatas y bolsa, y conservar el literal del pipeline. El coste histórico suma 1,293778 € para dos cribados y dos lotes. La construcción no autoriza el ensayo. |
| a03252a | La demo exige fechas de la grabación, enlace al destino y descarga sin registro. Contrasta la afirmación absoluta sobre el alquiler. Atribución y revisión legal pendientes. |
| 0c8baa1 | D12 restringe el dominio global a preguntas públicas de desarrollo y mantiene el requisito europeo para datos reales. Se reproducen las dos fechas rechazadas. F4-FECHAS declara pendiente su alta. |
| e77990e | D9 limita toda la tarjeta a 200 USD, con parada temprana y caché. Mantener el control de reserva y aclarar A16-08. |
| 8eb6fd2 | La página de plataforma recoge los 200 USD y conserva el alcance de D12. Persiste la mención a 35 € en el Plan 5. |

### Cifras que pude recalcular

- `cifras-normal.txt`. H07 da 59 fuentes por pasada y 58 puntuables. Puntuaciones Stryker 85,13 y 85,10 %. En los cuatro criterios hay 15, 16, 16 y 18 fuentes por debajo de 85 % en ambas. Las huellas de las series de memoria coinciden. 266 y 577 muestras, picos 11.654 y 9.918 MB, medias redondeadas 7.197 y 4.864. Las dos variaciones opuestas de eval/run.ts se compensan en el agregado.
- BOE, 28 fichas concentran 1.671 bloques, 1.668 versiones con texto y 1.497 fragmentos históricos. Primera fecha mínima 17/12/2026. Las otras 40 reúnen 652 bloques sin versiones, 39 sin inicio y cuatro con vigencia agotada. El TSV permite comprobar el reparto, no consultar de nuevo la copia.
- DGSJFP, huella 50889a8c… y 365 días consecutivos. 313 respuestas 200 y 52 domingos 404 consignados, números 1–315 sin repetición. De 75.405 actos, 10.660 en III. Los 1.157 identificadores del detalle son distintos. Recontando los indicadores, 1.145 resoluciones, 991 en III y 572 de recurso. Es recuento de publicaciones.
- `embudo-normal.txt`. Entre 900 respondibles hay 504 aprobaciones, 334 abstenciones indebidas, 59 emitidas rechazadas y tres errores técnicos. De las 393 pérdidas no técnicas, 24 de fecha, 92 de norma, 120 de artículo, 41 de verificador, 105 de auditoría y 11 emitidas con bloque. Coste histórico 2,323236 € para 1.260 lanzamientos. El filtro aislado en `extra-normal.txt:1-4` devuelve null para febrero de 2012 junto a 2010 y para 2017-03-02 junto a 2016, tanto con fecha de hoy fijada como con reloj del caso. Los dos controles intermedios conservan su fecha.
- `bateria-normal.txt`. Por mitad, 3.600 ordinarios, 2.880 respondibles, 720 abstenciones, mínimo 2.304, 12 canarios, 24 pares y 3.660 consultas por réplica. Es aritmética de un protocolo aún sin sellar.

## Órdenes ejecutadas

El registro literal por tanda y su rc está en [ordenes.txt](salidas/ordenes.txt), el de la segunda lectura en [rev-ordenes.txt](salidas/rev-ordenes.txt) y cada `git show` con SHA completo, restricciones y rc en [seleccion.txt](salidas/seleccion.txt). Para repetir las pruebas desde la raíz, `bash tmp_codex/salidas/repetir.sh`. El script usa `set -eu` y solo escribe bajo salidas. Las lecturas extensas se guardaron allí y se examinaron por partes.

| Orden o grupo | rc y salida |
|---|---|
| Preparación con `mkdir -p tmp_codex/salidas`, `pwd`, `git status --short`, `git rev-parse HEAD`, `git rev-list --count "$B..$H"`, `node -v`, `which python3` | 0. Árbol limpio, 8eb6fd2, 88, Node v24.22.2. |
| Lectura con `wc -l`, `cat`, `rg`, `grep`, `head`, `tail` de instrucciones, guías, memoria de método, D33 y selector de auditoría | 0 salvo la búsqueda inicial de D33 como encabezado, rc 1. Es una fila en DECISIONES:35. El sondeo de dependencias con `ls -d node_modules web/node_modules` dio 1. |
| `node --input-type=module` con commitsDelRango y pendientesDeAuditar, seguido de `git show <sha>` por pendiente y `-- <ruta>` en los dos mixtos | 0, 54/54. El control de número de secciones diff coincide para cada commit. |
| `node "$S/contraste.mjs"`, `node "$S/recibos.mjs"` | 0 y 0. Las 19 revisiones de planes o tabla pasan el cotejo. Los 40 encargos pasan la comprobación estática recreando nombres de migración a su fecha. Los avisos iniciales contra HEAD provenían de SQL ya integrado. En los 13 META modificados coinciden las huellas, la salida 0 y la presencia de resultado. No se simuló la ocupación de carriles en otro momento. |
| `node herramientas/saber.mjs lint`, `node herramientas/tarjetas.mjs comprobar`, `node herramientas/tarjetas.mjs siguientes` | 0 cada una. 25 páginas, avisos 40/40 en CLAUDE y 30/30 en DECISIONES. El cotejo estructural no detecta A16-02. |
| `node --test herramientas/lib/{normas,auditar-claude,reloj,pesado}.test.mjs` y `node --test --test-name-pattern='los worktrees nuevos\|una rama que ya tiene worktree\|auditado cierra solo' herramientas/lib/codex.test.mjs` | 0 en ambas modalidades. 55/55 y 3/3, sin fallos ni omisiones entre los seleccionados. En la orden literal del script las barras verticales son alternativas de la expresión regular. |
| `node "$S/pruebas.mjs"`, `node "$S/extra.mjs"`, `node "$S/cola.mjs"`, `bash -e "$S/rev-pruebas.sh"` | 0 finales. Primer doble de la CLI con RAIZ sin definir, rc 1 en ambos modos. Se corrigió el doble y el control del grafo antes de concluir. Un diff inicial de extra dio 1 por el PID del aviso experimental de Node. Separando stderr, datos idénticos, rc 0. |
| `python3 -IB "$S/cifras.py"`, `python3 -IB docs/evidencia/2026-12-14-embudo-t66.py`, extracción con `awk` de baterias-controles:16 y `node "$S/bateria.mjs"` | 0 cada una, también con GIT_DIR=/nonexistent. |
| `git show 35e587e^:herramientas/pesado.mjs`, `git show "$B":herramientas/lib/pesado.mjs`, `diff -u` de la biblioteca contra la punta | 0, 0, 1 esperado. La única adición a esa biblioteca es hayPlaza. |
| `bash "$S/repetir.sh"` y comparación de las seis salidas normales y con `GIT_DIR=/nonexistent` más la réplica de la segunda lectura | 0. Los siete cotejos de salida dan 0. |
| `git diff --check "$B" "$H" -- herramientas .codex`, `git diff --exit-code --stat`, `git diff --cached --exit-code --stat`, `git status --short` | 0 sin salida. |

Siguiente paso: coordinación debe registrar A16-01 a A16-08 con dueño, mantener #0070–#0074 y verificar la identidad de los worktrees antes de usar el cierre automático al avanzar la marca.
