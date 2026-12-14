# F4-FECHASG · Revisión de coordinación

integrar la rama: NO
verificado: NO (cuatro fallos en batería y cuatro hallazgos independientes reproducidos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia y límites

En la rama, SHA-256 de src/pipeline/plan.ts a40fb43854060ec7938ac65a4625ee3040f81b0442415bfb0dd5d04084159a01. Repetí localmente las cuatro matrices. 108/108 en G, 112/112 en D independiente, 472/512 en relevo D y 128/128 en relevo E. Las 40 diferencias son omisiones. Los 860 ejemplos no agotan la regla.

Repetí sin filtros pnpm test tests/pipeline/plan.test.ts tests/eval/bateria.test.ts tests/pipeline/run.test.ts. Pasan 465 y fallan los cuatro relojes de v1.1. El autor informa 2283 pases, tres omitidas y los cuatro fallos en la verificación sin mutantes. La mutación prescrita se detuvo en la prueba inicial. El diagnóstico auxiliar restringido del autor dio 441 muertos, 53 supervivientes, 104 errores de compilación y uno de ejecución de 599. No acredita la puerta completa.

Sobre el desarrollo público, el recuento separado de fechas-anclaje-desarrollo.cjs deja 10/15 TEMPORAL por aclarar con G, frente a 2/15 en main y 0/15 en F. Se elevó por superar el 20 %. Son decisiones del filtro con fecha propuesta, sin modelo. Ninguna medición de respuesta.

En copia temporal de las fuentes de G apliqué solo el diff de F de tests/pipeline/plan.test.ts y cotejé sus bytes con la rama F (blob 6f7ac23). Vitest dio 313 pases y 53 fallos de 366. No todos son regresiones porque el criterio de objetos desconocidos cambió. No modificar oráculos para ocultar el desacuerdo.

## Reproducción de D32

Con validarFechaDelPlan('2028-07-14', '2026-12-14', [pregunta]) confirmé en la fuente de G los cuatro hallazgos.

- #0148 P1, plan.ts:233-235,243. «Pagué el 2028-07-14» y «Firmé el 2028-07-14» devuelven el día del hecho como fecha normativa.
- #0149 P1, plan.ts:244,262. «¿Qué dice la ley hoy, en comparación con la ley vigente a 2028-07-14?» acepta el segundo día pese al conflicto.
- #0150 P2, plan.ts:102-106,119-136,155-161. «¿Qué requisitos exige el artículo de inscripción de patentes a 2028-07-14?» acepta el día. Sustituir patentes por marcas da null.
- #0151 P2, plan.ts:107-108,216-220,261-264. «¿Qué decía el artículo 5 de la Ley 6/2001 a 2028-07-14?» acepta el día. Insertar «en su versión vigente» antes de «a» da null.

No encadenar otro parche léxico. Acordar la regla general de fecha de consulta, fecha de hecho y conflicto entre referencias, con las matrices y sustituciones anteriores antes de implementar.

Un anclaje de vigencia debe conservarse al cambiar la materia o explicitar la versión.

Aprendido: nada nuevo

## Commit

fix(pipeline): distinguir fecha normativa y fecha del hecho en la consulta

