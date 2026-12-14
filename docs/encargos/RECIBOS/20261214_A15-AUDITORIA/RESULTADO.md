# A15-AUDITORIA · Dictamen parcial D33

**Sin P1. Cuatro P2 y un P3 en 35e587e.** La pausa de F2 concuerda con las dependencias vigentes. Los ganchos responden a los eventos ensayados. La evidencia de activación en vivo se limita al testimonio sobre el checkout principal. El límite de dos funciona si los clientes comparten versión y configuración. El reloj atenúa saltos, pero sigue pudiendo cortar un trabajo al despertar.

Solo se dictaminan los cuatro pares siguientes. Los números de línea corresponden al hijo salvo mención expresa del padre. El worktree estaba en `8ae1f3312f3036b014b631ba4570390f5c947564`, rama `codex/auditoria-a15`.

| Cambio | Padre utilizado | Resultado |
| --- | --- | --- |
| `d70606b1b6501606faa958082db8fd5c1adbd91a` | `11506d55a76ef044948be74189a896fae1cada17` | Pausa documentada, sin bloqueo nuevo en código |
| `c30190458afa8e4551ada4a7b2a6eaf0d39ef5e8` | `d70606b1b6501606faa958082db8fd5c1adbd91a` | Configuración y decisiones reproducidas con datos |
| `4704391149705c1efee0d65a02cc6f15a40d2946` | `c30190458afa8e4551ada4a7b2a6eaf0d39ef5e8` | Solo cambia el relato de la prueba |
| `35e587e9290c540e932ce64ea9b3b2b1dba9ce35` | `09d794de661a91acc91c942060de19c35b962f9f` | Efecto parcial con cinco riesgos reproducidos |

`09d794d` se usa exclusivamente como base de comparación y cliente anterior. No se enjuicia su diff. Según D33 (`docs/DECISIONES.md:35`), corresponde al coordinador registrar los P2/P3 con dueño. Propongo a Claude, autor del cambio, para los cinco. El auditor verificará las correcciones. Esta selección discontinua no acredita el rango completo ni otras tandas. La marca queda intacta.

## Skills usadas

- `superpowers:using-superpowers` para comprobar la aplicabilidad y las restricciones del encargo.
- `superpowers:requesting-code-review` y su plantilla para comparar SHA, requisitos, severidad y pruebas. Revisión personal por la prohibición de lanzar agentes.
- `superpowers:verification-before-completion` para cotejar fuentes, repetir los ensayos y comprobar retornos, recursos y estado final.
- Consulté la cabecera de `encargo-codex`. Reserva el flujo al coordinador y excluye al ejecutor. No preparé, lancé, integré ni cerré encargos. Sin TDD de implementación por tratarse de una auditoría.

## Bloqueado

- Ningún bloqueo para el dictamen parcial. Quedan sin verificación independiente las vueltas A–D, la mesa temporal, los ensayos históricos de 624 órdenes, la confianza personal, las sesiones aprobadas, la cobertura real de otros worktrees y `apply_patch`. No examiné entregas antiguas ni el rediseño.
- No reproduje la suspensión física, la saturación histórica, el origen de los exit 143 ni el cierre de un bróker real. No accedí a procesos de usuario, cola compartida, secretos, entornos locales, almacenes, red, servicios ni bases. Los ensayos de señales y tiempos son simulaciones. El test original de cola usa hijos Node inertes en su propio directorio.
- No ejecuté la suite completa, `saber lint`, `pnpm verificar`, mutantes ni `frontera.test.mjs` completo. Las pruebas de frontera invocan el lanzador y una crea commits y cambia de rama (`herramientas/lib/frontera.test.mjs:223,241-282`). Revisé el diff, la sintaxis y la carga de la CLI con ayuda. No certifico el 29/29, el 302 + 4 ni la atribución de los fallos históricos.

## Cambiado

- `tmp_codex/RESULTADO.md` — este dictamen.
- `tmp_codex/salidas/plan.mjs` — contraste del grafo y cambio hipotético en memoria.
- `tmp_codex/salidas/hooks.mjs` — entradas JSON y dobles de Git y pjm para ambas revisiones.
- `tmp_codex/salidas/tiempo.mjs` — temporizadores simulados y funciones originales de ejecución y metadatos de cada versión.
- `tmp_codex/salidas/cola.mjs` — supervisores simulados con los módulos correspondientes y tickets locales aislados.
- `tmp_codex/salidas/repetir.sh` — repetición desde la raíz con las copias conservadas.
- `tmp_codex/salidas/ordenes.tsv` — órdenes agrupadas y códigos de salida.
- `tmp_codex/salidas/{d70606b,c301904,4704391,35e587e,35e587e^}/` — copias de ensayo extraídas de Git. No se ejecutó ninguna configuración de confianza.
- `tmp_codex/salidas/*.txt` — diffs, lecturas numeradas, contrastes y salidas. Las dos ejecuciones finales están en `normal.txt` y `sinGit.txt`.

Sin cambios versionados. En las órdenes siguientes `s=tmp_codex/salidas` y `TMPDIR="$PWD/tmp_codex"`.

## Encontrado

### Hallazgos de 35e587e

**A15-01 · P2 · Un cliente anterior puede admitir un tercer trabajo.** `herramientas/pesado.mjs:21,26,171-186`, `herramientas/lib/pesado.mjs:52-64`, `docs/conocimiento/paginas/cola-pesados.md:21-22`. Cada proceso decide su entrada. El padre, `herramientas/pesado.mjs:169-179`, comparte los tickets y comprueba margen, turno y cupo, pero carece de la comprobación de plazas. Con capacidad de CPU y memoria suficiente, el tercer cliente antiguo puede repetir la concurrencia que motivó el cambio. La variable también es local a cada cliente.

Prueba con `node "$s/cola.mjs"`, salida en `normal.txt:34-38,51`. A significa activo compartido, W espera y E exclusivo. Dos nuevos y un antiguo dieron `ultimo viejo 2000:1A,2A,3A`. Con dos antiguos y el nuevo al final, `ultimo nuevo 2000:1A,2A,3W`. Un tercer nuevo con máximo 3 también entró. Con máximo 1 para ambos salió `1A,2W`. El exclusivo antiguo mantuvo el orden `1A,2W,3W → 2E,3W → 3A`. El riesgo es de convivencia entre versiones, sin prueba de que haya ocurrido en la cola del usuario. Para verificar el arreglo, repetir en ambos órdenes con una política común de admisión o acotar explícitamente el despliegue a clientes actualizados.

**A15-02 · P2 · El reloj puede consumir los últimos 15 segundos durante el reposo.** `herramientas/lib/reloj.mjs:6-15`, `herramientas/codex.mjs:223-235,304`, `herramientas/pesado.mjs:262-293,340-346`, `docs/conocimiento/paginas/cola-pesados.md:34-36`. Cada intervalo aporta entre 0 y 15 000 ms. Un salto de suspensión sigue sumando hasta 15 s y una lectura tardía por otra causa pierde todo el exceso. Es el algoritmo explícito de `reloj.test.mjs`. La afirmación «solo tiempo despierto» y el supuesto de que todo salto largo implica suspensión exceden lo medido.

Pruebas con `node "$s/tiempo.mjs"` y `node "$s/cola.mjs"`, `normal.txt:27-28,31-33,43-45,48-49`. Tras 1.785 s normales y un salto puro de 10.800 s, Codex cortó con `rc=143 vencido=true seg=12585 desp=1800`. En el supervisor, 1.185 s sin actividad y el mismo salto dieron `1185000:1A 11985000:- 124/pesado: estancado/SIGTERM`. En sentido inverso, con 40 s despierto sin lecturas y tope de 30, salió `rc=0 vencido=false seg=40 desp=15`. Ambos patrones son sintéticos. Sin una señal adicional, dos intervalos idénticos no permiten distinguir sus causas. Verificar los dos extremos y precisar el significado de `segundos_despierto`.

**A15-03 · P2 · Un plazo no numérico deja al lanzador sin límite efectivo.** `herramientas/codex.mjs:223-226,253`. La conversión de `--timeout abc` da `NaN`. La comparación periódica siempre resulta falsa. Antes, el mismo dato llegaba a `setTimeout` y disparaba un corte temprano. La falta de validación es anterior. La pérdida del corte se introduce aquí.

Prueba con `node "$s/tiempo.mjs"`, `normal.txt:22,24`. En el padre hubo corte en la primera lectura simulada y `vencido=true`. En el hijo tras doce intervalos de 5 s, `antes_fin=0 cleanup=normal rc=0 vencido=false seg=60 desp=60`. El cierre a 60 s lo inyecta el ensayo. Conviene exigir un plazo positivo y finito antes de crear recursos y comprobar el rechazo de la entrada inválida.

**A15-04 · P2 · Un máximo negativo bloquea incluso a clientes posteriores bien configurados.** `herramientas/pesado.mjs:26,171-188,331-342`, `herramientas/lib/pesado.mjs:52-64`. El valor negativo sobrevive a `Number(...) || 2`. Ni con cero activos se cumple `0 < -1`. El primer pendiente conserva prioridad y todavía no se ha armado el tope de ejecución. Una fracción permite redondear hacia arriba en la práctica.

Prueba con `node "$s/cola.mjs"`, `normal.txt:39-40`. Con máximo −1 solo en el primero y margen disponible, tras cinco sondeos apareció `negativo 10000:1W,2W`. El ensayo interrumpió ambos y obtuvo `130,130 tickets 0 timers 0`. Con 2,5 se observó `fraccion 0:1A,2A,3A`. La persistencia mientras siga vivo el primero se deduce de la condición. Validar un entero positivo antes de publicar el ticket evitaría bloquear a terceros.

**A15-05 · P3 · Un cierre entre sondeos puede acreditarse como puntual tras el vencimiento.** `herramientas/codex.mjs:224-235,253,304`. Se revisa cada 5 s y al cerrarse el hijo se cancela el intervalo sin contrastar el plazo final. En condiciones normales puede haber casi 5 s de retraso si el plazo no es múltiplo de cinco.

Prueba con `node "$s/tiempo.mjs"`, `normal.txt:21,23,25-26`. Con plazo de 6 s y cierre a 8 s, el padre cortó en 6 con `rc=143 vencido=true`. El cambio devolvió `rc=0 vencido=false seg=8 desp=8`. Con plazo de 10 s, el cierre a 9 pasó y el de 10 cortó en el ensayo. Verificar un último intervalo ajustado al tiempo restante y el estado que se guarda al cerrar.

### Congelación en d70606b

- El único cambio está en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md:66-69`. La pausa alcanza ambas familias y reparaciones. Es coherente con la elección explícita, los rangos, la separación de dimensiones y la prohibición de aprobar vacíos de las líneas 70–85 y de `docs/empresa/plan-de-empresa.md:187-199`. El diseño aprobado en D34 sigue siendo la referencia en esa fecha. La pausa evita consumir resultados todavía pendientes.
- El Plan 5, líneas 129–131, y el plan de ejecución en paralelo, líneas 105–109, remiten a la tabla única y exigen dependencias hechas. La excepción de coordinación para consumir un informe no alcanza estas familias. Siguen vigentes la sincronización diaria estable para fase 3 y la congelación previa para fase 6.
- `herramientas/tarjetas.json:79,93-101,154-155,162,164` tiene seis entradas en curso, base, B y C por familia. Las siete dependientes directas son exactamente D1-PLANTILLAS, F2-LITERALIDAD, F2-REVISION, I2-NUBE-ESCRITOS, I2-WORD, F6-V12 y P6-ENSAYO. Hay otras 14 indirectas, entre ellas F3-SEGUNDA-LECTURA y F6-PUBLICAR. No se les atribuye una orden directa.
- `node herramientas/tarjetas.mjs comprobar` devolvió 0 en la copia. `siguientes` ofreció 19, ninguna afectada. El padre tenía idénticas herramientas. `node "$s/plan.mjs"` dio `interseccion []` y, al cambiar únicamente los seis estados en memoria a pendiente, `errores 0` y las seis ofrecidas (`normal.txt:1-4`). `herramientas/lib/tarjetas.mjs:3,128-130` filtra estado y dependencias. El Plan 5 documenta una instrucción operativa. La salida de selección no prueba un veto de lanzamiento, una cancelación ni el estado de una mesa privada. La cuarta vuelta mencionada carece de fila D en esas fuentes. Esto no prueba que no existiera.

### Ganchos en c301904 y 4704391

- D18 en `docs/DECISIONES.md:20` amplía a Codex las reglas neutrales. `.claude/settings.json:3-9` ya denegaba las formas de Git indicadas. `.codex/hooks.json:3-21` define SessionStart con 15 s y PreToolUse para `^Bash$` con 10 s. Ambos llaman por ruta absoluta a `/Users/fonsi/Documents/n8nJuridico/herramientas/gancho.mjs`. Se fija el script principal, no la confianza de cada ruta ni el contenido futuro de ese script. El padre solo tenía `.codex/config.toml` y carecía de las acciones nuevas.
- `herramientas/gancho.mjs:29-37,47-69,86,283-299` toma el estado y el resumen desde la raíz del script. La evaluación de escrituras recibe el cwd del evento y el hogar. `herramientas/lib/normas.mjs:60-67,285-293` usa las reglas puras de Git y la protección de la carpeta de emergencia. Esto concuerda con `docs/conocimiento/paginas/ganchos.md:49-50`. No activa el advisor, context-mode, la norma de segundo plano ni Stop.
- `node "$s/hooks.mjs"` usa las dos copias, lee el mando de cada evento, coteja la ruta y ejecuta solo el manejador local contra JSON. Git y pjm se simulan dentro del proceso. Las cadenas de prueba nunca llegan a un intérprete. En ambos SHA se obtuvo `puras D18 18/18`, `SessionStart brief+estado y fallo+estado: OK`, `documentado deny`, `escritura D32 deny`, `lectura D32 silencio`, `otro archivo deny` dentro de la carpeta protegida e `inocuo silencio` (`normal.txt:5-20`). Un evento ajeno a Bash produjo silencio al pasarlo directamente al manejador. Esto no determina cómo lo entrega Codex.
- `4704391` cambia únicamente `docs/conocimiento/paginas/ganchos-codex.md:29-33`. En las líneas 23–33 constan la aprobación, el ensayo parcial que excluye órdenes compuestas en variables y una denegación anidada en el checkout principal. El texto y el mensaje de commit son evidencia declarada por el autor. La denegación es reproducible como decisión, sin demostrar la entrega en vivo de ambos eventos. La aprobación por ruta descrita no se puede extrapolar a los worktrees. Tampoco se ha probado aquí que ninguno pueda tener aprobación propia. Mantengo abierta la cuestión de `apply_patch`. No hay un fallo adicional probado en estos dos commits.

### Controles positivos y límites de la prueba de 35e587e

- `tiempo.mjs` evalúa en memoria las funciones extraídas de cada fuente, incluido el armado de META, con hijo, limpieza, reloj, Git y escritura simulados. A los 1.800 s ordinarios hubo corte. Un salto de tres horas después de 5 s con tope de 30 produjo `seg=10805 desp=20` y terminó sin corte. En cierre, señal, error y vencimiento quedaron cero temporizadores y oyentes de señal, y se cerró el log una vez. En el error simulado de creación del hijo no se llamó a la limpieza del bróker ni hubo META. El resultado prueba la ruta de control, sin certificar procesos externos.
- `cola.mjs` evalúa el cuerpo de cada supervisor con su biblioteca, temporizadores y mediciones simulados, PID ficticios y tickets reales en directorios privados de ensayo. En la cola homogénea `1A,2A,3W` pasó a `2A,3A` al liberarse la primera plaza. Un exclusivo pendiente bloqueó al siguiente y entró solo. Un cupo agotado impidió ocupar incluso la segunda plaza. La espera de 22 s precedió a un plazo activo de 6 s que venció en el segundo 28 (`normal.txt:34,41,50-51`).
- Desaparecida la medición de procesos, siguió operativo el tope de 90 minutos. Los bytes y el avance de CPU reiniciaron la inactividad. Con `--sin-estancado` siguió operando el límite total. El grupo resistente recibió SIGTERM y SIGKILL tras 10 s de gracia. Todos los escenarios acabaron con cero tickets y temporizadores (`normal.txt:34-51`). La salida 124 corresponde al supervisor y la 130 a la interrupción de limpieza del ensayo.
- Observaciones heredadas, excluidas del recuento. `docs/conocimiento/paginas/cola-pesados.md:14,23-25,38,41-42` ya prometía separación de 10 s, sugería una excepción para exclusivos sin medición y atribuía a lanzar opciones de pesado pese a indicar también que queda fuera. La simulación permitió dos altas en el mismo instante con mediciones instantáneas y dejó esperando al exclusivo sin memoria medida. El lanzador usa su plazo propio de 1.800 s por defecto. El plan de ejecución en paralelo, líneas 79–81, aún exige evitar la suspensión.

## Órdenes ejecutadas

Retornos del comando de prueba, separados de los códigos de los hijos simulados. `salidas/ordenes.tsv` conserva la orden literal de cada grupo y su rc, incluidos filtros y extracciones. Los identificadores remiten también a `salidas/<id>.txt`. Los grupos con varias líneas conservan los saltos de la orden original.

| Orden o grupo | rc | Salida resumida |
| --- | --- | --- |
| `pwd`, `ls`, `rg` de orientación, `mkdir -p tmp_codex/salidas` | 0 al terminar | La consulta inicial de salidas indicó directorio ausente antes de crearlo |
| `cmd1`, `skills`, `lecturas`, `cmd4` con `wc`, `cat`, `grep`, `rg`, `sed`, `git rev-parse HEAD`, `git status --short`, `node -v` | 0 cada grupo | Reglas, D33, guías, estado limpio y Node v24.22.2 |
| `git show d70606b --format=fuller --no-ext-diff` | 0 | 1 archivo |
| `git show c301904 --format=fuller --no-ext-diff` | 0 | 8 archivos |
| `git show 4704391 --format=fuller --no-ext-diff` | 0 | 1 archivo |
| `git show 35e587e --format=fuller --no-ext-diff` | 0 | 8 archivos |
| `cmd9–13`, `cmd15–18`, `cmd20`, `cmd25–29` con `git log -1`, `git show`, `git grep`, `git diff --exit-code`, `git ls-tree`, `git archive`, `tar`, `cmp`, `nl`, `grep`, `head`, `tail`, `sed` | 0 cada grupo | Padres, copias, líneas y restricciones. Para d70606b se extrajo solo herramientas al faltar hooks.json. Las búsquedas sin coincidencias se contrastaron con el árbol y las fuentes |
| `identidad` con `git show <rev>:<ruta> \| cmp - <copia>` y `git diff --exit-code` | 0 | 48, 48, 48, 50 y 48 fuentes cotejadas respectivamente, más hooks, guía y package |
| `node herramientas/tarjetas.mjs siguientes` y `node herramientas/tarjetas.mjs comprobar` desde la copia de d70606b | 0 ambas | 19 y tabla correcta |
| Creación local con `cat` de los cuatro ensayos y `repetir.sh` | 0 cada una | Solo material de prueba |
| `node "$s/plan.mjs"` y `node "$s/hooks.mjs"` | 0 ambas | Grafo, 18/18 y ambos eventos |
| `node "$s/tiempo.mjs"` y `node "$s/cola.mjs"` | 0 ambas, también ampliadas | 13 escenarios del lanzador y 18 de cola |
| `node --test "$s"/{c301904/herramientas/lib/normas,35e587e/herramientas/lib/{reloj,pesado}}.test.mjs` y repetición con `GIT_DIR=/nonexistent` | 0 ambas | 51/51 cada vez, 0 omitidas |
| `frontera` con `node --check` de gancho en ambos SHA y de frontera, `node "$s/35e587e/herramientas/codex.mjs" --help` y cotejos | 0 | Sintaxis y carga correctas |
| `sh "$s/repetir.sh" > "$s/normal.txt" 2>&1` | 0 | Ensayos y 51/51 |
| `GIT_DIR=/nonexistent sh "$s/repetir.sh" > "$s/sinGit.txt" 2>&1` | 0 | Ensayos y 51/51 |
| `cotejo`, `validacion` con `head -51`, `cmp`, `git diff --exit-code --stat`, `git status --short`, `git rev-parse` | 0 | Las 51 líneas de escenarios coinciden. Árbol versionado limpio y misma rama |

Siguiente paso: Coordinación registra A15-01 a A15-05 con Claude como responsable y solicita la verificación independiente de los arreglos, manteniendo fuera las tandas no revisadas.
