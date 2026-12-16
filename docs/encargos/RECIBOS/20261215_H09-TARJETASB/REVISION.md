# H09-TARJETASB · #0178

integrar la rama: SÍ
verificado: SÍ (22 pruebas focales, 360 de herramientas sin GIT_DIR, 2170 aprobadas y una omitida en verificar --sin-mutantes, saber lint y mutación focal de la fuente completa)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

Sin P1 ni P2. El ID registrado se coteja por su plan aunque tenga forma de reparación. Las reparaciones sin alta conservan la excepción. Solo cambian la biblioteca y su prueba.

P3 previo. Con GIT_DIR=/nonexistent falla git init en codex.test.mjs:815, tanto en la base como en la entrega. También interrumpe la pasada inicial de mutación general. Sin esa variable pasan los 360 casos. Repetí Stryker con la suite de tarjetas y GIT_DIR impuesto. En tarjetas.mjs se eliminaron 314 de 369 (85,09 %). Ninguno de los 55 supervivientes afecta a las líneas 104–125. Persisten lagunas previas en validación, lectura de Markdown, orden, tabla y marcadores. Cero agotados.

Aprendido: nada nuevo

## Commit

fix(herramientas): H09-TARJETASB, cotejar el plan de los identificadores registrados

Por qué: un ID registrado con sufijo de reparación podía figurar en otro plan.
Qué: dar prioridad al identificador completo y cubrir las excepciones legítimas.
Prueba: 22 casos focales, 360 de herramientas sin GIT_DIR y 314 de 369 mutantes eliminados.
