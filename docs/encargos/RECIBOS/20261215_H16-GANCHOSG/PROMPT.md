# Reglas del coordinador (valen para todo encargo)

1. Lee AGENTS.md, docs/README.md y las páginas de docs/conocimiento/ que cite el encargo antes de empezar.
2. No hagas commit, push, merge, rebase ni cambios de rama: lo hace el coordinador tras auditar.
3. TDD: primero el test en rojo por el motivo esperado, luego el código mínimo, luego verde.
4. Toca solo los archivos de «## Archivos que puedes tocar». Si necesitas otro, no lo toques: anótalo.
5. Ningún comando de más de 5 minutos. Trabaja por tandas y anota el avance.
6. Temporales en tmp_codex/ (TMPDIR="$PWD/tmp_codex"). Nada fuera de este worktree.
7. Fuentes web: respeta robots.txt y los límites de uso; nunca saltes un 403 ni un CAPTCHA. No llames a APIs de pago.
8. Secretos: nunca en el repositorio; solo en .env.local, que no se versiona.
8b. Solo un MCP, context-mode (D22, propietario, 14/12: obligatorio). El resto, por CLI. Memoria del proyecto, únicamente para consulta y desde el repo principal (el worktree no
    tiene los eventos): `cd /Users/fonsi/Documents/n8nJuridico && pjm brief`, `... && pjm search "<tema>"`,
    `... && pjm precheck <archivo>`. Decisiones y fallos van a RESULTADO.md; el coordinador los registra.
8c. context-mode es obligatorio para toda salida de más de ~20 líneas (tests, logs, JSON, diffs, archivos grandes):
    ejecútala con ctx_execute o ctx_batch e imprime solo la conclusión; para buscar en lo ya indexado, ctx_search.
    Si además debe quedar en el recibo, redirígela a tmp_codex/salidas/<nombre>.txt. Nunca vuelques salidas enteras.
8d. Los tests no dependen del .git del repositorio. Compruébalos también con GIT_DIR=/nonexistent.
8e. Las herramientas de herramientas/ son Node puro y no importan TypeScript del producto.
8f. Code mode (propietario, 14/12): cada llamada reenvía todo el contexto. Agrupa las órdenes de un paso
    en un solo bloque de código, no una llamada por orden; y filtra dentro del propio código (contar, buscar,
    resumir) para devolver solo la conclusión.
8f. En local, verifica en una base temporal propia del Postgres Docker en 127.0.0.1:5433. La base del proyecto no se toca. Nunca uses otro servidor de la máquina.
8g. Stryker solo sobre los archivos del encargo, con umbral ≥ 85 %. Usa pnpm verificar --sin-mutantes y nunca el Stryker global.
8h. Está prohibido llamar a la API de Anthropic.
9. Antes de terminar ejecuta los tests y las comprobaciones que pida el encargo y copia su salida resumida.
10. No pares a preguntar: decide de forma conservadora y explica la decisión.
10b. Usa siempre las skills aplicables (D23): las que cite el encargo, las del repo (.agents/skills) y las
     globales (superpowers, etc.). Carga cada una solo cuando la necesites.
11. No envíes mensajes de avance. Al terminar escribe tmp_codex/RESULTADO.md con estos apartados:
    ## Skills usadas (cuáles y en qué paso; las del encargo como mínimo)
    ## Bloqueado (lo que no pudiste hacer y por qué)
    ## Cambiado (archivo por archivo, una línea cada uno)
    ## Encontrado (bugs, dudas y decisiones conservadoras que tomaste)
    ## Órdenes ejecutadas (cada orden con su código de salida)
    Siguiente paso: <una línea>

---

# H16-GANCHOSG — Cerrar cada intento PreToolUse bajo un solo plazo

Complejidad: alta (plazo, publicación, identidad y limpieza de procesos concurrentes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Repara #0153 tras la segunda devolución, recogida en `tmp_codex/salidas/h16e-revision.md`. Aplica la regla general y el corpus de `tmp_codex/mesa-resto/regla-h16-ganchosg.md`. H16-GANCHOSC fue devuelta en `8fe26b9` y E conserva su reparación de inicialización, IPC y recordatorios como antecedente. Lee `ENCARGO.md` y `RESULTADO.md` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSE/` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` de `docs/conocimiento/paginas/`.

Usa como punto de partida explícito el `codex.diff` del recibo E, SHA256 `fc4824ee9c12bf3d9e297aa8de27a8c929042fb35b0169d16fa8a2f0f583a7ce`. Compruébalo y aplícalo en el worktree propio de G. Si hay desvío de base, adapta allí solo los archivos permitidos y documenta el cotejo. Conserva el recibo, la rama y el worktree de E. Coordinación coteja el orden con H16-GANCHOSF y H11-GANCHO-ADVISOR.

## Lo que hay que hacer

1. Organiza cada entrada supervisada alrededor de un intento con identidad, plazo absoluto y dueño de sus recursos. Desde antes de leer stdin, el presupuesto interno de 8 s de E cubre arranque, evaluación, recepción de resultado, publicación y cierre. Reserva dentro de ese presupuesto el tiempo para recoger el grupo. El supervisor conserva la capacidad de vencer el intento aunque la E/S quede atascada. Incluye stdout y stderr en el mismo contrato. Una escritura potencialmente bloqueante queda fuera del camino que aplica el plazo. Respeta los 10 s configurados en ambos clientes.
2. Usa una única terminación del intento. La entrega ordinaria exige la respuesta completa de protocolo en stdout confirmada dentro del plazo. Un timeout, error de canal o cierre prematuro conduce al código de bloqueo 2 vigente, incluido el caso de salida parcial. Mantén un máximo de una respuesta de protocolo por intento. Coordina la terminación de los procesos y el estado de la reserva sin depender de un callback de salida, del diagnóstico de stderr ni de recibir `close`. El diagnóstico se intenta si queda tiempo, con el mismo límite y sin bloquear la limpieza. Recoge solo el evaluador y los auxiliares que pertenecen al intento.
3. Entrega al evaluador la identidad original del supervisor por el canal privado de arranque. La titularidad de la reserva procede de esa identidad, incluso si cambia `process.ppid`. Si el supervisor propietario desaparece antes de la reserva o durante ella, el intento no puede dejar un titular ajeno que las siguientes ejecuciones consideren vivo. Confirma los recordatorios solo con publicación ordinaria completa. Conserva la recuperación de reservas, el máximo de cinco, el reinicio por compactación y la titularidad en ejecuciones concurrentes.
4. Aplica en el arnés un ciclo de vida común a todos los intentos, incluidos ambos reintentos. Registra supervisor, evaluador y auxiliares en el momento oportuno, antes de esperar el resultado. Toda espera debe tener plazo. Cuando se agote, el arnés termina y recoge los grupos que creó y retira sus temporales, aunque un intento no produzca `close`. Utiliza el techo de rescate de 12 s por intento ya usado en E. El techo del arnés sirve para detectar un fallo del supervisor y deja intacta la aserción de salida antes de 10 s.
5. Actualiza el apartado de PreToolUse de `ganchos.md` conforme a D21. Documenta el alcance del presupuesto, cuándo se confirma la publicación y cómo se recuperan los recordatorios pendientes de un intento fallido.

## Comprobación previa

La revisión de E verifica cuatro hallazgos mediante lectura. Cotejé SHA256 y `git apply --check` del diff E en `48ac093`. El diff modifica los dos archivos de la tarea. Los rojos con procesos y canales reales quedan para el worktree de G, con E aplicado y antes de corregir. Consulta el corpus previo para establecer los oráculos y registra las observaciones o las limitaciones de reproducción. Conserva la inicialización temprana y las decisiones ordinarias de D18, D32 y D33. Los clientes y sus plazos quedan fuera de los archivos permitidos.

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `herramientas/lib/gancho-pretool.test.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tmp_codex/RESULTADO.md`

## Tests

Usa procesos Node e insumos sintéticos. Sincroniza con eventos del proceso en lugar de pausas estimadas. Postgres queda fuera de las pruebas focales porque se observa el protocolo local y el ciclo de vida.

- Prueba el flujo ordinario y una salida grande drenada. Debe haber una sola respuesta de protocolo y se confirma el aviso.
- Detén el consumo de stdout con un mensaje mayor que la capacidad de la tubería y prueba también stdout cerrada. La respuesta parcial implica bloqueo 2, sin segunda respuesta ni confirmación del aviso.
- Provoca un fallo de evaluación con stderr cerrada y repítelo con stderr saturada. Comprueba bloqueo 2 aun sin diagnóstico. En los casos de salida fallida acredita que terminó antes de 10 s y que sus procesos desaparecieron antes del rescate del arnés.
- Repite el fallo temprano de inicialización, la entrada que queda abierta y la ausencia de `close` del evaluador. Comprueba el mismo plazo y el aviso pendiente en la siguiente ejecución.
- Interrumpe el supervisor en un punto sincronizado anterior a la reserva. Comprueba que la reserva no adopta otra identidad y que la siguiente ejecución recupera el aviso y lo entrega una sola vez.
- Suspende por separado el primer reintento y el segundo. El arnés vence, rescata su grupo y alcanza la limpieza de sus temporales.
- Haz coincidir dos intentos sobre una sesión, uno con publicación completa y otro con fallo. Comprueba que se respeta la titularidad, que los avisos se confirman al completar su publicación y que el intento fallido deja su aviso recuperable.

- `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`

## Aceptación

El mismo contrato demuestra los cuatro hallazgos de E y conserva los casos de C y E. No queda ninguna espera de salida, IPC o cierre que impida vencer y limpiar el intento. Los recordatorios siguen disponibles cuando falle la publicación. El alcance de las decisiones, el formato de la salida ordinaria y los plazos configurados de los clientes conservan su comportamiento. Registra rojo y verde, base y suma del diff, duración por caso, estado de los procesos y resultado de cada puerta en `tmp_codex/RESULTADO.md`.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
