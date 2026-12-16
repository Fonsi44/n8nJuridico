# P2-CUOTASC — Probar el cierre del flujo y la restitución de cuota al cruzar medianoche

Complejidad: alta (concurrencia, streaming y día efectivo en Postgres)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0157 de projectmem (`pjm search 'cuota diaria'`), Plan 8 fase 2. Coordinación devolvió B el 16/12 a las 13:54 tras 19 focales verdes y mutación insuficiente. Va antes de H06 parte A. Lee D24 y D27 en `docs/DECISIONES.md`, `docs/conocimiento/paginas/trampas-encargos.md`, la guía de Route Handlers en `node_modules/next/dist/docs/app/api-reference/file-conventions/route.md` y ENCARGO.md y RESULTADO.md del recibo de B.

## Lo que hay que hacer

1. Desde la raíz del árbol nuevo comprueba `shasum -a 256 docs/encargos/RECIBOS/20261216_P2-CUOTASB/codex.diff` (17aa073a0dc2a92b110ef36fd55bde8b7382f2c2848f6a1fc41902847e732bb0). El archivo nuevo de prueba de B sigue reservado. Cambia en memoria solo sus dos cabeceras de parche. En la raíz de tu árbol ejecuta `sed '/^diff --git /s|web/pruebas/cuota-devolucion.test.ts|web/pruebas/cuota-restitucion.test.ts|g; /^+++ b\//s|web/pruebas/cuota-devolucion.test.ts|web/pruebas/cuota-restitucion.test.ts|' docs/encargos/RECIBOS/20261216_P2-CUOTASB/codex.diff | git apply --check -` y si pasa `sed '/^diff --git /s|web/pruebas/cuota-devolucion.test.ts|web/pruebas/cuota-restitucion.test.ts|g; /^+++ b\//s|web/pruebas/cuota-devolucion.test.ts|web/pruebas/cuota-restitucion.test.ts|' docs/encargos/RECIBOS/20261216_P2-CUOTASB/codex.diff | git apply -`. Antes de editar exige que `git hash-object web/pruebas/cuota-restitucion.test.ts` dé `87a7182343c9d50ff4da1da35b27ccb853eff2c4`, contenido íntegro de B. Detente y documenta cualquier discrepancia. Nunca escribas la ruta anterior ni modifiques el recibo. Ante divergencia registra el bloqueo sin forzar. Entrega el acumulado. Limita la corrección incremental a la prueba salvo defecto demostrado con rojo independiente de la mutación. Conserva la configuración de puertos y los controles.
2. En la prueba de B sustituye el desfase contra un nuevo hoy de Madrid por fechas efectivas ISO y cantidades por cuenta. Coteja reserva.dia con la fila real. Calcula el día anterior mediante $1::date - 1 a partir de esa fecha, inserta su uso y comprueba por fecha exacta que solo desaparece esa fila. Verifica el segundo intento fallido y la otra fila intacta. Modela además dos fechas consecutivas fijas para restituir la primera con la segunda ya presente.
3. Revisa todos los usos de desfase, historial, cabeceras y 429. Para operaciones que requieren el mismo día distingue las fechas efectivas de cada reserva y lectura. Puedes observar la reserva real delegando con un espía que conserve la transacción y registre el resultado. Si se cruza la medianoche admite únicamente el saldo demostrado para cada día. Mantén la barrera y los dos usos concurrentes. Para agotar cuota garantiza la saturación en ambas fechas posibles en el esquema aislado. No simules el reloj de Node para controlar now() de Postgres.

## Comprobación previa

La repetición de B sin tiempos agotados dejó 47/57 en route.ts y 64/75 en historial.ts. Con denominador 57 hacen falta 49 eliminados para alcanzar el 85 %. Del informe de B sobreviven la validación del protocolo y destino (9 tres veces y 10), el estado terminal (20, 25 y 30), la propagación de excepciones (27 y 29) y trim (47). En memoria, registrar y el decodificador reales con persistencia simulada rechazaron JSON roto antes del terminal y lo transmitieron tras final o error. Al vaciar el catch se aceptó el primero. Al forzar la lectura tras el terminal fallaron los dos últimos. Con reserva a las 23:59:59 y lectura a las 00:00:01 la resta de B da -1 en lugar de 0 y su inserción de ayer colisiona. El diff de B aplica limpio en ef1ab80.

## Archivos que puedes tocar

- `web/app/api/chat/route.ts`
- `web/lib/chat/historial.ts`
- `web/pruebas/cuota-restitucion.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Conserva las pruebas de B con POST real, Postgres en esquema aleatorio y núcleo simulado. Añade los siguientes casos de comportamiento.

- Entrega JSON malformado en un evento con data antes del terminal. La lectura del cuerpo 200 debe rechazar, con un uso y cero turnos. Contrasta con un error válido intacto. Tras la grabación final y, por separado, tras error válido, envía ese marco roto en un segundo trozo independiente. Lee y compara todos los bytes, exige un solo turno tras final y ninguno tras error, sin devolución. Usa un tiempo máximo de 30 s por caso y libera los flujos incluso si falla la lectura.
- Acepta una respuesta con tipo `text/event-stream ; charset=utf-8` y final válido. Comprueba contenido, turno y cobro. Mantén el rechazo de otro tipo con restitución.
- Conserva WEB_ESQUEMA_PRUEBA en todos los casos. Con origen ajeno usa el destino local admitido como control (403) y prueba URL malformada y protocolos ftp, xhttps y httpsx sobre el mismo destino (503). Comprueba que no hay fetch ni reserva. Documenta que la lista local también rechaza esas variantes y enmascara mutantes del validador de protocolo. Mantén el aislamiento y la lista intactos.

Ejecuta desde la raíz y respeta la cola común también en reintentos. Registra como pendiente lo que no quepa en cinco minutos por orden.

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/cuota-restitucion.test.ts pruebas/cuota.test.ts pruebas/flujo.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate app/api/chat/route.ts,lib/chat/historial.ts`

## Aceptación

Cada 502 anterior a SSE devuelve exactamente un uso de la cuenta y fecha originales. Un flujo aceptado conserva el cobro. Mantén la propiedad de las conversaciones y el único intento ante fallo de devolución. Aporta rojo y verde, órdenes y recuentos por fuente con al menos el 85 % en cada una, separando supervivientes y tiempos agotados. No excluyas mutantes ni cambies umbrales. Documenta por separado cualquier fallo general de SSO, ya observado en B. No amplíes alcance a SSO ni H06.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.
