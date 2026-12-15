integrar la rama: NO
verificado: SÍ (resultado_md, dos rutas permitidas, saber lint, 20 pruebas focales y 379 de herramientas con GIT_DIR inválido y el ajuste temporal de la prueba de 0419255 ya retirado)

## Hallazgos

- P1. En gancho.mjs 416-425 se retira el reloj antes de publicar la respuesta. Si stdout deja de drenar, la publicación puede exceder el límite de ambos clientes.
- P2. En 430-432 un fallo al publicar el diagnóstico puede impedir la terminación del grupo. La limpieza tiene que estar garantizada independientemente del estado de los dos canales.
- P2. En 251-254 y 284 se reserva con el padre observado en ese instante. Si el evaluador queda huérfano, puede registrar al proceso adoptante y bloquear futuras entregas de recordatorios.
- P3. En gancho-pretool.test.mjs 129-136 y 240-255 el rescate solo cubre el primer intento. Las repeticiones también requieren límite y limpieza.
- gancho.mjs queda fuera del patrón de mutación de herramientas. El otro archivo es de pruebas.

Segunda devolución de #0153. G debe rediseñar el ciclo de vida completo con un presupuesto temporal único y un corpus de fallos de entrega, inicialización, evaluación, comunicación, recuperación y cierre. Se conserva el diff de E.

Aprendido: nada nuevo

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Commit

docs(encargos): devolver H16-GANCHOSE por falta de plazo durante la publicación

La salida y la recogida de procesos también forman parte de la comprobación y deben terminar a tiempo.
