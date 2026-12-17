# F4-PALANCASQC

integrar la rama: NO
verificado: SÍ (262 focales, 3744 generales y una omitida, dos contraejemplos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

Confirmo los dos P2 de D32. sondaQC17.ts devuelve sin_plaza recuperable para una búsqueda vacía tras alcanzar ocho evidencias y fuera_bolsa para un bloque de oro con texto que necesariamente puntúa. En el primer caso run.ts impide buscar. En el segundo, select.ts incluye todos los bloques puntuados cuando se pide la copia entera. La inversión excluye la ruta por número.

El parche coincide. Repetí focal y general con rc 0 en qc17.check. Las regresiones de QB rechazan los casos anteriores. Cotejé los tres informes con la fuente. 444 posiciones distintas, 306 muertos, 130 errores de compilación, cuatro supervivientes, tres agotados y un error de ejecución. Incluso penalizando ese error se alcanza 306/314. Regla ampliada y QD solicitada.

## Commit

Sin integración.
