# G-REGISTROSB

integrar la rama: SÍ
verificado: SÍ (META, diff, D32, 13 focales y 903 generales, tipos, lint y build verdes. Mutación repetida con 20 s, fuentes cotejadas byte a byte, lib/http.ts 58/60 y lib/registro-servidor.ts 12/12, cero timeouts)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- Sin P1, P2 ni P3. #0170 cubierto por la lista cerrada y las pruebas de aislamiento y privacidad.
- La primera pasada tuvo 14 tiempos agotados en http.ts. Los dos supervivientes de la repetición están en cuerpo, líneas 40 y 43, fuera del cambio. instrumentation.ts no puntúa.

Aprendido: nada nuevo

## Commit

fix(web): G-REGISTROSB, limitar los datos de errores de servidor

Por qué: registrar fallos de servidor sin revelar contenido ni datos de cuenta.
Qué: acota los campos de los errores HTTP y del callback de Next y aísla los fallos del registro.
Prueba: 13 focales, 903 generales y mutación del 96,67 % y 100 %.
