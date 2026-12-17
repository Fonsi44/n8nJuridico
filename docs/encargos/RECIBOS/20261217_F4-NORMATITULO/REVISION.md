# Revisión F4-NORMATITULO

integrar la rama: NO

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude).
D32 sustituido por revisión independiente de Codex (propietario, 14/12). Una única revisión al terminar, en sesión nueva con esfuerzo medio, DEVOLVER. Confirmo ambos hallazgos.

## Hallazgos

- P2 en src/pipeline/run.ts:149–153,185–196,205–212. La primera por título puede estar ya en state.candidates. Si aporta evidencia anterior, añadirla a la mixta hace que collectCandidates devuelva true sin recuperar nada y se pierda el paso ordinario por título. Reproducido con las funciones de búsqueda de ambas ramas y dobles de conector y lectura. Tras una búsqueda anterior con evidencia de A, la mixta devuelve B sin evidencia y el título [A,C]. La base llega a A,B,C con evidencias A,C. El parche se detiene en A,B con solo A. Tres consultas idénticas. Evitar la promoción del duplicado global conservando la mixta y la lista ordinaria completas. Cubrir también la diferencia con A presente en la propia mixta.
- P3 en RESULTADO.md:20–24,48–54. La tabla incluye órdenes finales, pero el resumen conserva cifras intermedias y falta el inventario final con justificaciones. META confirma vencimiento tras 1800 segundos, rc143 y bróker cerrado. Verifiqué los artefactos finales del ejecutor, 185 focales, 3786 aprobadas con 4 omitidas, 331 muertos, 11 agotados y 5 supervivientes de 347 válidos.

## Comprobaciones

verificado: SÍ (SHA-256 del encargo, base fbafb870, diff del índice y resultado idénticos al recibo, solo dos archivos versionados autorizados. Repetí focal 185/185 en 18 s, general 3789 aprobadas y 1 omitida en 48 s, mutación limpia en 216 s, ambos git diff --check. Cinco órdenes rc0. Sonda adicional de regresión rc0 en base y rc1 en A.)

Fuente e inventario de 564 mutantes con multiplicidad idénticos entre mi repetición y el ejecutor. En mi pasada, 217 errores de compilación, 331 muertos de 347 válidos (95,39 %), 12 agotados sin contarlos como muertos y 4 supervivientes. Ningún superviviente está en el cambio.

- Línea 98 solo en el ejecutor. El orden de los turnos previos no altera el conjunto de fechas de validación.
- Línea 232. Asignar de nuevo la misma fecha al límite no cambia el valor.
- Línea 363. Al abstenerse no se expone el texto final interno. El mutante cambia ese valor descartado.
- Línea 368. Una referencia ficticia en una oración retirada no empareja con ninguna referencia de evidencia de las pruebas.
- Línea 394. Falta comprobar el nombre saneado del registro ante un lanzamiento que no sea Error.

Aprendido: nada nuevo

## Commit

fix(pipeline): recuperar la primera norma por título en la búsqueda mixta

Devuelto por pérdida de evidencia al repetir una norma entre búsquedas y por recibo incompleto.
