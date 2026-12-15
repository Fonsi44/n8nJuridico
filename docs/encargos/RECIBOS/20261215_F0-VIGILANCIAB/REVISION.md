# F0-VIGILANCIAB · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (108 pruebas focales, 2181 de producto con una omitida, 642/722 mutantes muertos, 88,92 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 detecta un P3 en eval/run.ts al reutilizar la vigilancia. La segunda ejecución se corta sin intentos y hereda en consultasBoe una consulta anterior. Antes de medir exigir una ventana por ejecución y por réplica, incluido el corte inicial.

La entrega fijó N8N_PESADO_TITULAR. Coordinación repitió las pruebas y los cinco tramos con el gestor normal. Cotejo de 1123 mutantes sin diferencias, 401 errores de compilación, 66 supervivientes, cuatro sin cobertura y diez tiempos agotados.

Aprendido: nada nuevo

## Commit

fix(eval): acotar las consultas BOE a cada ejecución

Devolver para evitar atribuir consultas de una ejecución anterior.
