# H16-GANCHOSJ — Proteger la generación de la reserva y cerrar el intento completo

## Antecedentes

Repara #0153 tras la devolución de G descrita en `tmp_codex/salidas/resto-g-revision.md`. Lee `ENCARGO.md` y `RESULTADO.md` del recibo `docs/encargos/RECIBOS/20261215_H16-GANCHOSG/` y las páginas `ganchos.md`, `ganchos-codex.md` y `gancho-advisor.md` de `docs/conocimiento/paginas/`.

Usa como punto de partida explícito el `codex.diff` del recibo G, SHA256 `05f920015088b9de702d035ced266c07ab79e775005c6609196a10cfb401960b`. Comprueba la suma y aplícalo en el worktree propio de J. Si la base ha cambiado, adapta allí los archivos permitidos y documenta el cotejo. Conserva el recibo, la rama y el worktree de G. Coordinación coteja la secuencia con H16-GANCHOSH, H16-GANCHOSI y H11-GANCHO-ADVISOR.

Usa como material de apoyo `tmp_codex/mesa-resto/regla-h16-ganchosg.md`, `tmp_codex/mesa-resto/ampliacion-regla-0153.md` y la reproducción `tmp_codex/mesa-resto/reserva-0153.mjs`. Coordinación reprodujo que un evaluador antiguo llega a dejar su entrada dentro de la reserva del sucesor y que esa entrada persiste tras confirmar el sucesor. La reproducción aísla la lógica de la reserva. El corpus focal debe acreditar además el comportamiento de los procesos y del arnés.

## Lo que hay que hacer

1. Vincula cada reserva de sesión a una generación única y al supervisor original. La generación debe seguir siendo propietaria en el momento efectivo de actualizar el pendiente, confirmar los avisos o liberar la reserva. Coordina cada mutación con la sustitución de la generación para cerrar la carrera entre comprobar el propietario y actuar. Si un supervisor muere, el evaluador antiguo y cualquier finalización atrasada deben ser incapaces de cambiar el estado del sucesor o los avisos confirmados. Conserva la recuperación de pendientes, el máximo de cinco, el reinicio por compactación y la confirmación posterior a la publicación completa.
2. Mantén un plazo absoluto interno de 8 s desde antes de leer stdin. Reserva tiempo dentro de él para verificar la desaparición de los grupos propios completos, incluidos los auxiliares de un líder que ya salió. Señaliza y verifica por separado. Distingue ausencia confirmada, persistencia y errores de señalización o sondeo. Un fallo de limpieza conduce al código de bloqueo 2 y su diagnóstico es de mejor esfuerzo. Se conserva el bloqueo 2 ante timeout, fallo de canal o publicación parcial. Los dos canales de salida y el IPC están sujetos al presupuesto. Conserva el protocolo ordinario con una sola respuesta y los 10 s de ambos clientes.
3. Extiende la cancelación del arnés a cada barrera, espera de E/S e intento anidado, incluso si ya se resolvieron `exit` y `close` del proceso exterior. Registra los procesos y sus grupos antes de esperar. El intento anidado hereda la cancelación y el presupuesto restante de su ámbito exterior. Verifica que el rescate alcanza a los grupos registrados, recoge los procesos y retira después los temporales. Conserva el techo de 12 s por intento, con margen para su rescate, la aserción de respuesta antes de 10 s y la cobertura de ambos reintentos.
4. Amplía el corpus focal con los cuatro casos siguientes. Usa procesos Node e insumos sintéticos, barreras verificables en lugar de pausas estimadas y reloj monotónico. Distingue siempre la limpieza propia observada de la limpieza de rescate del arnés.

   - Detén A tras adquirir y antes de escribir su generación. Termina su supervisor, deja que B recupere la sesión y prepare su pendiente y reanuda A. Solo B conserva la propiedad. Comprueba que su pendiente y el historial siguen intactos tras la mutación obsoleta. Haz el intercalado también con confirmación y liberación obsoletas. Si se separan comprobación y escritura, fuerza el traspaso entre ambas. B confirma y retira su reserva sin restos de A.
   - Termina al líder de un grupo dejando vivo un auxiliar propio. Acredita que el grupo entero y el auxiliar hayan desaparecido al terminar el supervisor, dentro de su plazo y antes del rescate externo. Repite con un canal de publicación fallido. Un grupo centinela de la prueba sigue vivo. Mediante un doble inerte comprueba que un fallo de señalización o sondeo no se registra como ausencia.
   - Desde una barrera exterior, arranca un intento anidado con un auxiliar suspendido. Cuando el anidado esté registrado, deja que se resuelvan `exit` y `close` del proceso exterior manteniendo pendiente la barrera. Agota o cancela el ámbito exterior. Comprueba que sus esperas se interrumpen, que ambos grupos quedan recogidos y sus temporales desaparecen dentro del presupuesto exterior y que quedan observados los rechazos de todas las promesas iniciadas.
   - Solapa dos intentos con avisos diferentes en la misma sesión. El primero publica, confirma únicamente su aviso y libera la reserva antes de que el segundo adquiera. El segundo adquiere, falla al publicar y sale con código 2. Un nuevo intento que pueda encontrar los dos avisos recupera únicamente el del segundo y lo confirma. Una repetición adicional no muestra ninguno. Acredita solapamiento temporal y adquisición serial con barreras y coteja los avisos confirmados en cada fase.

5. Conserva los casos anteriores de publicación grande drenada y saturada, stdout y stderr por separado, inicialización temprana, stdin abierta, evaluador sin `close`, muerte anterior a la reserva y suspensión de cada reintento. Conserva las decisiones ordinarias de D18, D32 y D33. Actualiza el apartado de PreToolUse de `ganchos.md` conforme a D21 con el alcance del presupuesto, las generaciones de las reservas, la confirmación y la limpieza verificable.

## Comprobación previa

La revisión de G identifica tres P2 y una carencia de cobertura. Cotejé el SHA256 del recibo y `git apply --check` en `7f284a7`. El parche contiene las tres rutas de proyecto permitidas. Las pruebas rojas de J se observan después de aplicar G y antes de corregir. Registra el alcance de cada reproducción y cualquier limitación. Postgres queda fuera porque se comprueban procesos, protocolo local y estado sintético.

Complejidad: alta (reserva concurrente, propiedad de procesos y cancelación anidada)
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

Los cuatro casos nuevos acreditan la propiedad de generación, la desaparición del grupo, la cancelación del ámbito exterior completo y la confirmación de avisos en concurrencia. Los casos previos se conservan. Registra base y huella de G, rojo y verde, código, observación de ambos canales, duración, estado del grupo antes de cualquier rescate y resultado de cada puerta en `tmp_codex/RESULTADO.md`.

No pares a preguntar. Si hay un bloqueo, déjalo registrado en `tmp_codex/RESULTADO.md`.
