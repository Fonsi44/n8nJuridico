# H16-GANCHOSG · #0153

verificado: SÍ (30 pruebas focales, 76 de advisor, 396 de herramientas, saber lint y pnpm verificar --sin-mutantes con 2295 aprobadas y una omitida. Reproducción sintética de la carrera. Restauración exacta del árbol 21bc7a9d406243e6c900182e1e734cd581a7631f desde el diff).
integrar la rama: NO

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12).

## Hallazgos

1. P2. En herramientas/gancho.mjs, línea 322, la escritura del pendiente puede recrear la entrada del titular anterior en la reserva que lo sustituye. Reproduje la carrera aislando las funciones del parche con una sesión sintética y un PID terminado. Entre la adquisición y la escritura del antiguo titular, el sucesor recupera el directorio. Tras reanudar al antiguo aparecen las dos entradas y tras confirmar el sucesor queda la antigua. Cada actualización, confirmación y retirada debe estar ligada a la adquisición que sigue vigente al ejecutarla.
2. P2. En las líneas 460 a 464 se descarta cualquier error al señalizar y se espera hasta 60 ms solo si el líder sigue activo. Falta acreditar que desapareció el grupo completo antes de concluir, incluso con un auxiliar vivo tras la salida del líder. Reservar tiempo para comprobarlo y bloquear si falla.
3. P2. En herramientas/lib/gancho-pretool.test.mjs, líneas 73 a 76 y 383, la barrera espera un segundo editar con reloj propio. Tras exit y close exteriores, abortar el primero no cancela el anidado. El rescate de ambos debe caber en los 12 s exteriores.
4. P3. En las líneas 383 a 386 el éxito solapado solo publica WARN. Añadir dos avisos distinguibles en la misma sesión, con adquisiciones sucesivas y solapamiento de los intentos. Tras un éxito y un fallo debe recuperarse únicamente el aviso fallido.

El primer caso quedó reproducido sobre la lógica de reserva aislada. Los otros tres proceden del cotejo del código con la revisión independiente. El parche se limita a las tres rutas previstas. Sin archivos de producción puntuables por mutación.

Aprendido: nada nuevo

La identidad del supervisor por sí sola no protege una reserva sustituida. Ampliada la regla de #0153 y su corpus antes del siguiente intento.

## Commit

fix(ganchos): acotar la publicación y proteger la reserva de PreToolUse

La entrega queda devuelta por los problemas de titularidad y cierre descritos arriba.
