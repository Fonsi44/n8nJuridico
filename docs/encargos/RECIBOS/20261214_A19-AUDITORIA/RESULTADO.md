# A19-AUDITORIA · Dictamen D33

**Recomiendo mantener la marca en 5c4b6f1.** Hay un riesgo P1 ya registrado (#0162), siete P2 y cuatro P3. La amplitud de permisos del perfil está documentada en el código. La posibilidad de salir del aislamiento mediante otro servicio sigue siendo una **sospecha**. No he observado una fuga. No duplicar #0162. El criterio conservador es pedir al autor que cierre o descarte ese riesgo antes de acreditar la tanda.

Rango exacto `5c4b6f1c9f9f2a6af155a2661c237141953750b4..579705314179245a02b3a2abcf563848805874f7`. Los 51 pendientes coinciden en orden con los solicitados entre 70 commits. Hay 19 exclusiones y ningún commit mixto. Revisé mensaje y parche de cada pendiente. En los recibos contrasté el motivo, la decisión y el encargo siguiente. Los registros de ejecuciones anteriores son evidencia del autor. Solo atribuyo a esta auditoría las reproducciones indicadas abajo. HEAD coincide con el extremo superior.

## Skills usadas

- `superpowers:requesting-code-review` para delimitar el rango y pedir segunda lectura independiente de F0, F6 y el cribado. Cotejé sus observaciones con el protocolo y las pruebas locales.
- `superpowers:verification-before-completion` para repetir las comprobaciones, revisar códigos y verificar cobertura y estado. Leí AGENTS.md, el mapa docs/README.md, D33 y encargos-codex.md. Las skills de preparar, integrar y cerrar encargos quedan fuera de esta revisión de solo lectura.

## Bloqueado

- Ningún commit pendiente quedó sin inspeccionar. Quedan sin verificar la contención efectiva de servicios locales, la ejecución real de Claude con la suscripción, sus modelos facturados, las cifras históricas de consumo y la disponibilidad externa de las fuentes. No usé APIs, sesiones privadas, credenciales ni servicios externos.
- No recalculé el censo del BOE ni la medición ciega. Sin acceso a la copia congelada en el alcance permitido, el contraste del SQL es estático y con sus controles publicados. No accedí a ninguna base. Tampoco ejecuté las pruebas que crean commits o hacen rebase, ni las que escriben fuera de salidas. No afirmo haber reproducido las suites completas, compilaciones, mutación o pruebas de navegador de los recibos.
- Falta fast-check instalado en el worktree. Resolví únicamente esa dependencia de los tests desde la instalación local del principal mediante un cargador temporal. El cotejo aislado de fechas usa también zod ya instalado allí. Sin instalaciones ni cambios en el producto.

## Cambiado

- `tmp_codex/RESULTADO.md` contiene este dictamen.
- `tmp_codex/salidas/ids.txt`, `log.txt`, `historial.txt`, `show.txt` y los 51 `<hash>.txt` conservan la lista y los parches de lectura, con una entrada por hash en `ordenes.txt`.
- `tmp_codex/salidas/rango.mjs` clasifica el rango, inventaría los diffs y comprueba los encargos.
- `tmp_codex/salidas/pruebas.mjs` reproduce casos límite con datos sintéticos.
- `tmp_codex/salidas/gancho.mjs` entrega entradas JSON al gancho. `turno.jsonl` es la transcripción ficticia.
- `tmp_codex/salidas/oraculo.mjs` coteja las 14 filas en los dos extremos.
- `tmp_codex/salidas/controles.sh` verifica referencias, reglas, huella y consumo con `consumo/.../sintetica.jsonl`.
- `tmp_codex/salidas/resolver.mjs` resuelve fast-check. `resolver.mjs.bak` conserva el intento fallido.
- `tmp_codex/salidas/verificar.sh` repite las órdenes. `ordenes.txt` identifica cada fichero de salida, código y orden. Los demás TXT contienen resultados de pruebas, comprobaciones y reintentos.
- Sin cambios versionados, de rama, marca, configuración ni memoria.

## Encontrado

Las rutas de órdenes siguientes parten de la raíz con `s=tmp_codex/salidas`. El número entre paréntesis identifica el caso en la salida cuando se comparte una orden. El autor corrige y el auditor vuelve a comprobar.

### P1

**A19-01 · D22, riesgo abierto #0162.** `herramientas/ctx-aislado.sb:5-8,10-14`, `docs/conocimiento/paginas/ganchos-codex.md:24-29`. El perfil es el único control de estos encargos sin ganchos aprobados. Permite localhost en todos los puertos y contiene una autorización general de socket Unix local. La escritura temporal abarca /private/var/folders. La sonda descrita en f75c170 sobre una petición exterior y un archivo personal deja sin examinar la intermediación por servicios locales con permisos propios. Una salida por ese camino comprometería la frontera de D22. **Prueba de configuración** con `nl -ba herramientas/ctx-aislado.sb | sed -n '5,14p'` (0) devuelve `allow default`, `deny network-outbound (remote ip "*:*")`, `allow network-outbound (remote ip "localhost:*")` y `allow network-outbound (local unix-socket)`. La incidencia #0162 incorporada en 5797053 reconoce que no se ejecutó el escape. **Sospecha pendiente** sobre la explotación efectiva, sin contacto con sockets ni servicios. Acotar a los recursos necesarios y verificar con un servicio simulado inocuo y un control negativo. Conservar la compatibilidad con el Postgres de pruebas.

### P2

**A19-02 · El control de arranque admite otro programa.** `herramientas/lib/codex.mjs:241-251`, llamada en `herramientas/codex.mjs:285-288`. `node "$s/pruebas.mjs"` (0, D22) devuelve el rechazo esperado para server.mjs solo y `null` cuando el mismo programa tiene como argumento posterior la ruta del aislador. Se comprueba un sufijo en cualquier posición. No se acredita qué fichero ejecuta Node. La configuración versionada sí coloca el aislador primero (.codex/config.toml:44-47). Validar el transporte, ejecutable y punto de entrada efectivo antes de lanzar. No se inició ningún servidor.

**A19-03 · Pérdida de configuración local.** `herramientas/lib/codex.mjs:401-406,411-415`, `herramientas/codex.mjs:214-222,285`. En un relanzamiento, toda diferencia se trata como copia antigua aunque el usuario haya editado el fichero. Se sobrescribe antes de comprobar el MCP. La restauración posterior solo conoce el índice. `node "$s/pruebas.mjs"` (0, edición local) imprime `edición local -> principal [ 'update-index --skip-worktree .codex/config.toml' ]`. Se usaron dos ficheros temporales reales y un registrador en lugar de Git. No hay consulta previa del contenido en índice ni respaldo. Verificar procedencia y huella de la copia y detenerse ante cambios ajenos, también al restaurar.

**A19-04 · D32 pierde el directorio real entre órdenes.** `herramientas/lib/normas.mjs:74-76,206-215,326,389`. Cada orden de ctx_batch arranca en la raíz y el gancho concatena el lote como una sola sesión. `ctx_batch({commands:["cd docs && pwd","pwd"],queries:["auditoria-a19"]})` devolvió tanto la raíz como la ruta terminada en /docs. `node "$s/gancho.mjs"` (0, también sin Git) pasó al gancho una descripción de escritura relativa en herramientas. Sola produjo `deny` con «D32: consulta antes al advisor». Precedida de otra entrada que solo cambia a docs produjo `sin decisión`. `pruebas.mjs` confirma `true false`. Ninguna escritura indicada en el JSON se ejecutó. Evaluar cada entrada desde el cwd inicial manteniendo los cambios de directorio internos de esa entrada.

**A19-05 · La versión citada puede desaparecer de la auditoría #0159.** `herramientas/lib/auditar-claude.mjs:108-112,120-123`, `herramientas/auditar-claude.mjs:76-85`, `docs/conocimiento/paginas/criterio-auditor.md:14-16`. La expresión exige una letra en el hash. `bash "$s/controles.sh"` (0) resuelve 5797053, 4616766, 6719616, 5689830 y b36f162 a cinco commits concretos. `node "$s/pruebas.mjs"` (0, refs) solo conserva `[ 'b36f162' ]`. Si se cita únicamente el extremo de esta auditoría se ofrece el árbol actual. Aceptar también las abreviaturas numéricas resolubles por Git y señalar referencias ausentes. Un parche parcial tampoco acredita el estado de archivos sin cambios.

**A19-06 · Acreditación imprecisa de Fable.** `herramientas/lib/auditar-claude.mjs:100-104`, `herramientas/auditar-claude.mjs:115-118`. `node "$s/pruebas.mjs"` (0, advisor) devuelve `claude-fable-5-1 true null true` incluso con uso cero y sin Opus en modelUsage. Opus solo devuelve advisor falso. La CLI pide 5.2, pero el filtro acepta cualquier clave que contenga fable. Verificar el identificador contratado y distinguir presencia de uso acreditado según la forma de salida soportada. Es un contraejemplo sintético, sin indicios de que Claude haya cambiado de modelo en producción.

**A19-07 · El consumo anterior al corte se atribuye al intervalo.** `herramientas/consumo.mjs:25-30`, `herramientas/lib/consumo.mjs:15-20`. `bash "$s/controles.sh"` (0) ejecuta la CLI real con HOME ficticio y UTC. La sesión acumula 9 M a las 09 y 10 M a las 13. Para `--desde 12:00` imprime `entrada 10.0 M` en lugar de 1 M. Se filtra por mtime y se suma el acumulado entero. Restar la base anterior al corte y filtrar llamadas por hora. Este ejemplo no rebate por sí solo el agregado histórico de día completo.

**A19-08 · La rúbrica común puede aparentar estabilidad entre versiones.** `docs/evidencia/2026-12-14-ampliacion-procesal.sql:43,49,55,63,71` y `2026-12-14-piloto-penal.sql:40,48-50` de la misma carpeta. `bash "$s/controles.sh"` (0) muestra el control 14 con «Otra cuestión» y resultado penal por «Artículo 1. Libertad provisional». En `src/sources/boe/parse.ts:158-159` hay un título de bloque y una lista de versiones. El SQL emplea ese mismo título para cada elemento de la lista en `bool_and(coalesce(rubrica ~ patron or cuerpo ~ patron,false))`. Con esa rúbrica y dos cuerpos de materias distintas la primera condición siempre es verdadera. Contradice la exigencia por versión de baterias-capacidad.md:71-72. Comprobar la rúbrica en cada redacción o apartar la duda. Es una deducción del SQL y su control. **Sospecha** sobre cuántos positivos reales cambiarían. No usar estos recuentos exploratorios como certificación de cuota.

### P3

**A19-09 · Definición duplicada entre planes.** `herramientas/lib/tarjetas.mjs:104-105,119`. `node "$s/pruebas.mjs"` (0) imprime `doble definición 3+5 []`. Con F4-LIMITE en 3 y F4-LIMITEB registrada en 5, definir B en ambos planes se acepta por la base de 3. Limitar la excepción a identificadores sin alta. La tabla real pasa.

**A19-10 · Instrucciones contradictorias sobre D22.** `docs/conocimiento/paginas/encargos-codex.md:41-42`, `.agents/skills/encargo-codex/SKILL.md:18` y `AGENTS.md:17`. `bash "$s/controles.sh"` (0) encuentra «Sin MCP» y «ni MCP». Seguir esa guía desactiva el único MCP obligatorio y `herramientas/lib/codex.mjs:246` impide lanzar. Actualizar esas referencias al modificar la guía. Se aplicó la excepción explícita del encargo.

**A19-11 · Ambigüedad del reintento.** `docs/evidencia/2026-12-14-cribado-articulo.md:15` admite segunda llamada «solo tras JSON inválido». `node "$s/oraculo.mjs"` (0) muestra `parsePlan({}) null` para el texto JSON válido `{}`. `bash "$s/controles.sh"` (0) muestra el segundo intento por coalescencia en `src/pipeline/run.ts:92-93`. El criterio de F4-PALANCASG:16, «no interpretable», sí cubre el rechazo por esquema. Unificar el criterio antes de congelar el ensayo.

**A19-12 · Efecto de las aclaraciones en la decisión.** `docs/evidencia/2026-12-14-baterias-protocolo.md:23-25,63,125-129` y `2026-12-14-baterias-controles.md:18-25`. `bash "$s/controles.sh"` (0) da `[(0, 'cumple'), (72, 'cumple')]`. Son dos escenarios hipotéticos con idénticos argumentos de la función. Esta carece de entrada para aclaraciones correctas. Las 6 × (8 + 2 + 2) propuestas quedan fuera de los 480 respondibles. Una abstención genérica que no afirma nada puede fallar el juez de PRERREGISTRO:402 sin activar el P0 de :418. Es una laguna de interpretación, compatible con la fórmula literal de D20. Explicitar si solo se informa o si requiere otra decisión del propietario antes de sellar. No añadí un umbral.

### Contraste por commit y motivación

Cada fila resume qué se sostiene al final del rango. Los nombres de archivo y recuentos por parche están en `salidas/rango.txt`. Los 22 estados de ENCARGO examinados dan cero problemas estructurales con la validación final y sin simulación de ocupaciones concurrentes.

| Commits | Decisión y contraste |
|---|---|
| a566a86, acd6a99, ad31bf1 | A17 coincide con 22 pendientes y 14 exclusiones. REVISION confirma cero P1 y nueve seguimientos #0113–0121. La marca coincide con 5c4b6f1. FECHASD conserva el acumulado, PALANCASF exige referencia independiente y QR-BASEB exige retirada ante suspensión. |
| 6b3d905, 6719616 | Separar contrato e índice de antecedentes y condicionar QR a las reparaciones concuerda con el plan y las dependencias. LIMITEC precede a VERIFICADOR. HECHOS figura en curso. |
| ff61297, 0287b6b, afdbdc7 | El sello inicial se modifica explícitamente. F6-CHAT precede a V12 y necesita JUEZ4. Rigen 80 % de cobertura, 99 % de citas, tres P0 a cero, hasta 3 de 600 sin fundamento y cero técnicos por réplica válida. La regla antigua no sirve para decidir F6. F0-FUENTES figura hecha. No repetí el cotejo web. |
| 9d8c889, 23c3c05 | D24 y las pruebas confirman sol low/medium y astra high/high por cuota. En los 22 encargos históricos la regla final da 19 astra high y 3 sol medium. La vuelta a xhigh es una propuesta pendiente. ALCANCE figura hecha. Para reparaciones y petición ver A19-05/06/09. |
| f75c170, da75d6f | Se exige context-mode y se restaura antes del rebase. Quedan A19-01/02/03/10. La restauración solo se inspeccionó. |
| 709a59c, 1dfb87b, 289cce7 | La actualización se decide por versiones y se lanza en segundo plano. No ejecuté actualizaciones. El resumen de projectmem filtra secciones y la regla de agrupación entra en el prompt. A19-07 limita el diagnóstico de ahorro. |
| 40db6fc, dbe48b3, 072b2ca | El resumen retiene prioridades al principio de línea. El plan activo deja al chat como prioridad única. Las pruebas cubren la falsa coincidencia anterior. |
| 6082b7d, 737a043 | El gancho incluye herramientas y .codex y entiende lotes de textos. Pasan los controles simples de D18 y D32. A19-04 afecta a lotes independientes. |
| 2f684cc, 11ada24, 9a2231d | Las devoluciones documentan fallos de fechas, gasto y reto. Las nuevas bases y reparaciones conservan los casos, incluida reentrada en recuperación. PALANCASF quedó interrumpido. Los diagnósticos HECHOS y VERIFICADOR se piden por separado. |
| 95433d4, 8895e3c | FECHASF cambia la selección de vigencia y G exige invariancia al objeto. #0148–0151 impiden dar por resuelto el problema temporal general. |
| f97f5e4, 5b33ec7 | El sello propio y el corte para ambas referencias son exigencias de aceptación. G añade reproducción de planificación compartida. No equivalen a ejecución acreditada. |
| 0464ac1, 392aa8e, 0293f89 | HECHOSB exige redacción y cierre SSE. C separa pregunta e historial. OBSERVADOR distingue pregunta de reformulación. #0147 deja pendiente la independencia del oráculo. |
| 7a8fc97, 98d7037 | Excepciones y observación única responden a #0143/0144. #0145 registra otra variante. RANGOS pide comprobar Ley Orgánica. No extendí la auditoría al código excluido. |
| c807b5d, 2d7f23d, a99ad56 | La devolución por custodia y viabilidad lleva a condicionar el diseño al censo y reservar la medición tras el ensayo. La propuesta no demuestra custodia efectiva. |
| 97191e6, bb3f1fe, 6ef7cbb | La concentración limita la capacidad y D30 conserva todas las versiones de cada norma en la misma mitad. Se amplía la clasificación antes de tocar cuotas. |
| f6a2f40, c70e5aa, f151a45 | El SQL y denominadores permiten interpretar 46 = 22 + 12 + 12 y 6 = 2 + 4. Los 24 acuerdos favorables no bastan para 32 plazas. La ampliación exige controles antes de contar. Ver A19-08. |
| 6cf5bd2, 5689830 | El diagnóstico pareado distingue V de V y R. Exige 16 pares por réplica, tres réplicas y controles de abstención indebida. Sigue pendiente de aprobación y medición. |
| db6d8d8, dab757c, 0d35923 | El cribado añade control publicado, vigencia de todas las selecciones, identidad y coste. SHA-256 de v1.1 coincide con 7f80f13d…df3d2f. No acredita mejora. |
| c09ffca, b36f162, 4616766 | El lector rechaza aceptación con P1, guarda la salida inválida y exige señal de advisor. Se retiraron los topes y el registro en USD por decisión expresa. #0159 sigue parcial por A19-05/06. |
| b7dba62, 5797053 | El oráculo de NUMEROS pasa de 5/14 a 14/14. En la base coinciden 14/14 valores de la columna corregida. Fila 9 pasa de null a 2015-06-30. La corrección del recibo conserva la expectativa. La segunda pasada registra #0161–0171, entre ellas #0162. No atribuí al rango defectos previos por el mero registro de una incidencia. |

## Órdenes ejecutadas

- `pwd`, `mkdir -p tmp_codex/salidas`, `git status --short`, consultas de documentación, skills y selección de líneas con wc, awk, grep, sed, head, tail y git log/show/diff (bloques de inspección con salida 0). `ctx_resume` para recuperar el contexto de la revisión. `ctx_batch` de dos pwd completado. Sin pjm de escritura.
- `bash tmp_codex/salidas/verificar.sh >tmp_codex/salidas/ordenes.txt` (0). El [registro por orden](salidas/ordenes.txt) forma parte del recibo. Cada línea da nombre de salida, código y orden exacta, incluidos los 51 git show (todos 0). El guion conserva el código de cada comprobación aunque una falle.
- `node "$s/rango.mjs"` (0) dio 51/19/0 y coincidencia exacta. `node "$s/oraculo.mjs"` (0) usó git show de ambas versiones y borrado de tipos en memoria. `bash "$s/controles.sh"` (0, con salida inmediata en error) dio «36 cruces, 612 entradas por réplica, fronteras correctas». Los comandos internos se conservan en los guiones.
- Intentos de la suite base normal y con `GIT_DIR=/nonexistent` (1 y 1 por fast-check ausente). Primer cargador (1 y 1 por resolución recursiva). Corregido en salidas resolviendo antes de registrar el gancho. Pruebas finales con `node --import ./tmp_codex/salidas/resolver.mjs --test` sobre seis archivos (0 y 0, 77/77 por entorno). Selección de codex, tarjetas y advisor por nombre (0 y 0, 10/10 por entorno). **87/87 en cada entorno.**
- `node herramientas/tarjetas.mjs comprobar`, `node "$s/pruebas.mjs"`, `node "$s/gancho.mjs"` (0 en ambos entornos). `cmp` de los contraejemplos (0). Las sondas arrojan observaciones y no convierten un defecto del producto en error del proceso.
- `git diff --check` del rango para herramientas, .codex, docs/evidencia, docs/superpowers y eval/PRERREGISTRO.md (2). Solo tres líneas vacías al final en ampliacion-procesal.md:37, contraste-penal.md:31 y cribado-articulo.md:30. `git diff --name-only 5797053 HEAD` y `git status --short` (0, vacíos).

Siguiente paso: Claude debe resolver o descartar #0162, registrar los P2 y P3 con dueño y devolver las correcciones a verificación D33 antes de avanzar la marca.
