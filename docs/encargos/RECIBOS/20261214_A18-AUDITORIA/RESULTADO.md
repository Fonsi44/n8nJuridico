# A18 · Auditoría cruzada de Claude

Corte `5c4b6f1c9f9f2a6af155a2661c237141953750b4..23c3c05303d3e9d9adbe6d5bcc13bcb093a3e230`. HEAD coincide. D33 da 52 commits, 38 pendientes idénticos al encargo, 14 excluidos y ninguno con rutas mixtas. Auditoría de solo lectura.

## Skills usadas

- **superpowers:requesting-code-review**. Fijé base y punta, pedí dos revisiones independientes de evaluación y encargos, y contrasté sus resultados con el código y los recibos. La corrección corresponde al autor según D33.
- **superpowers:verification-before-completion**. Repetí los controles en el corte, separé pruebas de hipótesis y comprobé los códigos de salida. Las skills locales de preparación e integración corresponden al coordinador. Codex cierra con este recibo.

## Bloqueado

Sin bloqueo para dictaminar. No volví a medir el corpus, ni el consumo privado del día, ni la disponibilidad web. No llamé a proveedores, no actualicé paquetes y no probé conexiones ni escrituras exteriores del perfil macOS. El ensayo SQL es una simulación local de la condición. Las pruebas de CLI usan un doble local. Las huellas certifican la entrada de las reparaciones, no su resultado. Quedan por verificar los arreglos, la viabilidad del censo, la custodia efectiva y la medición ciega. No se ejecutó código de producto ni se usó base de datos. No procede implementar, mutar ni ejecutar la puerta de integración en una auditoría documental y de herramientas limitada a dos rutas de salida.

## Cambiado

- `tmp_codex/RESULTADO.md` — dictamen, cobertura y órdenes.
- `tmp_codex/salidas/<hash corto>.txt` — un `git show` por cada una de las 38 filas de la tabla de cobertura. `indice.txt` identifica cada archivo y su rc. `cambios.txt` cuenta rutas y líneas no vacías por commit.
- `tmp_codex/salidas/rango.mjs` — comprobación de la marca y la lista D33.
- `tmp_codex/salidas/huellas.py` y `huellas.txt` — cotejo de acumulados.
- `tmp_codex/salidas/pruebas.mjs` y `pruebas-{git,sin}.txt` — casos sintéticos y resultados con ambos entornos.
- `tmp_codex/salidas/contrastes.mjs` y `contrastes-{git,sin}.txt` — auditoría A17 en memoria y prioridad activa.
- `tmp_codex/salidas/piloto.py` — caso con dos versiones del artículo.
- `tmp_codex/salidas/repetir.sh` — comandos exactos de las dos tandas finales.
- `tmp_codex/salidas/dep.mjs` — resolución en memoria de fast-check 4.11.0 ya instalado en el repo principal.
- `tmp_codex/salidas/{normal,sinGit,final-git,final-sin,test-rc,tarjetas.mjs,saber.mjs}.txt` — intentos, ejecuciones finales y controles del tablero y documentación.

- `tmp_codex/salidas/saber-sin.txt` — control adicional de lint sin Git.
- `tmp_codex/salidas/espacios.txt` — avisos de espacios en recibos del rango completo.

## Encontrado

**0 P1, 7 P2 y 5 P3 del rango.** D33 permite a coordinación avanzar hasta `23c3c05` tras verificar el recibo y asignar el seguimiento. No moví la marca. Las decisiones de separar las mediciones y condicionar el censo tienen respaldo documental. Los controles de lanzamiento, la mesa y el tablero tienen los defectos reproducibles siguientes. Las dos observaciones de seguimiento al final no se cuentan de nuevo.

Las órdenes abreviadas de esta sección se ejecutan desde la raíz con `export TMPDIR="$PWD/tmp_codex" S=tmp_codex/salidas`. **P** equivale a `node "$S/pruebas.mjs"`, **C** a `node "$S/contrastes.mjs"`. Ambas devuelven 0 en los dos entornos y muestran la conducta observada. Los rc de sus subprocesos se indican por separado.

### P2

1. **Configuración local perdida durante el lanzamiento** — da75d6f, `herramientas/lib/codex.mjs:401-415`, `herramientas/codex.mjs:285-300`. Se copia antes de obtener el bloqueo, sin distinguir un cambio propio del worktree de una versión antigua limpia. P prepara un índice Git temporal con «indice», cambia el archivo a «local sin guardar» y sincroniza. Se obtiene `sync main S .codex/config.toml` y después `restore indice H .codex/config.toml`. El contenido local se perdió. El caso limpio sí permite rebasar. Conviene comprobar la limpieza antes de copiar y restaurar solo copias propias.
2. **La validación de D22 acepta otro programa** — f75c170, `herramientas/lib/codex.mjs:241-251`, `herramientas/codex.mjs:286-288`. P, con transporte stdio y Node, obtiene rechazo sin argumentos, pero `null` tanto para el lanzador solo como para `/repo/otro.mjs /repo/herramientas/ctx-aislado.mjs`. Node ejecutaría el primero. El sufijo en cualquier argumento no acredita el perfil. La configuración versionada en `.codex/config.toml:44-48` sí pone el lanzador primero. No se observó una fuga.
3. **La pausa por tercer fallo de D32 se aplica de forma desigual** — 737a043, `herramientas/gancho.mjs:116-117,137,199-206,263-270`, `.claude/settings.json:70`. P registra tres fallos sintéticos de Bash en una sesión sin consulta y presenta `node --version` al gancho. Bash devuelve «D32: tercer fallo de pnpm verificar», ctx_execute y ctx_batch dan «sin denegación». Se comprueban las rutas protegidas, pero los dos nombres quedan fuera del contador y del bloqueo. Afecta a Claude, donde la página `gancho-advisor.md:9` declara equivalencia.
4. **El tablero ofrece conectar QR antes de acreditar el correo** — 6b3d905 y 6719616, `herramientas/tarjetas.json:55`, `docs/superpowers/plans/2026-12-12-motor-expedientes.md:104-106`. P completa en memoria la base y las reparaciones declaradas. «QR listo, correo registrado true false». Falta la dependencia G-MFA-QR-CORREO que garantiza correo y reto vinculados. Es un defecto de planificación. No se probó una exposición en producción.
5. **Una petición con P1 se publica como aceptada** — 23c3c05, `herramientas/lib/auditar-claude.mjs:103-106`, `herramientas/auditar-claude.mjs:105-116`. P ejecuta la CLI copiada con un doble que responde «aceptado» y termina con `VEREDICTO: P1=1 P2=0 P3=0`. Se observa `peticion P1 0 aceptado` y se escribe la respuesta. El análisis comprueba la sintaxis y la rama nunca asigna «bloquea». El consumidor de `docs/conocimiento/paginas/mesa-redactor.md:33-35` se guía por la primera línea. No hubo integración ni envío real.
6. **La primera petición puede perder la respuesta** — 23c3c05, `herramientas/auditar-claude.mjs:98-110`. P, en copia limpia con entrada válida y doble que devuelve cero hallazgos, da `peticion false 1 Error: ENOENT` en la escritura de `mesa/respuestas/demo.md`. Al crear la carpeta da `peticion true 0 aceptado`. El fallo ocurre después del trabajo del revisor. Preparar el directorio antes de invocarlo y conservar la escritura exclusiva.
7. **Regresión de la regla 8d** — da75d6f, `herramientas/lib/codex.test.mjs:815-823`. La prueba nueva hereda GIT_DIR incluso al inicializar su repositorio. Con las órdenes de `bash "$S/repetir.sh"` pasan 246/246 en el entorno normal y 245/246 con `GIT_DIR=/nonexistent`. Único fallo en el segundo entorno, línea 823, `/nonexistent: Operation not permitted`, rc 1. Se rompe antes de probar el rebase. La fixture de la línea 159 ya muestra cómo retirar las variables locales de Git para los hijos.

### P3

8. **La hora de corte suma consumo anterior** — 709a59c, `herramientas/consumo.mjs:25-31`, `herramientas/lib/consumo.mjs:15-20`. P escribe dos acumulados de 1 y 2 millones a las 09 y 14 horas de Madrid. Con `--dia 2026-12-14 --desde 12:00` se informa «entrada 2.0 M» aunque el incremento fue 1 M. Se filtra por modificación del archivo y se suma todo el último acumulado. Esto afecta a las franjas, sin refutar por sí solo el agregado diario.
9. **La excepción de reparaciones también ampara una tarjeta ya registrada en otro plan** — 23c3c05, `herramientas/lib/tarjetas.mjs:104-105,119`. P registra F4-BASE en A y F4-BASEB en B, define la segunda en ambos textos y obtiene `doble plan []`. La exención se aprobó para las que carecen de alta. Conviene comprobar primero si el id completo existe.
10. **La guía manda desactivar el MCP obligatorio** — f75c170 y 23c3c05, `docs/conocimiento/paginas/encargos-codex.md:41-43`. `sed -n '41,43p' docs/conocimiento/paginas/encargos-codex.md` devuelve «Sin MCP (D22)» y desactivar cada MCP. `node --input-type=module -e 'import {problemaMcp} from "./herramientas/lib/codex.mjs";console.log(problemaMcp([]))'` devuelve «D22: context-mode es obligatorio y no está activo en el worktree». La decisión vigente está en `docs/DECISIONES.md:24`.
11. **D24 depende de que nadie cambie la complejidad de una auditoría** — 9d8c889, `herramientas/codex.mjs:291-294`, `herramientas/lib/codex.mjs:87-89,195-206`. C cambia en memoria solo alta a media en A17. Salidas `alta [] gpt-6.3-astra` y `media [] gpt-6.2-sol`. Ambas pasan el validador aunque D24 reserva Astra para auditorías. El generador de `herramientas/lib/auditoria.mjs:104` escribe alta, de modo que no afecta al A18 recibido.
12. **La rúbrica compartida oculta versiones discordantes en el piloto** — f6a2f40, `docs/evidencia/2026-12-14-piloto-penal.sql:16,40-50`, `src/sources/boe/parse.ts:152-159`. El título es del bloque y se reutiliza por cada versión. `python3 -B "$S/piloto.py"` traduce el límite de palabra de PostgreSQL y reproduce la condición con «Artículo 1. Juicio oral» y dos textos, laboral y procesal. Devuelve `[80, 79] [True, True] [False, True]` para longitudes, señal común y señal individual. El control 7 usa título neutro y no cubre este supuesto. Las líneas 71-75 de `docs/evidencia/2026-12-14-baterias-capacidad.md` piden descartarlo. El SELECT de controles de la línea 19 informa del booleano y la consulta de la 20 prosigue igualmente, por lo que hay que revisar el resultado antes de aceptar recuentos. Es exploratorio, con revisión humana prevista. No atribuyo falsos positivos a registros reales.

### Seguimiento y límites

- #0116, P2 anterior, persiste en `herramientas/tarjetas.json:58,180-181,191`. P recorre las dependencias de G-MFA-RECORRIDOS, P6-ENSAYO, E5-BETA y P6-APERTURA. Cada una arroja `true pendiente pendiente` para lista, recuperación C y QR. No hubo apertura real. El punto 4 afecta a la propia preparación del QR.
- Desfase previo del tablero, `herramientas/tarjetas.json:122`. P da `multi true`. `git log -1 --oneline --grep=G-MFA-MULTI` devuelve 5c96937 y `docs/encargos/RECIBOS/20261214_G-MFA-MULTI/REVISION.md:3` dice SÍ. No lo introdujo 6719616.
- **Sospecha sin prueba de concurrencia**. En `herramientas/gancho.mjs:78-80` la consulta de antigüedad y la escritura del cerrojo de actualizaciones están separadas. Dos inicios podrían lanzar dos actualizaciones. No observé esa carrera ni ejecuté el actualizador. Antes del sello conviene aclarar también que el estrato de reformulaciones de `eval/PRERREGISTRO.md:424-425` tendría tamaño cero según el borrador de protocolo, línea 29.

### Contraste de las 38 motivaciones

Cada fila remite al diff y al mensaje completos en `salidas/<hash>.txt`. Los números entre paréntesis indican los hallazgos anteriores.

| Commit | Decisión y contraste |
|---|---|
| a566a86 | El rediseño D hereda el parche C. A17 parte de 8eb6fd2 y cubre los 22 pendientes que devuelve D33. |
| 6b3d905 | El plan separa contrato y transacción de antecedentes, y explicita la retirada del QR y la recuperación. Falta trasladar el requisito del correo (4). |
| ff61297 | La primera regla conserva el 80 % de cobertura. El 100 % de citas y cero P0 deben leerse con las enmiendas posteriores. |
| 6719616 | LIMITEC consta en e3e531b y precede al verificador. El tablero incluye HECHOS y las reparaciones B y C, con la salvedad (4). |
| acd6a99 | A17 tiene verificación y nueve incidencias #0113–0121. PALANCASF exige una referencia por artículo distinta del resultado medido. |
| 9d8c889 | P confirma Sol para baja y media y Astra para alta y muy alta. Se guarda modelo y esfuerzo en META. Excepción (11). |
| ad31bf1 | La marca coincide con la punta cubierta por A17 sin P1. QR-BASEB conserva el diff de BASE. |
| 0287b6b | En tarjetas 176-178, CHAT depende de JUEZ4 y V12 de CHAT y RAZONAMIENTO. La medición del chat no autoriza afirmaciones comerciales. |
| afdbdc7 | Se devuelve BATERIAS y se separa FUENTES. D20 y la enmienda 2 coinciden en 99 % de citas, 80 % de cobertura, tres clases de P0 a cero y hasta 0,5 % sin fundamento. No recertifiqué las fuentes web. |
| f75c170 | Se configura un MCP con seis herramientas y perfil. Las excepciones locales y temporales están explícitas. Límites (2) y (10). |
| 709a59c | Hay reglas de actualización por versión, compactación a 130 k y umbral del 35 %. El cálculo horario falla (8). No inferí ahorro efectivo. |
| c807b5d | El borrador limita las preguntas al chat y propone custodia. La segunda revisión sigue exigiendo separar acceso y medición. |
| 2f684cc | FECHASE y PALANCASEC retoman las entregas devueltas con huellas coincidentes. Los reparos de QR y gasto quedan en recibos. |
| 11ada24 | Recuperación C conserva B y exige reintento tras la pausa. El registro de bases del chat no acredita la evaluación final. |
| 9a2231d | Se separan HECHOS y VERIFICADOR y se fija el corte del oro. QR-BASEC y PALANCASFB remiten a diffs comprobados. |
| 1dfb87b | El filtro conserva avisos, incidencias y decisiones. El inicio de Codex omite planes y pide tres commits. |
| 289cce7 | La plantilla común incorpora agrupación y filtrado. La pauta aparece en este encargo. No mide tokens ahorrados. |
| 40db6fc | El resumen de Claude conserva títulos y pendientes. El ruido de prioridades se depura en los dos cambios posteriores. |
| 95433d4 | FECHASF conserva E y exige revisar selección de vigencia. G documenta el contraejemplo que todavía requiere reparación. |
| da75d6f | Se restaura antes del rebase. Caso limpio verde, con las excepciones (1) y (7). |
| dbe48b3 | El bloque de empresa deja de disputar la prioridad al chat en el plan activo. |
| 072b2ca | C muestra dos títulos y una sola línea de prioridad, la del chat. |
| f97f5e4 | PALANCASFC exige sello propio y corte válido para ambas referencias. Coincide la huella de partida de F. |
| 6082b7d | Los prefijos de herramientas y .codex entran en la comprobación D32. Pasan los casos del advisor. |
| 737a043 | Los tests cubren listas de textos y órdenes protegidas por ambos canales. Subsiste (3). |
| 0464ac1 | HECHOSB conserva HECHOS y exige redacción y delimitador SSE. Integración 7b5215e. |
| 2d7f23d | La segunda devolución distingue custodia, viabilidad y errores técnicos. Coincide con la exigencia de réplica válida. |
| a99ad56 | La generación queda condicionada al censo y la medición se reserva tras el ensayo. Los controles aritméticos pasan. |
| 7a8fc97 | VERIFICADORB conserva el acumulado y exige aislar excepciones y observar una vez. No acredita resuelto el caso posterior #0145. |
| 98d7037 | Ley Orgánica encaja en el cambio 7a1f683 y en src/sources/boe/parse.ts:185. |
| 97191e6 | Se distingue capacidad por artículo de concentración por norma. Las tres candidatas con 28, 16 y 2 artículos no justifican extrapolar precisión. |
| 392aa8e | HECHOSC distingue pregunta y turnos, pero el alcance omitió el observador. Ya devuelto en #0146. El encargo 0293f89 trata el defecto. |
| bb3f1fe | El piloto define controles por artículo y revisión de versiones. El filtro posterior deja el caso (12). |
| 6ef7cbb | D30 amplía la separación a la norma completa. La clasificación se amplía antes de revisar cuotas. Falta verificar la ejecución. |
| 8895e3c | FECHASG cambia explícitamente el oráculo del par y separa el acumulado de pruebas. La huella sin plan.test.ts coincide. Pendiente conservar esas pruebas al integrar. |
| f6a2f40 | Se publica la consulta con denominadores y segunda revisión. La rúbrica requiere el contraste (12). |
| 0293f89 | OBSERVADOR hereda HECHOSC y separa pregunta y reformulación. Definición del arreglo, pendiente de verificar. |
| 23c3c05 | P confirma low/medium/high/high. F4-ALCANCE consta en d598131 con revisión SÍ. La CLI y el cotejo de reparaciones dejan (5), (6) y (9). |

## Órdenes ejecutadas

Desde la raíz, con `export TMPDIR="$PWD/tmp_codex" S=tmp_codex/salidas` y A y B iguales a los dos hashes del corte. Códigos del proceso evaluado. Las filas agrupadas indican el código de cada orden salvo excepción expresa. Los comandos de fixtures y las diez rutas de tests se conservan literalmente en los scripts de salidas.

| Orden | rc y salida resumida |
|---|---|
| `git rev-parse HEAD`, `git status --short` | 0 cada una. Punta fijada y estado limpio. |
| `git show <hash> > "$S/<hash>.txt"` por cada fila anterior | 0 las 38, individualizados en indice.txt. Revisé mensaje, motivación y diff con el filtro de rutas D33. |
| `node "$S/rango.mjs"` | 0. A17 22 hasta 5c4b6f1, A18 52/38/14/0. Esta comprobación de historial requiere Git. |
| `git log -1 --oneline --grep=G-MFA-MULTI "$B"`, consultas de historial, `git show`, `git diff` y lecturas acotadas con sed, grep, awk y Python de decisiones, planes, código, guías, recibos y skills | 0 para las consultas positivas. Los sondeos de ficheros ausentes, de salidas aún en curso y de patrones sin coincidencia devolvieron 1. Un primer recorte de hash incompatible con el shell dio 1 y se repitió con prefijos explícitos. |
| `git diff --check "$A" "$B"` y la misma con `-- herramientas .codex CLAUDE.md docs/DECISIONES.md` | 2 en el rango total por espacios en recibos archivados y 0 en las rutas indicadas. La primera vista con head daba 0 por la tubería. |
| `python3 -B "$S/huellas.py"` | 0. Coinciden los 12 acumulados y el corte de FECHASF sin tests/pipeline/plan.test.ts, SHA-256 7ad91b5a…9726f2. |
| `node "$S/pruebas.mjs"` y `node "$S/contrastes.mjs"` | 0 cada una, también con `GIT_DIR=/nonexistent`. Salidas git y sin en salidas. Se descartó la simulación inicial del índice y se repitió con un índice Git temporal real. |
| `sed -n '41,43p' docs/conocimiento/paginas/encargos-codex.md` y `node --input-type=module -e …` del punto 10 | 0 ambas. Instrucciones incompatibles. |
| `sed -n '8,35p' docs/evidencia/2026-12-14-baterias-controles.md \| python3 -B -` y `python3 -B "$S/piloto.py"` | 0 cada una en ambos entornos. 36 cruces, fronteras correctas, 480 + 120 + 12 = 612 por réplica, 1836 en tres. El caso del título común reproduce el punto 12. |
| `node herramientas/tarjetas.mjs comprobar` | 0 en ambos entornos. No detecta los casos semánticos 4 y 9. |
| `node herramientas/saber.mjs lint` | 0, 26 páginas, avisos de CLAUDE.md 40/40 y DECISIONES 30/30. Control adicional con GIT_DIR inválido, rc 1, «no es un repositorio git». Este comando de inventario usa git ls-files en saber.mjs:63. |
| `node --test` con las diez rutas de repetir.sh sin precargar dep.mjs | 1 en normal, 230/231, falta fast-check en el worktree. El intento sin Git se interrumpió a 120 s, sin rc de Node, tres canceladas. Se repitió resolviendo la dependencia instalada en el principal. |
| `bash "$S/repetir.sh"` | 0 del envoltorio por el último filtro. Los dos `node --import ./tmp_codex/salidas/dep.mjs --test …` dieron **0 con 246/246** y **1 con 245/246** respectivamente, sin cancelaciones. Para confinar las fixtures de os.tmpdir, solo esos hijos usan TMPDIR en salidas. Ver punto 7 y final-{git,sin}.txt. |
| Comprobación local del recibo con Python y `git status --short` | 0. Tabla e índice cubren los 38 hashes en orden. Solo se generaron artefactos en tmp_codex. |

Siguiente paso: el coordinador puede avanzar D33 hasta 23c3c05, registrar los 7 P2 y 5 P3 con dueño y pedir a Claude las correcciones para que Codex las verifique en la próxima tanda.
