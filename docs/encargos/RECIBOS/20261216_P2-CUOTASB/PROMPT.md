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
8f. No abras ni imprimas `web/.env.local`: lo escribe el lanzador con tres variables.
8g. No ejecutes `db:migrar`, `dev` ni `start`: la base `web` es compartida y tus tests usan su esquema aleatorio.
    Pruebas: `pnpm -C web typecheck`, `pnpm -C web lint`, `node herramientas/pesado.mjs ejecutar -- pnpm -C web test` y `build` por la misma cola.
    Muta solo los archivos web del encargo por la cola con `pnpm -C web mutar --mutate <rutas>` (rutas relativas a web/ separadas por comas). Umbral ≥ 85 % por archivo.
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
