# F0-RECUPERACIONC · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (25 focales, 2320 generales y una omitida, D32 favorable, mutación íntegra repetida y cotejada, 204/222 estrictos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

El cálculo por caso separa la búsqueda del recorrido completo. Coteja la redacción y el intervalo del párrafo y la cita. Respeta la primera visita para nDCG y distingue el cero observado de una partición ausente o duplicada. Verificadas las 341 listas y la prueba compartida de #0218. Los 363 mutantes coinciden con el catálogo tanto por tramos como en la repetición íntegra. No se han usado baterías reales. La aptitud de referencias reales sigue condicionada a la acreditación de vigencia.

Aprendido: nada nuevo

## Commit

feat(eval): medir por caso la recuperación de pasajes y la supervivencia de la evidencia

Calcula cobertura y orden por separado con referencias validadas. Exige una única observación por partición para puntuar los trozos.
