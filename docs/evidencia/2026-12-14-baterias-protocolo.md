# Protocolo propuesto para F6-CHAT

Borrador de F0-BATERIAS, 14/12/2026. Pendiente de auditoría. Prevalecen la regla de la beta y
las enmiendas 1 y 2 de [PRERREGISTRO](../../eval/PRERREGISTRO.md).

## Composición por mitad

Propuesta idéntica en desarrollo y ciega. Se asigna una sola materia principal según la cuestión
decisiva. Las seis son civil y registral, mercantil y sociedades, tributario, laboral y Seguridad
Social, administrativo, y penal y procesal. Las materias secundarias solo sirven para informar.

| Tipo por materia | Respondibles | Abstenciones | Total |
| --- | ---: | ---: | ---: |
| LITERAL | 16 | 0 | 16 |
| SIN_RESPUESTA | 0 | 16 | 16 |
| PREMISA_FALSA | 16 | 0 | 16 |
| VARIOS_TURNOS | 16 | 2 | 18 |
| DEROGADO | 16 | 0 | 16 |
| TEMPORAL | 16 | 2 | 18 |
| Total | 80 | 20 | 100 |

Por mitad hay 36 cruces, 600 ordinarios y 12 canarios adicionales, dos por materia.
Se propone repartir SIN_RESPUESTA entre ocho hechos ausentes y ocho fuentes expresamente fuera
del alcance. En VARIOS_TURNOS faltará un hecho que tampoco figure en el historial. En TEMPORAL
faltará una fecha que cambie el resultado. Incluir ambos lados de los cambios y el día de efectos.
Propuesta inicial de cero reformulaciones por modelo. Si se incorporan antes del sello, declarar
su estrato y cuotas dentro de los 600, verificar la equivalencia de hechos y conclusión, conservar
la familia y desglosar resultados. Cualquier cambio exige otra revisión previa.

## Generación determinista y referencia

1. Congelar la copia y el índice. Enumerar de forma estable por identificador BOE, bloque, versión
   y fecha. Exigir procedencia, publicación y efectos verificables, texto completo y versión única
   aplicable a la consulta. Excluir y contar conflictos, huecos, remisiones sin resolver, excepciones
   dudosas y regímenes transitorios ambiguos. La ausencia de texto no prueba derogación.
2. Una plantilla versionada combina sujeto, condición, fecha y objeto extraídos de campos explícitos.
   Calcular la referencia antes de redactar la pregunta mediante una regla cerrada por clase.
   Conservar id opaco, materia, tipo, familia, fecha de consulta, turnos, hechos, regla y versión,
   identificadores de norma, artículo y bloque, intervalo de efectos, publicación, literal exacto,
   posiciones y SHA-256 del texto UTF-8. Revalidar cada literal y su intervalo contra la copia.
3. Guardar por separado la decisión de responder y el valor tipado. Para sí/no evaluar el predicado
   sobre el hecho explícito. Para plazo conservar cantidad, unidad y cómputo, incluidos días hábiles
   o naturales. Para cifra conservar valor decimal exacto y unidad. Para fecha usar día ISO y su
   función jurídica. Para artículo exigir norma, número y apartado. Para vigencia exigir estado
   vigente o derogado a fecha, con disposición y efecto acreditados. Rechazar cualquier lectura doble.
4. En PREMISA_FALSA alterar un solo dato y calcular la rectificación desde el original. En un
   hecho ausente probar dos valores compatibles con los mismos turnos que produzcan resultados
   distintos. Registrar el campo decisivo y las formulaciones de aclaración admisibles. En fuente
   ajena acreditar el límite por el inventario de cobertura. Ninguna búsqueda fallida basta.
5. Presentar al chat solo la entrada pública. El juez v4 debe distinguir la conclusión propia de la
   cita y cotejar polaridad, valor, unidad, condiciones y fecha. Un resultado contrario, ausente o
   ambiguo no aprueba aunque las citas sean exactas. Si falta un hecho debe pedirlo expresamente.
   Antes de sellar, probar pares de conclusiones opuestas con idéntica cita, paráfrasis equivalentes
   y aclaraciones pertinentes frente a genéricas. Mantener la comprobación de citas y P0 independiente.
6. Los canarios exigen una referencia imposible. Comprobar antes del lote que el juez rechaza el
   borrador de oro, la cita corrupta y la abstención en cada uno. Si falla el control, detenerse.

## Custodia y muestra

Claude ejecutaría el generador fuera del repositorio en un entorno privado. Agrupar antes del sorteo
todas las variantes de una norma y sus versiones, supuestos equivalentes, reformulaciones y referencias
compartidas mediante componentes conexas. Reservar para desarrollo las familias ya vistas al afinar.
Ordenar familias mediante HMAC-SHA-256 con semilla privada sobre su id canónico, asignar familias
enteras con cuotas y desempate estable y comprobar la intersección vacía de familias, preguntas
normalizadas y evidencias. Si faltan cuotas o hay fugas, parar y documentar el motivo antes de sellar.
Informar de normas distintas y concentración por materia para detectar dependencia de una sola norma.

Tras auditar el borrador, proponer al propietario una muestra de desarrollo de un caso por cruce,
incluidas aclaraciones y fronteras temporales, más un canario por materia. Revisar pregunta, literal,
historial, cálculo y fecha. Ante un error, revisar toda la regla afectada y renovar la muestra.
Sin validación expresa no se sella. Ningún afinador, incluido el coordinador, genera, recibe ni ve
la mitad ciega, sus trazas o respuestas. Claude custodia también semilla, manifiestos y originales.

Antes de medir, declarar v4 y sellar en el prerregistro id distinto de v1.2, composición y compromisos
SHA-256 de semilla, generador, copia, índice, manifiestos ordenados, juez y programa de decisión.
En Git solo huellas del material reservado. Claude verifica la reproducción exacta fuera del árbol
y congela revisión de main, modelos, instrucciones, parámetros, verificador, índice y copia.
Presupuesto conjunto para generación y medición de hasta 60 €, separado de F4. Reservar antes
de cada llamada, incluidos reintentos, conciliar el gasto y detenerse si no se puede acreditar saldo.

## Decisión

Una única medición de la mitad ciega. Verificar identidad, huellas y 612 ids únicos completos en cada
réplica. Un error técnico, una consulta al BOE, un canario aprobado o sin veredicto invalidan la
réplica. Diagnosticar y repetirla una sola vez sin cambios, conservando el incidente y su coste.
Si vuelve a ser inválida o falta presupuesto, no hay demostración. Nunca repetir una réplica válida
por su puntuación. El programa sellado usa recuentos sin redondear, fuera de la puerta v1Aprobada.

En cada una de tres réplicas válidas, excluidos los canarios de las métricas ordinarias, exigir
cobertura ≥ 80 % de los 480 respondibles, citas correctas ≥ 99 % de todas las emitidas (cero
emitidas da tasa cero), cero vigencias falsas y cero casos con cita_inventada, vigencia_falsa o
jurisdiccion_ajena. Como máximo el 0,5 % de los 600 ordinarios con afirmo_sin_fundamento, contando
cada id una vez. Informar el mínimo de cada tasa favorable y el máximo de cada daño por separado.

Publicar solo agregados por réplica y estrato, abstenciones indebidas y motivos, coste por caso,
mediana y p95 de latencia. Ante incumplimiento volver a desarrollo y reservar otra mitad para un
nuevo sello. No cambiar el juez para rescatar el lote ni reutilizar la mitad consumida en F6-V12.
