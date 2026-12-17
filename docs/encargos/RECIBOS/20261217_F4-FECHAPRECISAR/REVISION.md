# F4-FECHAPRECISAR · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (repetición local en cola común, dos pruebas generales rojas y mutación bloqueada)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Comprobaciones

- Base d0e7d28a. META declara salida 0, RESULTADO presente y 1442 segundos. Huella del encargo cotejada. Solo plan.ts y plan.test.ts en el índice del árbol, diff idéntico al recibo por cmp y ambos git diff --check limpios.
- Repetición del 17/12 en la cola compartida. Plan 259/259, matriz 216/216 y plan con run 414/414. Verificar sin mutantes rc 1 con 3838 aprobadas, una omitida y dos fallidas en tests/eval/bateria.test.ts:27–38. Mutación prescrita rc 1 al fallar la ejecución inicial después de instrumentar 484 mutantes. El primer fallo es lit-lau-desistimiento.
- Los dos informes complementarios del ejecutor usan una cola separada por problemas de permisos. Cotejé la fuente final y 484 claves distintas. Hay 60 errores de compilación, 152 muertos, 271 supervivientes (245 estáticos), uno sin cobertura y cero agotados. Son 152/424, 35,85 %. Quedan sin acreditar 178 mutaciones de regex, 81 de cadenas y 12 de otros tipos. Se consideran huecos de prueba o activación hasta demostrar equivalencia. No alcanzan el 85 % ni sustituyen la ejecución completa.
- D32 única, sesión independiente de Codex astra con esfuerzo medio, dictamen DEVOLVER. Reproduje los tres ejemplos funcionales. La comparación en dos preguntas ya fallaba en la base.

## Hallazgos

- P1. src/pipeline/plan.ts:98–106,118–140. Para un ejercicio cerrado en 2022, al preguntar qué requisitos exigía la norma sobre contratos celebrados el 2028-07-14, acepta el día del contrato como vigencia. En la base devuelve null. D32 confirma lo mismo con pagos efectuados. Reconocer algunos participios deja pasar otros con la misma función.
- P1. Líneas 100–112 y 147–152. «¿Qué exigía la norma el 17 de febrero de 2023? ¿Qué exige hoy?» admite 2023-02-17. La comparación explícita entre dos preguntas sigue sin protección.
- P2. Las mismas líneas rechazan «Hoy consulto qué decía la ley de protección de datos y servicios digitales a 17 de febrero de 2023». La conjunción del título activa el conflicto. En la base conserva el día.
- P2. En los 105 casos con propuesta concordante, historial del usuario y reloj de evaluación, introduce cuatro rechazos frente a la base (lit-lau-desistimiento, turn-lau-reparacion, der-lau-retracto y temp-lgt-recargo-original). De los dos objetivos solo recupera temp-lsc-formulacion-anterior. Sigue rechazando la aprobación de un texto refundido. La comprobación previa de coordinación omitió que bateria.test.ts exige null en ambos objetivos con dos relojes aunque se cuenten como respondibles. Queda para decisión del propietario. No se altera el control.
- P3. tests/pipeline/plan.test.ts:141–160. Reproduje el resultado con y sin prefijo. El prefijo del ejercicio cerrado impide aislar «en lugar de hoy». La prueba puede pasar por el veto de alternativaTemporal sin comprobar el contraste de la fecha única.

Aparcada sin otra letra por instrucción de Claude del 17/12 a las 08:46:29 y 09:01:59. Excluida de la variante. No hay mejora jurídica acreditada.

Aprendido: nada nuevo

## Commit
F4-FECHAPRECISAR: separar la fecha normativa del año contextual

Propuesta rechazada por vigencias falsas, regresiones y control general rojo. Conservar el recibo para la decisión sobre el criterio temporal.

