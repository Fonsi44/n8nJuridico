# F4-VERIFPRUEBAS · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (prueba focal, verificación general y contraste de registros de las tres alteraciones)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

D32 estático favorable sin P1, P2 ni P3. Se cubren 191330-3 y las tres recomendaciones de Sonnet sobre 6772f137. La expectativa independiente fija las nueve líneas completas en orden. Los 1570 bytes se miden sobre las instrucciones y el esquema de una misma petición. Zod comprueba el rechazo del motivo histórico al generar y su aceptación al leer. Cinco controles cambian solo el motivo. El juez, el prompt y la lectura de producción permanecen intactos. #0009 sigue abierto.

## Verificación

Solo tests/pipeline/verificador.test.ts sobre c1f93bee. META salida 0. SHA-256 de git diff HEAD y codex.diff 8bebfbc55a251dbfb72328ae7b7c956cdda212e4bd1f4e3b4aaec7c8837fa1f6.

Cotejé los registros de Vitest del ejecutor. Las dos pruebas anteriores admitían las tres alteraciones en memoria. Tras el cambio, omisión y sustitución fallan una vez cada una, la inserción falla dos veces y el original pasa ambas. Repetí sin descargas las 35 pruebas focales y pnpm verificar --sin-mutantes con 3567 verdes y una omitida. Ejecutor 3564 y cuatro omitidas de las mismas 3568, sin atribución individual de la diferencia. Sin fuente modificada para mutación. Sin medición ni proveedor real.

Aprendido: nada nuevo

## Commit

test(pipeline): F4-VERIFPRUEBAS, fijar las instrucciones y el esquema del verificador

Comprobar el texto íntegro, el límite de bytes y los cinco motivos generados. Preservar la lectura de respuestas históricas.
