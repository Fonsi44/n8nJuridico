# Revisión F4-CORTEARTICULOB

integrar la rama: SÍ

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12). Única sesión nueva de esfuerzo medio tras la entrega. Recomienda aprobar.

## Hallazgos

- P1 y P2 sin hallazgos abiertos. Resuelto el P2 de A. La rúbrica «Artículo 22 bis.Garantías.» gana al cuerpo sin confundir letras con cifras ni saltos CR, LF, U+2028 o U+2029. Cerrado el P3 del resultado incompleto.
- P3 de D32 confirmado en src/pipeline/select.ts:45,66–68. Al separar «Artículo 22. Objeto.» y «Garantías.» con U+0085, gana el bloque posterior. Con LF conserva el primero. El parser BOE separa párrafos con LF y U+0085 queda como riesgo residual si viene incrustado.

verificado: SÍ (META rc 0 en 510 s. SHA-256 del encargo cotejado. Solo src/pipeline/select.ts y tests/pipeline/select.test.ts. Resultado idéntico al recibo. Diff del índice idéntico por cmp antes y después de rebasar 5007f1a9 sobre 95506862, que incorpora la reversión de HECHOSE en 4e4ad388. Sin cambios en run.ts ni verificador.ts.)

El plan del núcleo BOE conserva la prioridad explícita, la puntuación por términos distintos sobre la versión a fecha y la vigencia posterior. El parche únicamente desempata por términos completos distintos en la primera línea antes del corte, mantiene el orden estable si persiste el empate y devuelve vacío para máximos no positivos.

Repetí en la base corregida las seis órdenes del encargo. Select 26/26, contraste 176/176, punto 90/90, select y run 181/181 tras retirar HECHOSE, verificación general 3777 verdes y una omitida. LAU con la misma bolsa en 61 términos. En 20 consultas con más de ocho candidatos pasan de 28 a 47 los pares término y rúbrica entre los ocho primeros, con 19 desplazamientos y sin perder ninguno de los 28. Queda por medir el efecto jurídico en terna aislada.

Mutación completa de select.ts repetida con la suite general tras el rebase. 128 muertos de 133 puntuables (96,24 %), dos supervivientes y tres agotados. Solo se excluyen 35 errores de compilación. Coinciden con el informe focal del ejecutor la fuente, las 168 claves con multiplicidad por id, ubicación, operador y sustitución, y los resultados. El ejecutor había obtenido 86/133 con 45 agotados en su primera pasada. Mi pasada general confirma las 42 muertes recuperadas por la focal.

- Superviviente 68, línea 36. Sin ancla, la primera secuencia de letras sigue siendo la inicial si la hay. Tras cifras solo puede extraer un sufijo admitido y ninguno se traduce a número por la tabla de cardinales y ordinales.
- Superviviente 112, línea 56. El cambio de <= a < solo afecta al cero. Con cero ambas ramas devuelven vacío por slice(0, 0). Los negativos siguen protegidos.
- Los agotados 83–85 pueden repetir la misma búsqueda sin avanzar al invertir la condición, modificar el centinela o restar al índice. Permanecen en el denominador.

Aprendido: nada nuevo

## Commit
fix(pipeline): F4-CORTEARTICULOB, desempatar por la rúbrica de la versión aplicable

En empates, una mención en el cuerpo podía desplazar al artículo dedicado al término.
Priorizar términos completos distintos de la rúbrica antes del corte, sin alterar
la selección explícita ni la vigencia. Probar puntos sin espacio, apartados,
Unicode, versiones históricas y límites. Verificación general y mutación focal.
