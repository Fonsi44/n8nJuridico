# G-SSO

integrar la rama: SÍ
verificado: SÍ (43/43 en tres ejecuciones, 891/891 con Postgres, typecheck, lint y diff preparado limpio. Solo pruebas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. La regresión usa el verificador real y comprueba el rechazo un milisegundo antes de la emisión y la aceptación en la frontera. La caducidad durante el bloqueo sigue usando el reloj de la conexión inspectora.

P3. D32 propone devolver porque firmar(segundo, n) abre una tercera conexión con el vínculo bloqueado. El supuesto exige tres préstamos adicionales. En esta suite maxWorkers es 1, el caso es secuencial, intercalar espera todas las operaciones al salir y el pool local permite cinco. No se alcanza ese agotamiento en este caso. Si cambia la concurrencia, conviene pasar a firmar la hora leída con c.

Aprendido: nada nuevo

## Commit

test(cuenta): G-SSO, usar el reloj de Postgres para los intentos sintéticos

Por qué: el adelanto del reloj del proceso podía situar la emisión en el futuro.
Qué: comparte el reloj con el verificador y prueba los límites de emisión y caducidad.
Prueba: tres focales de 43 casos, suite de 891, tipos y lint.
