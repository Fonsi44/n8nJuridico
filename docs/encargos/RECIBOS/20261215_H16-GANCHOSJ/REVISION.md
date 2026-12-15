# H16-GANCHOSJ · #0153

integrar la rama: NO
verificado: SÍ (40 focales y 76 de advisor aprobadas, 405 de 406 de herramientas, saber lint correcto, pnpm verificar --sin-mutantes con 2295 aprobadas y una omitida. Diez repeticiones adicionales de ambos casos sin líder).

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12).

## Hallazgos

1. P2. En herramientas/gancho.mjs, líneas 38 a 40, 294 y 503, el confirmador puede renombrar después de morir el supervisor. Repetí el caso deteniéndolo antes de rename, sin sucesor. El historial pasó de ["previo"] a ["previo","0"] al soltarlo. La reserva sustituida de G sí queda protegida. El dueño debe someter la operación irreversible tras publicar. Si muere antes, conservar recuperable el aviso. Una operación ya sometida se resuelve por su efecto.
2. P2. En herramientas/lib/gancho-pretool.test.mjs, líneas 55 a 56, se registra el grupo tras crearlo. Una muerte entre ambos pasos deja al rescate sin constancia del grupo independiente. Acreditar contención o titularidad desde la creación.
3. P2. Mi repetición general falló en la línea 645 del caso sin líder con stdout cerrada. Se esperaba bloqueo ordinario y llegó el diagnóstico de fallo de sondeo. Código 2 a los 552 ms, sin vivos antes del rescate. Los dos casos sin líder pasaron en las diez repeticiones aisladas. Resolver la intermitencia sin interpretar un error de sondeo como ausencia.
4. P3. Las barreras de las líneas 578 y 587 pueden seguir esperando al cancelar. Acreditar la cancelación y recogida acotada de las tareas antes de retirar temporales.
5. P3. El límite exterior de 9 s en la línea 414 no acredita los 8 s internos. Medirlos también en las pruebas de canales y evaluador suspendido.

Solo las tres rutas previstas. Cotejada restauración exacta del árbol 71fbdb8c8f7f315006aafe11f08bc80c3bb71bad. Sin archivo productivo puntuable por mutación.

Aprendido: nada nuevo

## Commit

fix(ganchos): vincular la confirmación a la reserva y comprobar el cierre

Entrega devuelta por la confirmación huérfana y la verificación incompleta del cierre.
