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

Por [D30](../DECISIONES.md), la mesa del chat prepara el generador versionado y sus
pruebas sintéticas. La generación privada corresponde exclusivamente al custodio independiente
cuando la mesa registre aprobación expresa tras D33, versión y commit. Esa aprobación no
autoriza el sello ni la medición. En diseño, solo datos sintéticos y censo de capacidad.
Agrupar antes del sorteo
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
controles de validez y cero errores técnicos antes de generar la ciega. Si falla, corregir, congelar
de nuevo y repetir el ensayo. Cada ensayo consume presupuesto. Para 612 entradas de ensayo
y 1836 de medición, incluso sin reintentos, el máximo medio es 60/2448 euros por entrada,
menos los demás costes. Incluir generación, ensayo, medición, reintentos y repeticiones en los
60 € de F6-CHAT. Reservar antes de cada llamada y detenerse si no se acredita saldo suficiente.

### Sesión reservada

La separación por norma procede de D30 en [DECISIONES](../DECISIONES.md).
El 15 de diciembre de 2026 el propietario autorizó preparar el aislamiento con estas
palabras. «Otra cuenta del sistema y pausa acordada durante la generación».
Ante la pregunta «¿qué sesión o cuenta independiente designas para la mitad ciega?»,
respondió «lexprepara» (#0221 y #0247). La sesión de custodia debe ejecutarse bajo
esa cuenta y mantenerse ajena al afinado. Se comprobó que la cuenta existe y es
distinta de la de coordinación. Quedan pendientes el ensayo de aislamiento, el horario
de la pausa y la autorización para generar.
Los permisos de directorio por sí solos permiten acceso desde procesos del mismo usuario.
Antes de crear una semilla, el custodio comprueba el cierre de #0221 y #0247, la
autorización expresa del propietario, el aislamiento y la pausa efectivos y la aprobación
D33 de la versión y el commit exactos del generador. Un aviso en el registro de
coordinación por sí solo carece de valor de autorización.

Ensayo de aislamiento antes de generar

1. El custodio trabaja desde la cuenta designada, con directorio personal y temporales
   propios. Verifica que sus procesos, la copia desechable y el índice se ejecutan bajo
   esa identidad y que la versión de entrada coincide con las huellas aprobadas.
2. Ensayar con un directorio desechable distinto del de custodia y datos sintéticos.
   El custodio debe poder leer el centinela. Desde las cuentas de afinado deben fallar
   el listado y la lectura de ese centinela. Si hay acceso compartido a archivos, base,
   volcados o trazas, corregirlo y repetir el ensayo antes de acordar el inicio.
3. Acordar con el propietario inicio, alcance y reanudación. Exigir acuse de pausa de
   cada sesión de afinado antes de crear la semilla. Ante falta de acuse o reanudación
   prematura, bloquear la operación y la publicación de huellas.
4. El custodio confirma el cierre de los procesos y la retirada de temporales antes
   de la reanudación acordada. El acta compartida recoge el resultado de los controles,
   la versión y las huellas autorizadas, sin credenciales, semilla ni casos.

No generar mientras falte aislamiento o no haya pasado el ensayo de la copia y el índice
congelados. Si cambia alguna huella de entrada, invalidar la generación y repetir desde
el ensayo, con nueva aprobación y sin reutilizar los casos para afinar.

El custodio crea una semilla aleatoria de 256 bits y la conserva en privado. La lee sin
argumentos, historial ni registros. Exigir destino explícito dentro de ~/n8nJuridico-custodia/
con permisos 700 y umask 077, también para temporales, trazas y manifiestos. Rechazar enlaces,
escapes y sobrescritura. Trabajar con una base desechable aislada. Ningún afinador accede a
esa carpeta. Comprobar con centinelas sintéticos que incluso ante fallos no salen secretos.

Fijar copia, índice, configuración y entradas canónicas. Ordenar las componentes restantes por
HMAC-SHA-256 con la semilla como clave y el id canónico UTF-8 como mensaje. Desempatar por
bytes del id y asignar componentes enteras. Validar en privado cuotas e intersección vacía de
familias, preguntas normalizadas y evidencias con desarrollo. Si falla, detener sin resorteo ni
identificadores en el diagnóstico compartido. Exigir bytes idénticos al permutar las entradas
sintéticas. La mitad completa usa JSONL versionado, una entrada con su referencia privada por id, en
orden de bytes UTF-8 del id, JSON canónico RFC 8785, LF tras cada registro incluido el último,
sin BOM, tiempos ni rutas variables. Rechazar ids duplicados y entradas no canónicas. Cambiar
una referencia debe cambiar la huella global. El custodio comunica en ambos registros su SHA-256
global, versión y commit del generador. Publicar la concentración agregada por materia
(número de normas distintas y máximo de casos por norma) sin identificadores ni detalles
de casos cuando se publique el resumen autorizado. De lo privado solo se publican huellas SHA-256 en Git.

Antes de medir, tras validar la muestra y declarar el juez, sellar en el prerregistro id distinto
de v1.2, cuotas, juez v4 y huellas de semilla, generador, copia, índice, configuración, manifiestos
y programa de decisión. Verificar coincidencia con lo generado. Solo el custodio entrega la mitad
ciega a la orden acordada de F6-CHAT. Solo devuelve un resumen agregado a la mesa.

Una vez enviada la primera pregunta ciega la mitad queda consumida para cualquier ajuste. La
única repetición permitida de una réplica inválida pertenece a esa misma medición y se hace
con idéntica configuración y casos sin exponerlos a los afinadores. Tras el cierre o una fuga,
cualquier nuevo intento exige otra mitad y otro sello.

Al cerrar la operación, el custodio verifica y registra la eliminación del volumen PostgreSQL temporal
(incluidos conversations, messages y search_cache), temporales, informes, volcados, registros
del proceso y trazas. Nunca introducir datos privados en context-mode compartido. Si se usa una
instancia efímera, destruir también su índice, base y diarios. Borrar copias y respaldos de esa
sesión o dejarlos bajo custodia independiente fuera del alcance de los afinadores. Conservar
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
