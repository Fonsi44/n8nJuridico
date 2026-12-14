# F0-JUEZC · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (136 focales, 2034 pasan y una omitida, judge 86,19 %, run 88,76 %, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y cuatro archivos acumulados. Los ocho subconjuntos cumplen la regla. La limpieza distingue un lote ya publicado y conserva causas, pendientes fallidos y definitivos. Las pruebas cubren interrupción entre réplicas, errores técnicos, colisión, dos escritores simultáneos y cargos en Postgres. Cotejo íntegro de los tramos contra instrumentación independiente, judge 337/391 y run 632/712 sin sumar cuatro tiempos agotados.
- D32 P2 #0184. Un tercero que desenlace y sustituya una ruta ya creada durante la ejecución puede perder el sustituto. Los escritores de evaluación usan enlace exclusivo y no pueden efectuar esa sustitución. La aprobación se limita al directorio controlado del evaluador con escritores cooperantes. Revisar aislamiento antes de compartir con otros escritores. D32 P3 #0185. Si fallan escritura y cierre, el cierre enmascara la primera causa. Se propaga fallo sin publicar el informe. Ambos quedan registrados para auditoría agrupada.

Aprendido: nada nuevo

## Commit

fix(eval): F0-JUEZC, exigir cero errores y guardar cada réplica antes de la siguiente

Preserva informes recuperables y sus costes ante cortes del lote. Retira los destinos propios tras una publicación fallida y distingue los fallos de limpieza posteriores al éxito.
