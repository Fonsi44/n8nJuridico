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

# H16-GANCHOSL — Cerrar la confirmación huérfana y las ventanas del arnés

## Antecedentes

Continúa la reparación de #0153 tras la revisión de J en `tmp_codex/salidas/resto-j-revision.md`. Lee `ENCARGO.md` y `RESULTADO.md` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSJ/` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` de `docs/conocimiento/paginas/`.

Usa como base el `codex.diff` del recibo J, SHA256 `a4a9b7b8b90c313fd7819c44bf7b8f64352b9bedf25778c710c8b20af40fbc82`. Comprueba la huella y aplica el diff en el worktree propio de L. Si la base cambia, adapta allí las rutas autorizadas y deja constancia. Conserva el recibo, la rama y el worktree de J. Usa `tmp_codex/mesa-resto/analisis-0153-confirmacion-j.md` y `tmp_codex/salidas/coord-huerfano.{mjs,log}` como material de apoyo, con el alcance fijado en este encargo.

## Lo que hay que hacer

1. **Confirmación huérfana.** Mantén el aviso recuperable hasta que el dueño someta la operación irreversible de confirmación de su generación, incluso si ya publicó la respuesta completa y muere antes de someterla. Una respuesta parcial o fallida carece de autoridad para confirmar. Una operación que el dueño ya sometió puede concluir y se resuelve por su estado efectivo. Lanzar un auxiliar o verificar la vigencia del PID antes de mutar deja abierta la carrera. Conserva el control del plazo sin trasladar E/S bloqueante al supervisor. Prueba la muerte justo antes de someter la operación, reanudando al confirmador antiguo primero sin sucesor y en otra ejecución después de que un sucesor adquiera. Observa por separado la publicación, la salida del supervisor y el historial. Conserva el caso ya confirmado y demuestra que la recuperación consume solo el aviso pendiente. En `ganchos.md`, ajusta únicamente la descripción de esta frontera, conforme a D21.
2. **Registro de grupos.** El rescate debe acreditar la titularidad de los grupos o su contención verificable desde el arranque. Un registro escrito por el supervisor después de crear el grupo puede perderse si el supervisor muere entre ambos pasos. Prueba ese intervalo con una barrera observable e identifica el proceso de prueba desde un observador independiente del inventario de rescate. Comprueba que se recogen el grupo y sus auxiliares antes de declarar completada la limpieza y que el grupo centinela ajeno sigue vivo. En la repetición general de coordinación sobre J falló el caso de grupo sin líder con stdout cerrada (línea 645). Salió con código 2 y el arnés observó que no quedaban procesos vivos antes de intervenir, pero apareció el diagnóstico de fallo de sondeo en lugar del bloqueo ordinario. Corrige esa intermitencia de Darwin dentro del presupuesto de cierre. Distingue un fallo transitorio de un error persistente y de la desaparición acreditada. Solo `ESRCH` al sondear acredita ausencia. Mantén el código 2 y el diagnóstico de limpieza ante un error persistente si el canal lo permite. Repite varias veces ambos casos de grupo sin líder dentro del presupuesto y registra por ejecución el código, el resultado del sondeo, la presencia de procesos antes del rescate y el diagnóstico observado.
3. **Cancelación de barreras.** Haz cancelables las propias esperas de las barreras concurrentes y registra las tareas que abren antes de aguardarlas. Tras el vencimiento, la espera de recogida también queda sujeta al límite exterior, incluso con `exit` y `close` ya resueltos. Fuerza que cada participante falle antes de liberar su barrera y acredita la cancelación, el asentamiento de las tareas y la retirada del temporal después de recoger los procesos y tareas que lo usan.
4. **Oráculo de 8 s.** Acredita con reloj monótono y observaciones internas que stdin abierta, precheck suspendido, canales de diagnóstico y evaluador sin `close` quedan resueltos y sus grupos recogidos dentro del plazo interno de 8 s. Un umbral exterior cercano a 9 s no acredita este límite. Conserva por separado la salida antes de los 10 s de los clientes y el rescate dentro del techo de 12 s del arnés.

Mantén el corpus anterior, el código de bloqueo y el protocolo de los clientes. Usa procesos Node e insumos sintéticos y sincroniza los intercalados con barreras. Conserva las dependencias y los controles vigentes.

## Comprobación previa

Cotejé los tres archivos del dictamen y la reproducción, y comprobé el SHA256 y `git apply --check` del diff de J en `b53fd84`. La reproducción de coordinación observó que, tras morir el supervisor, el historial avanzó de `["previo"]` a `["previo", "0"]` al reanudar al confirmador sin sucesor. Acredita los resultados rojos de L sobre J antes de corregir. Postgres queda fuera porque se prueban procesos, protocolo local y estado sintético.

Complejidad: alta (confirmación concurrente, rescate y medición interna)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Archivos que puedes tocar

- `herramientas/gancho.mjs`
- `herramientas/lib/gancho-pretool.test.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tmp_codex/RESULTADO.md`

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/gancho-pretool.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/advisor.test.mjs herramientas/lib/ganchos.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`

## Aceptación

Los cuatro casos nuevos acreditan la frontera de confirmación, el cierre del intervalo de registro, la cancelación de las barreras y el plazo interno exacto. Los casos previos se conservan. Registra base y huella de J, rojo y verde, estado del historial y los grupos, mediciones internas y exteriores y resultado de cada puerta en `tmp_codex/RESULTADO.md`.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
