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
