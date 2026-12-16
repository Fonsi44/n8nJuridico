# P2-CUOTASB — Restituir la cuota diaria por un 502 del proxy web

Complejidad: alta (cambio transaccional con concurrencia y dos puntos de fallo HTTP)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0157 de projectmem, localizado con `pjm search 'cuota diaria'`. El cambio original fue `f2f7332`, anterior a la tabla de tarjetas. Coordinación asignó P2-CUOTAS como base funcional (Plan 8, fase 2, línea 99), con carril A para esta reparación web. El saldo mensual y los avisos pertenecen a la tarjeta base. Lee D24 y D27 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md` y la guía de Route Handlers en `node_modules/next/dist/docs/app/api-reference/file-conventions/route.md`.

`web/lib/chat/historial.ts:7-13,64-83` establece el valor por defecto de 20 y reserva por día de Madrid. `web/app/api/chat/route.ts:47-60,74-81` reserva antes del envío y tiene dos ramas de 502 previas al flujo. `web/migraciones/001_cuentas_y_consultas.sql:30-35` exige saldo utilizado positivo.

## Lo que hay que hacer

1. Añade `dia: string` a `Reserva`. Devuelve del mismo `INSERT … ON CONFLICT` de `reservar` el día que se escribió, formateado como `YYYY-MM-DD` en SQL. Conserva el límite, la autorización previa a la reserva y el UUID del turno.
2. En `historial.ts`, añade `devolverReserva(reserva: Reserva): Promise<void>`. Dentro de una sola `transaccion`, bloquea con `SELECT consultas … FOR UPDATE` la fila del par `reserva.cuenta` y `reserva.dia` con parámetros. Si falta, falla la restitución. Si tiene un uso, borra la fila. Con más usos, decrementa uno. Usa ese día del parámetro incluso cuando ya haya cambiado el día en Madrid.
3. En `POST`, espera el resultado de `reenviar` y llama una vez a `devolverReserva` si la respuesta es 502, antes de devolverla. Conserva los dos mensajes 502 actuales y la cabecera privada. Si la devolución falla, deja que el cierre 503 existente comunique el fallo y evita reintentar el decremento. Conserva el cobro y el streaming para una respuesta del núcleo aceptada como SSE, incluidos los errores que se reciban después de empezar a transmitir.

## Comprobación previa

Sonda de solo lectura ejecutada sobre el `POST` actual, con TypeScript transpilado en memoria. Con identidad y reserva simuladas (saldo inicial 2) y un 503 simulado del núcleo, produjo `HTTP 502 saldo 1 saldo esperado 2` y salió con código 1. La sonda observa el flujo HTTP y la ausencia de devolución. La regresión del encargo debe verificar el saldo real en Postgres. Los dos usos son el límite de la prueba de concurrencia, elegido para aceptar dos reservas antes de liberar las respuestas. El límite de producción de 20 proviene de `cuotaDiaria`.

## Archivos que puedes tocar

- `web/app/api/chat/route.ts`
- `web/lib/chat/historial.ts`
- `web/pruebas/cuota-devolucion.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Usa `aleatorio` y `prepararEsquema` de `web/pruebas/aislamiento.ts`. Crea cuentas y una sesión de prueba en ese esquema, simula únicamente la frontera con el núcleo y, si el contexto de Next lo requiere, la lectura de la cookie. Ejecuta el POST real y comprueba la tabla `consumo` y los turnos. Las búsquedas de consumidores de `Reserva`, `reservar` y `guardarTurno` solo hallaron su definición y el proxy como consumidor de ese tipo, sin literales de `Reserva` para actualizar en pruebas.

- Cubre rechazo de fetch, respuesta HTTP no exitosa, respuesta exitosa con tipo distinto de SSE y respuesta exitosa sin cuerpo. Cada 502 devuelve la unidad y, al devolver la última, desaparece la fila.
- Usa una barrera que confirme dos peticiones al núcleo antes de resolverlas. En un caso, produce un 502 y un SSE válido. Comprueba un uso definitivo, un turno, una unidad disponible y la otra cuenta intacta. Lee el saldo final en Postgres o en una consulta posterior. La cabecera SSE refleja el instante de reservar. En otro caso, produce dos 502 sobre los dos únicos usos y comprueba que la fila desaparece. Cada prueba concurrente tiene un timeout propio de 30 s y libera la barrera en `finally`.
- Haz fallar la devolución en el esquema aislado y comprueba 503 y un solo intento. Para contar intentos aunque la transacción revierta, puedes usar una secuencia y un disparador en la tabla de prueba que llame a `nextval` antes de lanzar un error en DELETE o en una disminución por UPDATE. Verifica que el uso sigue contabilizado. Cubre también un error de flujo tras iniciar SSE. Conserva el uso sin crear turno si nunca llegó a guardarse un resultado.
- Prueba que se devuelve al día anterior con una cuenta que también tiene uso hoy, invocando la devolución con una reserva para el día anterior. Comprueba que 404 por conversación ajena y 429 quedan sin devolución.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuota-devolucion.test.ts pruebas/cuota.test.ts pruebas/flujo.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/api/chat/route.ts,lib/chat/historial.ts`

## Aceptación

El cliente recibe los mismos 502 para los rechazos del núcleo y la cuota ya está restituida cuando recibe la respuesta. Cada 502 devuelve exactamente su unidad al día y cuenta de origen. Se conserva el uso concurrente válido y la propiedad de las conversaciones. Registra el rojo y el verde, las órdenes, el resultado por fuente con el umbral vigente del 85 % y cualquier prueba omitida o pendiente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
