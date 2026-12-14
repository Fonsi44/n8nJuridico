# G-MFA-QR-BASEB

integrar la rama: NO
verificado: SÍ (cuatro rutas, contraste independiente final y revisión de las puertas del recibo)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P2. ClaveTotp.tsx:69-83. La revisión independiente reprodujo con uqr real que pagehide, pageshow, semilla vacía y semilla original recuperan la clave y la matriz descartadas, incluso con Activity oculta. Incumple 8 y 9.
P3. ClaveTotp.tsx:85-103. Tras fallo de codificación, ocultar y reactivar Activity con iguales datos repite el intento, dos llamadas frente a una (punto 7).

El ejecutor informa 17/18 en URI y 66/72 en ClaveTotp, sin Timeout. Coordinación repitió tipos, lint y build con rc 0. Focal y suite dieron rc 1 por ENOENT de .env.local en el entorno de pruebas. No se acredita un verde propio. No se integra ni conecta. Reproducir ambos fallos y preservar el descarte sin guardar el secreto.

Aprendido: nada nuevo

## Commit
docs(encargos): devolver la reaparición de la clave descartada

Conservar el acumulado para reparación y exigir una nueva comprobación al terminar.
