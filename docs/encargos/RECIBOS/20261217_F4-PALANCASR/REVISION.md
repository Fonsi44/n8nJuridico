# F4-PALANCASR

integrar la rama: NO
verificado: SÍ (215 focales, 3690 generales y una omitida, control y tres contraejemplos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Dictamen

P1 de D32. Una bolsa que contiene firma puede acreditar seleccion_no_vigente pese a la exclusión incondicional del bloque en src/pipeline/select.ts. Reproduje la atribución en un caso ordinario de la prueba con la selección de una versión anterior ajena al oro, ajustando la huella de la rúbrica y los dos registros de selección.

P2 de D32. Basta cambiar huellaEntrada por la de otra pregunta. Se conserva el mismo diagnóstico en vez de invalidar la traza.

P2 adicional. La propia prueba entrada presenta una bolsa u,d en orden inverso al de la copia d,b,u sin términos. Al contrastar esa situación con el control con términos y la selección anterior, ambos arrojaron seleccion_no_vigente. Sin términos el filtro por número conserva el orden. Es preciso anteponer el error técnico por la incoherencia aunque esté en una norma posterior.

El cotejo debe validar antes de atribuir, incluida la capacidad de hasta tres candidatas por búsqueda y la relación de pregunta e historial con la traza. La función no recibe el plan completo. No puede acreditar por sí sola la ordenación por puntuación. Pedida RB.

META con resultado y salida 0. Diff cotejado con la fuente y prueba autorizadas. Autor 3687 generales y cuatro omitidas. Verifiqué fuente idéntica en el informe y 336 mutantes, 104 errores de compilación, 229 muertos sin agotados y tres supervivientes, neto 98,71 %.

## Commit

fix(eval): validar la traza antes de atribuir una selección no vigente
