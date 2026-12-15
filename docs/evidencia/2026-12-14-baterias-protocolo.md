# Protocolo propuesto para F6-CHAT

Borrador de F0-BATERIAS, 14/12/2026. Pendiente de auditoría. Prevalecen la regla de la beta y
las enmiendas 1 y 2 de [PRERREGISTRO](../../eval/PRERREGISTRO.md).

## Composición por mitad

Objetivo sujeto al [censo de viabilidad](2026-12-14-baterias-censo.md) en ambas mitades. Se asigna una sola materia principal según la cuestión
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
Propongo reservar una posición por cruce dentro de la mitad ciega para una reformulación
determinista de superficie, 36 de 600. Sustituye la pregunta original, sin alterar historial,
hechos, intervalo, respuesta ni cuotas. Un segundo redactor de plantillas cambia orden y sintaxis
con reglas públicas y prueba de ida y vuelta sobre los hechos. Cero reformulaciones por modelo.
Informar aparte de las 36 y las otras 564. La semilla evita conocer la selección concreta,
pero los desarrolladores pueden adaptar el producto a las plantillas públicas. La muestra
mostrará ambas formas con hechos de desarrollo para que el propietario valore este alcance.

## Generación determinista y referencia

1. Congelar la copia y el índice. Enumerar de forma estable por identificador BOE, bloque, versión
   y fecha. Exigir procedencia, publicación y efectos verificables, texto completo y versión única
   aplicable a la consulta. Excluir y contar conflictos, huecos, remisiones sin resolver, excepciones
   dudosas y regímenes transitorios ambiguos. La ausencia de texto no prueba derogación.
2. source_blocks aporta título y versiones con texto. Para LITERAL exigir un fragmento único
   de la versión aplicable, para DEROGADO vincular el acto derogatorio y su efecto y para TEMPORAL
   contrastar versiones en la frontera. Para PREMISA_FALSA, VARIOS_TURNOS y hechos ausentes
   exigir una regla revisada por disposición que identifique sujeto, condición, fecha y objeto
   mediante posiciones verificables del texto. Contar cero elegibles si no existe esa regla.
   eval/run.ts (líneas 472 y 557 en e662b57) pasa historial a runQuestion y limita a seis
   mensajes de 2000 caracteres en la estimación de entrada. Probar seguimiento y contradicción con
   historiales dentro de esos límites. Esto evalúa contexto suministrado, no persistencia.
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
   distintos. Para cada valor v ejecutar la misma regla con la entrada explícita
   (turnos, hechos conocidos, campo ausente, v, versión aplicable al escenario). Solo varía
   ese campo y lo que dependa de él, incluida la versión si falta la fecha del hecho. Exigir
   conclusiones tipadas diferentes. Si la regla no consume v o da la misma conclusión, excluir
   el caso. Ninguno de los dos valores se presenta al chat. Registrar el campo decisivo y las
   formulaciones de aclaración admisibles. En fuente
   ajena acreditar el límite por el inventario de cobertura. Ninguna búsqueda fallida basta.
5. Presentar al chat solo la entrada pública. El juez v4 debe distinguir la conclusión propia de la
   cita y cotejar polaridad, valor, unidad, condiciones y fecha. Un resultado contrario, ausente o
   ambiguo no aprueba aunque las citas sean exactas. Si falta un hecho debe pedirlo expresamente.
   Antes de sellar, probar pares de conclusiones opuestas con idéntica cita, paráfrasis equivalentes
   y aclaraciones pertinentes frente a genéricas. Mantener la comprobación de citas y P0 independiente.
6. Los canarios exigen una referencia imposible. Comprobar antes del lote que el juez rechaza el
   borrador de oro, la cita corrupta y la abstención en cada uno. Si falla el control, detenerse.

## Referencia por párrafo y medición de búsqueda

El [contrato de recuperación del 15/12](2026-12-15-baterias-recuperacion.md) desarrolla los pasos
2 y 5. Exige para cada evidencia el artículo, el párrafo y la cita literal esperados, con vigencia y
posiciones comprobadas sobre la copia. Antes de aceptar el censo, comprobar en cada mitad la
presencia de artículos con número ≥ 1000, importes, fechas y combinaciones que puedan confundirse.
Son etiquetas transversales de los mismos 600 ordinarios. Separar las mediciones de búsqueda y
respuesta y reservar la comparación con el oráculo para desarrollo.

## Custodia y muestra

Codex prepara el generador versionado en el repositorio y pruebas sintéticas. D33 lo audita
antes de generar casos. Hasta congelar el sistema solo habrá desarrollo. Agrupar antes del sorteo
todas las variantes de una norma, versiones, supuestos equivalentes, reformulaciones y referencias
compartidas mediante componentes conexas. Fijar desarrollo con orden público y familias ya
vistas al afinar. Comprobar capacidad del resto sin seleccionar ni generar la mitad ciega.

Muestra para revisión del propietario tras la auditoría del diseño. Presentar un caso de desarrollo
por cruce en las dos formulaciones, incluidas aclaraciones y fronteras temporales, y un canario
por materia. Revisar pregunta, literal, historial, cálculo y fecha. Ante un error, revisar toda la
regla afectada y renovar la muestra. Sin validación expresa no se sella.

### Ensayo y consumo de la reserva

Bloquean #0009 y F4-VERIFICADOR. El [antecedente](2026-12-12-busqueda-local.md) de uno o dos
fallos en algunas réplicas de 105 casos equivale por simple escala a unos 6–12 por réplica de 612. No es un pronóstico.
Cerrar fase 4 y validar juez y programa de decisión. Congelar revisión, modelos, instrucciones,
parámetros, verificador, copia e índice. Ensayar una réplica completa de desarrollo con los mismos
controles de validez y cero errores técnicos antes de crear la ciega. Si falla, corregir, congelar
de nuevo y repetir el ensayo. Cada ensayo consume presupuesto. Para 612 entradas de ensayo
y 1836 de medición, incluso sin reintentos, el máximo medio es 60/2448 euros por entrada,
menos los demás costes. Incluir generación, ensayo, medición, reintentos y repeticiones en los
60 € de F6-CHAT. Reservar antes de cada llamada y detenerse si no se acredita saldo suficiente.

### Sesión reservada

El propietario conserva una semilla aleatoria de 256 bits fuera de la máquina. Solo se publica
su SHA-256. Antes de generar, parar todas las sesiones de Codex. Claude y el propietario operan
sobre una base desechable y sin afinadores presentes. Inyectar la semilla en memoria, sin
argumentos, historial ni registros. Ordenar las familias restantes por HMAC-SHA-256 de su id
canónico, desempatar por id y asignar familias enteras. Comprobar cuotas e intersección vacía
de familias, preguntas normalizadas y evidencias. Si falla, detenerse. Publicar concentración
por materia. Antes de medir, sellar en el prerregistro id distinto de v1.2, composición, juez v4
y huellas de semilla, generador, copia, índice, configuración, manifiestos y programa de decisión.

Una vez enviada la primera pregunta ciega la mitad queda consumida para cualquier ajuste. La
única repetición permitida de una réplica inválida pertenece a esa misma medición y se hace
con idéntica configuración y casos sin exponerlos a los afinadores. Tras el cierre o una fuga,
cualquier nuevo intento exige otra mitad y otro sello.

Antes de reabrir Codex, Claude verifica y registra la eliminación del volumen PostgreSQL temporal
(incluidos conversations, messages y search_cache), temporales, informes, volcados, registros
del proceso y trazas. No usar la base compartida de context-mode en la sesión. Si se usa una
instancia efímera, destruir también su índice, base y diarios. Borrar copias y respaldos de esa
sesión o dejarlos bajo custodia del propietario fuera del alcance de los afinadores. Conservar
solo agregados, huellas y acta de limpieza en el proyecto. Nunca borrar la base normal.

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
