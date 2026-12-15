# Conciliación del gasto de evaluación

Condiciones operativas tras la revisión de la Fase 0 del 15 de diciembre. La autorización del gasto y el sellado de cada ensayo se comprueban por separado.

## Antes de iniciar el lote

- Crear un directorio de salida nuevo de uso exclusivo del evaluador con permisos 0700. No admitir otros escritores, sustituciones de archivos ni tareas de limpieza mientras dure la ejecución.
- Aislar el libro de otros consumidores durante el ensayo. Registrar el saldo de partida, el gasto y las reservas abiertas. Resolver cualquier reserva incierta antes de medir. Ningún operador debe leer ni copiar claves, mensajes o respuestas del modelo en el parte de conciliación.
- Si se interrumpe una petición, detener el lanzamiento de nuevos lotes. La [documentación de errores del proveedor](https://platform.claude.com/docs/en/api/errors) describe tiempos de espera y pérdidas de conexión. No aporta una garantía de coste cero. Mientras se desconozca el resultado contable, mantener retenido el importe. Una desconexión tampoco acredita un cargo por el máximo.

## Tras una interrupción

1. Confirmar que no quedan procesos que puedan liquidar o liberar la misma reserva. Conservar los informes, incluidos los pendientes. Un error que indica «Lote publicado» exige comprobar los definitivos antes de cualquier intervención. No repetir el lote por un fallo de limpieza.
2. Contrastar el incremento del libro con los informes de las réplicas completas. Atribuir por separado el gasto ya asentado de la réplica interrumpida. Su ausencia de informe no demuestra un gasto de cero. No volver a asentar cargos que ya figuren en el libro.
3. Obtener las identidades pendientes mediante una consulta de solo lectura al libro aislado. Usar texto UTC con seis decimales. No convertir la marca a Date.

```sql
SELECT id::text AS id, micros::text AS micros,
       to_char(at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS at
FROM llm_spend_reservations
ORDER BY at, id;
```

4. El operador contrasta cada intento por separado con evidencia de facturación definitiva del proveedor. Debe poder vincular inequívocamente la reserva al intento y acreditar el fin de la llamada, los consumos, el modelo y el coste según la tarifa y conversión del ensayo, incluido el asesor si lo hubo. Si el proveedor solo facilita un total agregado que no permite la atribución, conservar la reserva y escalar al propietario. No repartir un total por estimación ni liberar por antigüedad.
5. Con el acceso de operación autorizado al mismo libro, invocar la interfaz de [budget.ts](../../src/llm/budget.ts) una vez por identidad confirmada. La operación siguiente presupone un pool del entorno elegido por el operador. Los campos id, micros y at son las tres cadenas de la fila anterior.

```ts
const store = createPgSpendStore(pool)
await store.reconcile({ id, micros, at }, { completed: true, confirmedCharges })
```

Cada elemento de confirmedCharges lleva provider, model, inTok, outTok y eur. Usar la lista completa aunque supere el máximo retenido. La lista vacía solo es válida con evidencia explícita de coste cero. Ante reserva ausente, identidad discordante, error de persistencia o respuesta de transacción incierta, volver a consultar el libro y detener la operación hasta explicar el estado. No borrar filas manualmente.

6. Comprobar que solo desapareció la reserva conciliada, que el aumento de gasto coincide con la suma de cada cargo redondeado hacia arriba al microeuro y que las demás reservas conservan su importe. Registrar el resumen sin datos privados. Si queda una diferencia sin explicar, si se agotó el límite o si falta autorización, no reanudar.

## Aviso para operación del chat

El almacén de producción de src/server/deps.ts también retiene una reserva por intento al
perder la conexión. La reserva reduce el saldo disponible y no caduca automáticamente.
Ante un aviso de saldo agotado, distinguir las reservas pendientes del gasto confirmado.
No liberar por antigüedad ni repetir llamadas para probar el saldo. Escalar al responsable del
gasto con el identificador de reserva y el intervalo del intento, sin textos ni datos de clientes.
La conciliación requiere acreditar el cargo de cada intento o confirmar externamente el coste
cero. Las órdenes de evaluación de esta guía no autorizan escrituras en producción.
