# F0-CUERPO · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (188 pruebas focales y 2189 de producto con una omitida. Repetición de mutación interrumpida a 280 s)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

Dos P3 reproducidos con el SDK real, fetch simulado y ambas rutas. Con 200 JSON de cuerpo nulo, json() lanza SyntaxError y bodyUsed sigue a false. Se libera una reserva incierta. Con {} leído correctamente y SyntaxError al obtener request-id, bodyUsed es true y se retiene por error. La regla debe identificar el fallo en la propia lectura de esa respuesta. Añadir ambas regresiones y el control contable con Postgres.

La entrega aporta 94/102 muertos sobre puntuables. La repetición de coordinación terminó por tiempo con 86/197 examinados. Se requiere cotejo por tramos si se excede el límite en la reparación.

Aprendido: nada nuevo

## Commit

fix(llm): distinguir errores al leer el cuerpo de la respuesta

Pendiente de reparar ambos contraejemplos antes de integrar.
