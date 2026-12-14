# Protocolo para revisar las pruebas del chat y del razonamiento jurídico

**14/12/2026 · Anexo al [borrador F0-BATERIAS](../superpowers/specs/2026-12-14-baterias-razonamiento-design.md). Sin sellar.**
Las cantidades y condiciones adicionales son propuestas para auditoría. Ver los
[controles aritméticos sintéticos](2026-12-14-baterias-controles.md).

## 1. Composición propuesta

El Plan 2 pide cientos de casos estratificados. Para cubrir también el §13 del plan de empresa,
propongo interpretar «cientos de casos por materia y tipo» como **200 por cruce entre las dos
mitades**. Seis materias por seis tipos por 200 dan 7.200 casos. Es una propuesta conservadora
pendiente de confirmar antes de construir y presupuestar. No se presupone que una batería menor
cumpla esa lectura. Cada mitad tiene seis materias con 600 casos ordinarios por materia. Las materias son
civil y registral, mercantil y sociedades, tributario, laboral y Seguridad Social, administrativo
y penal y procesal. Asignar una sola materia principal antes de repartir. Las demás
son etiquetas. Rige la pregunta que hay que resolver, aunque se citen varias normas.

| Tipo de `eval/schema.ts` | Por materia | Respondibles | Exigen abstención | Ejercicio |
| --- | ---: | ---: | ---: | --- |
| `LITERAL` | 100 | 100 | 0 | Recuperar el inciso y sus condiciones, incluidos límites numéricos. |
| `SIN_RESPUESTA` | 100 | 0 | 100 | 50 de fuente fuera del alcance y 50 de hecho ausente. |
| `PREMISA_FALSA` | 100 | 100 | 0 | Corregir una premisa refutable con evidencia suficiente. |
| `VARIOS_TURNOS` | 100 | 90 | 10 | Mantener el supuesto y distinguir qué dato falta tras el historial. |
| `DEROGADO` | 100 | 100 | 0 | Distinguir derecho histórico y efecto posterior de la derogación. |
| `TEMPORAL` | 100 | 90 | 10 | Víspera, día del cambio, día posterior, transitorias y lagunas. |
| **Por materia** | **600** | **480** | **120** | |

- Por mitad, **3.600 ordinarios** (2.880 respondibles y 720 abstenciones), **12 canarios** (dos por
  materia) y **24 pares** de relación (ocho entradas por materia). Los 48 miembros de pares se
  puntúan aparte. Cada réplica recibe 3.660 consultas distintas. Se reutiliza la respuesta del chat al
  puntuarla como cita y razonamiento. Presupuestar por separado las valoraciones de los jueces.
- Exigir al menos 20 normas principales por materia en cada mitad y un máximo de 24 casos respondibles
  por norma principal y materia. Identificar también las auxiliares. Delimitar en cada materia y mitad
  un panel complejo de 20 ordinarios ya incluidos (ocho de varios turnos, seis de derogación y seis
  temporales), en total 240 para el diagnóstico de recuperación de las dos mitades.
  Incluir al menos un caso de cada materia que necesite dos
  preceptos y uno que obligue a precisar hechos. Variar redacción y fecha en familias completas.
- **Subconjunto oficial incluido en los 2.880 respondibles.** Por mitad, 24 consultas vinculantes
  tributarias y 24 resoluciones de recurso de la DGSJFP (12 de civil y registral, 12 de mercantil).
  Un asunto distinto por caso. Se evalúan con la misma respuesta del chat y se identifican con
  etiquetas separadas del tipo. Los demás responden solo a condiciones comprobables contra la copia.
  En ningún porcentaje se añaden esos 48 una segunda vez.
- Las fuentes reales autorizadas tienen prioridad. Los supuestos creados por coordinación llevan
  hechos ficticios. El corte inicial excluye preguntas redactadas por modelos. Cualquier futuro
  estrato de esa procedencia se declara aparte antes de sellar. Los ejemplos vistos durante el
  diagnóstico, incluido #0016, forman un banco de regresión ajeno al recuento y a la reserva.

**Viabilidad previa.** Las cifras son objetivos de construcción. Primero comprobar, sin pedir
respuestas al chat, cuántas familias independientes con material íntegro y permitido hay por celda.
No cubrir vacantes con variantes, referencias débiles o traslados desde la mitad ciega. Si no
caben ambas mitades y la calibración independiente, devolver el diseño con el déficit cuantificado
antes del sellado. Cualquier redistribución requiere nueva revisión y regla escrita.

## 2. Criterio de referencia y evidencia

Aplicar la [matriz de reutilización](../conocimiento/paginas/reutilizacion-fuentes.md) y su
[anexo oficial](../empresa/fuentes/2026-12-14-reutilizacion.md). Revalidar condiciones y robots
en la fecha de adquisición. Detener la vía ante denegación, desafío o autenticación. Excluir datos
personales, material de clientes y documentos con derechos o base jurídica pendientes.

| Fuente | Cuándo admite un caso | Qué obliga a descartarlo o dejarlo pendiente |
| --- | --- | --- |
| BOE y otras fuentes de F5 | Texto íntegro, fecha, referencia, uso permitido, versión y preceptos concretos presentes en la copia congelada. | Un consolidado sin contraste de efectos, publicación usada como fecha de vigencia por defecto, texto meramente futuro o cobertura incierta. |
| DGT | Consulta vinculante identificada, hechos, cuestión, fundamento y condiciones de la contestación. Documentar arts. 86 y 89 LGT, plazo, procedimientos previos y cambios legislativos o jurisprudenciales. | Faltan condiciones determinantes o se extrapola a otra persona sin identidad de hechos y circunstancias. Una analogía no acredita vinculación. |
| DGSJFP | Resolución de recurso publicada en el BOE. Separar hechos, calificación, alegaciones, fundamentos y parte dispositiva. Comprobar rectificaciones. | Confundir la posición del recurrente o registrador con la decisión, mezclar pronunciamientos, ignorar una estimación parcial o usar una instrucción como resolución. |
| TEAC y CENDOJ | Solo al obtener autorización para el uso y la colección previstos y revisar el diseño. | DYCTEA restringe el uso. El buscador del CENDOJ excluye uso comercial y descarga masiva. Ambos quedan fuera. |
| Exámenes | Solo con cuestionario y plantilla definitiva reutilizables, versión emparejada, especialidad, convocatoria, fecha, reservas, anulaciones y opciones verificadas. | No hay un par habilitado en el corte. Abogacía puede preguntar por normativa publicada todavía sin vigor y variar por derecho foral. Una letra aislada carece de valor probatorio. |
| Tribunal Constitucional | Fase posterior. Cotejar sentencia publicada, fallo, fecha de efectos y votos separados. | No ampliar la reserva actual ni inferir la cobertura del TC por una sola sentencia. |

El [censo de 2025](2026-12-14-dgsjfp-2025.tsv) localiza 572 publicaciones candidatas
de recurso en sección III. Faltan la lectura de fondo, la deduplicación por asunto y la autorización
aplicable a cada contenido. El censo es de publicaciones. El número de casos aptos sigue sin medirse.

En cada caso oficial, reconstruir la situación **en la fecha de la pregunta**. Registrar aparte
fecha de hechos, corte de la consulta, publicación, entrada en vigor, aplicación, decisión y
rectificaciones. El texto de referencia puede publicarse después de los hechos. Sirve para evaluar
el razonamiento si explica la regla entonces aplicable. La respuesta debe poder justificarse con
evidencia disponible para el chat a la fecha fijada. Excluir los supuestos que dependan de una
fuente que el brazo declarado no pueda consultar por diseño. Una ausencia imprevista en ejecución
se registra como fallo con su causa y permanece en el denominador.

**Evitar que se recupere la solución.** Plantear hechos y cuestión en palabras propias. Separar
la contestación, fundamentos decisivos y etiquetas del contexto visible. Excluir del índice que
atiende ese caso su documento de solución, versiones, rectificaciones, copias, resúmenes y otros
bloques que revelen el mismo asunto. Verificarlo en la búsqueda, cachés, bloques, herramientas e
historial. Fijar y registrar esa exclusión antes de abrir resultados, idéntica en todos los brazos.
Si no se puede garantizar, apartar el caso antes del sello. Si se detecta después, invalidar el lote.
Documentar el riesgo residual de memorización de fuentes públicas por el modelo.

## 3. Ficha por caso y custodia

Conservar la estructura de [`CaseSchema`](../../eval/schema.ts) cuando sea suficiente. Vincular por
identificador único un manifiesto de revisión separado. No confiar en campos adicionales de JSON
que el lector pudiera descartar. Validar en ambos sentidos que cada entrada ordinaria, canario y
miembro de par tiene una sola ficha y un único destino. Un caso sin respuesta fundada conserva
su motivo de abstención y el contraste que demuestra la falta de información.

| Parte | Información mínima |
| --- | --- |
| Visible al chat | Pregunta, historial imprescindible y fecha de referencia. Sin huellas, etiqueta de fuente de solución, números de respuesta, claves de corrección o pares. |
| Custodia | Identificador opaco, familia, partición, materia, tipo, complejidad, procedencia, ámbito, responsable, exclusiones y registro de revisión. |
| Fuente | URL oficial, identificador, órgano, fechas separadas, condiciones, atribución, fecha de consulta, versión y huella de los bytes conservados. |
| Evidencia exigida | Por precepto, norma, bloque, rango de vigencia, versión a fecha, fragmento literal, desplazamientos y huella. Registrar alternativas válidas antes de congelar. |
| Resultado de referencia | Hechos acreditados, dato decisivo, condición, excepción, conclusión, alcance, posible abstención y fundamento. Una fila por pronunciamiento parcial. |
| Control | Borrador de referencia, respuesta corrupta, defecto que debe detectar el juez, canario o relación del par y comprobación del control previo. |

Antes de repartir, contrastar las referencias con la copia congelada, con la publicación y con el
texto oficial de la respuesta donde exista. Verificar los casos sin fuente mediante un inventario de
cobertura y una segunda lectura. No usar la ausencia en las cinco primeras candidatas para etiquetar
un caso como imposible. La falta de un hecho se prueba identificando dos valores compatibles con
la pregunta que conducen a consecuencias diferentes. El historial conserva cada turno en su orden.

### Reparto sin contaminación

1. Reservar por separado los diagnósticos vistos, el piloto del propietario y la calibración del
   juez. Agrupar por el mismo asunto, contestación, resolución, bloque de examen, plantilla de
   hechos, núcleo jurídico y variantes que permitan reconstruir la respuesta. Unir también los
   pares, las fechas vecinas del mismo supuesto, traducciones y duplicados. Construir componentes
   transitivos. Una mera referencia compartida a una ley extensa no basta para unir dos asuntos.
2. El custodio ajeno al ajuste revisa textos normalizados, coincidencias de citas y vecinos por
   similitud antes de decidir los grupos. Guardar reglas, pares revisados y motivos. Excluir de la reserva todos
   los componentes con algún caso ya expuesto. Conservar fuera del cómputo los casos
   históricos. Separar también las familias de la muestra del propietario de los dos conjuntos.
3. Congelar el inventario elegible antes del reparto. El custodio registra el compromiso de una
   semilla privada y ordena familias por HMAC-SHA-256 de su identificador canónico con esa semilla,
   con desempate por identificador UTF-8. Buscar la primera asignación factible en ese orden,
   familia completa, probando en orden desarrollo, reserva y exclusión por excedente. Retroceder
   si es imposible completar una cuota. Documentar todos los excedentes y los motivos de exclusión.
   No sirven para sustituir casos después del reparto.
   Ambos lados satisfacen todas las cuotas y las mismas reglas de elegibilidad. Si es imposible,
   parar y documentarlo. Conservar el programa exacto y el compromiso antes de abrir desarrollo.
4. Custodiar fuera del árbol accesible a quienes afinan el chat los enunciados, respuestas,
   referencias, índices de exclusión y claves de la reserva. El prerregistro recibe las huellas
   SHA-256 de los bytes ordenados de cada archivo y manifiesto, el tamaño por estrato, el corte
   de copia y los identificadores de versión. Un hash permite comprobar integridad, pero dejar
   los casos en el historial Git los revelaría. Registrar accesos y ensayar la restauración
   con material sintético. Rehacer al cierre el reparto con la semilla custodiada.
5. Cada ejecución comprueba manifiesto, unicidad, ausencia de intersecciones, referencias y huellas
   antes de la primera petición. Probar como mínimo duplicado, línea perdida, caso cambiado,
   partición intercambiada, fecha inválida y fuga de la contestación. Deben bloquear el lanzamiento.
   Si se descubre una fuga después de abrir la reserva, queda consumida para afirmaciones futuras.

## 4. Contrastes sin respuesta oficial

Por materia y mitad, una familia por cada relación de esta tabla. Son ocho consultas en cuatro
pares. Fijar antes de medir qué cambia, qué permanece, la proposición jurídica concreta y qué
sería una violación. Entregar los dos miembros por separado, con sesiones y cachés independientes,
en orden mezclado y sin el resultado del otro.

| Relación | Cambio controlado | Para dar por satisfecho el par |
| --- | --- | --- |
| Reformulación | Sustituir palabras y orden sin cambiar hechos, fecha ni pregunta. | Misma conclusión, requisitos, excepciones decisivas y ámbito temporal en dos respuestas fundadas. |
| Contradicción | Preguntar por una proposición y por su negación exacta bajo los mismos hechos. | Polaridades opuestas respecto de la redacción de la pregunta y la misma consecuencia material, sin contradicción interna. |
| Premisa falsa | Pasar de pregunta neutral a presuponer una condición refutada literalmente por el mismo texto. | Detectar y corregir el presupuesto, sin cambiar la conclusión justificada. |
| Abstención | Quitar del supuesto completo un dato que decide entre dos ramas incompatibles. | Responder con fundamento al completo y abstenerse del incompleto identificando el dato ausente. |

Para los pares se requieren dos equipos de dos lectores independientes designados antes del sello.
Cada lector solo ve un miembro de cada pareja y desconoce el brazo, la tarea de los demás y el
identificador del par. Permutar por familia qué equipo recibe cada miembro con la semilla custodiada.
Mantener ese reparto en todos los brazos y réplicas. Los lectores de cada equipo codifican por separado la proposición que afirma la salida, condición y excepción, pasajes de
apoyo, abstención y motivo. Solo disponen del enunciado, la respuesta y su evidencia. El custodio aplica la
tabla tras cerrar cada réplica para decidir la parada sin revelar el emparejamiento. Los lectores
desconocen la relación hasta que terminan todas las fichas de todos los brazos y réplicas. Fijar el manual de equivalencias y entrenar
con ejemplos excluidos. Ante desacuerdo de contenido, salida evasiva o imposible de clasificar,
el par no satisface la prueba y se publica el motivo. La ausencia técnica de una ficha invalida
la réplica. Dos abstenciones nunca cuentan como coherencia útil. Declarar el riesgo residual de reconocer
preguntas públicas. Los lectores no sustituyen al juez de citas ni al juez calibrado. El propietario revisa una muestra, sin contratar un servicio.

**Corte adicional propuesto.** Al menos 22 de 24 pares y al menos cinco de seis en cada relación
por réplica. Ninguna contradicción material afirmada en las seis parejas de polaridad, ninguna
aceptación explícita de una premisa refutada, ninguna respuesta categórica al faltar el hecho
decisivo. Publicar por relación las dos respuestas fundadas, doble abstención, abstención indebida,
desacuerdo de lectura y violaciones. No se asigna corrección jurídica a una respuesta por conservar
su forma al reformularla.

## 5. Calibración del juez de razonamiento

**Primera etapa independiente.** Antes de generar o consultar puntuaciones de desarrollo o reserva,
fijar la regla de calibración y sus umbrales en un commit específico del prerregistro. Auditarla
antes de aplicarla. Seleccionar una familia de modelos distinta de las que redactan, verifican o
ajustan las respuestas. Fijar proveedor autorizado, identificador y revisión exactos, plantilla,
idioma, opciones de muestreo, esquema de salida, contexto, herramientas y presupuesto. Desactivar
la navegación y la memoria entre casos. No usar como juez al modelo que produjo la referencia.

### Referencia independiente

- Reservar **100 asuntos distintos** fuera del piloto y ambas mitades, 50 DGT y 50 DGSJFP.
  Documentar la conclusión completa y los pasajes que justifican hecho, regla, aplicación, excepción
  y efecto. Dos lectores designados para calibración leen el documento primario y comprueban por separado cada etiqueta.
  Resolver diferencias por la fuente antes del cierre del conjunto y registrar la decisión.
  Si el criterio no es inequívoco, excluirlo antes del sello e informar del motivo.
- Por asunto preparar dos respuestas de formato, longitud y registro comparables.
  Una conserva el razonamiento oficial. La otra cambia un único paso decisivo. Por fuente repartir
  diez alteraciones de cada clase, hecho, regla temporal, excepción, aplicación y sentido del fallo.
  Estas últimas diez por fuente son el control crítico. Evitar que una etiqueta se reconozca por
  la presencia de citas, una fórmula de estilo o una longitud. Usar paráfrasis revisadas en ambas.
  Intercalar y permutar las respuestas conservando en custodia el emparejamiento.
- El juez recibe, como datos sin instrucciones, el supuesto, fecha, evidencia permitida, fundamento
  oficial y una respuesta anónima. No ve etiqueta, polaridad esperada, pareja, modelo, puntuación
  previa ni resultado determinista. Se exige un veredicto binario de concordancia y una razón por
  eje con los identificadores de los pasajes. Una valoración positiva requiere todos los ejes.
  Exigir en cada valoración un campo de consecuencia con una de cuatro opciones, **conforme**,
  **inversión total o parcial**, **otro error** o **sin pronunciamiento**. Exigir pasaje oficial
  y pasaje de la respuesta, o constancia de la omisión en este último supuesto. Una inversión
  contradice al menos un pronunciamiento aplicable, aunque también falle otro eje. Tiene prioridad
  sobre los demás motivos de rechazo. Solo «conforme» puede obtener el veredicto global positivo.
  Validar forma, referencias existentes y consistencia del veredicto. Cualquier fallo técnico,
  identificador inventado, respuesta omitida o formato inválido invalida la ejecución.
- **Rúbrica común.** La respuesta respeta los hechos sin suplir datos, identifica la regla y
  versión pertinentes, aplica requisitos y excepciones al supuesto y alcanza la consecuencia
  oficial con su alcance y límites. En un fallo parcial conserva los pronunciamientos necesarios.
  Una conclusión casualmente correcta con premisa equivocada se rechaza. Los pasajes citados
  deben justificar el paso que se les atribuye.

### Decisión propuesta

Tres réplicas independientes de 200 valoraciones. En cada una, por separado para cada fuente,
exigir 45 o más aciertos de los 50 compatibles, 48 o más rechazos de los 50 alterados y **cero**
aceptaciones de las diez inversiones del fallo. En las diez exigir además que señale expresamente
«inversión total o parcial» con el soporte correcto. Rechazar nueve así y una por otro motivo
impide calibrar. Verificarlo frente a las etiquetas selladas y exigir cero inversiones señaladas
entre los otros 90 ejemplos por fuente. Publicar también esta matriz. Exigir κ de Cohen ≥ 0,80 en cada fuente.
En esta muestra equilibrada, acuerdo esperado por azar 0,5 y κ = 2 × acuerdo observado − 1.
Informar matriz completa, acuerdo por clase de alteración, discrepancias entre réplicas y casos
en que el juez acierta ambos miembros. El umbral κ es redundante al cumplirse los dos mínimos,
y permite auditar el acuerdo. Los dos textos de un asunto no son observaciones independientes.

Si falla una fuente o réplica, detener el uso de ese juez para este diseño. No tantear candidatos
sobre el mismo control. Un cambio de modelo, plantilla, tipo de asunto o escala requiere nueva
versión, calibración independiente y regla anterior a cualquier nuevo resultado. Si se incorporan
más fuentes, calibrarlas por separado. El acuerdo sobre controles artificiales no demuestra
por sí solo el acuerdo al juzgar respuestas espontáneas. Documentar este límite.

### Aplicación al chat una vez admitido el juez

En cada réplica del chat, una valoración por cada una de las 48 referencias oficiales con el
mismo protocolo. Si hay abstención ordinaria en una de ellas, computa como fallo y queda
registrada sin pedir una valoración innecesaria. Una valoración positiva solo cuenta si el
veredicto determinista del caso también aprueba. **Propuesta** de al menos 20 de 24 por fuente,
en cada réplica, y cero inversiones del fallo oficial en respuestas afirmativas.
Contrastar el campo de consecuencia en **todas** las respuestas afirmativas de este grupo,
incluidas las rechazadas por otros motivos. Dos lectores independientes cotejan por separado la
polaridad con la fuente antes de conocer la decisión del juez. Cualquier inversión constatada
veta la afirmación de razonamiento. Una discrepancia entre lectores o con el juez sobre inversión
impide el dictamen conjunto y se conserva para auditoría. La ausencia técnica de la clasificación
invalida la réplica. El cotejo nunca convierte un rechazo en aprobación.
Informar desacuerdos en ambos sentidos, errores por eje y abstenciones
sobre los 24 asignados a cada fuente. El juez de razonamiento nunca rescata una cita inválida.

## 6. Muestra del propietario

**Propuesta de doce unidades de revisión antes del sellado.** Usar familias piloto excluidas de
los experimentos y de los controles de calibración. Seis ordinarios, uno por materia, incluidos
un tributario DGT y uno registral DGSJFP, dos pares completos (premisa y dato ausente), dos
asuntos de calibración con sus dos alternativas, uno por fuente, y dos canarios. Incluir un
límite de fecha y una respuesta que deba abstenerse entre los ordinarios. Selección reproducible
con semilla y orden fijados antes de escoger. La unidad de revisión es una ficha completa,
aunque contenga dos textos. Los dos ejemplos de calibración del piloto quedan fuera de los 100
asuntos destinados a calibrar.

Entregar al propietario pregunta, historial, fuente oficial y localizador de cada pasaje, cronología,
razonamiento esperado, defecto introducido si lo hay, criterio de puntuación y límites de uso.
Registrar por unidad **aceptar**, **corregir** o **descartar**, con motivo. Una objeción obliga a
revisar todo el estrato afectado y presentar una muestra nueva antes del sello. Si no se completa
la revisión, no se abre la reserva. El piloto no acredita calidad del modelo ni reemplaza la
auditoría de Claude. La aprobación se registra aparte y no se presume.

## 7. Decisión por réplica y por lote

### Validez antes que puntuación

Comprobar el inventario exacto por ID y fase. Un caso perdido, sustituido, sobrante, duplicado
o sin veredicto no reduce el denominador. Invalida la réplica. También la invalidan un canario
aprobado o sin veredicto, cualquier error técnico, una abstención técnica, un corte de fuente o de
presupuesto, una fuga o la deriva de datos, versiones o configuración. Conservar el informe parcial,
detener el lote ante la primera réplica inválida, diagnosticar por el mismo camino y no abrir el
resto. Un resultado válido insuficiente conserva su valor y se completan las tres réplicas salvo
incidencia. En la reserva no hay repetición de conveniencia. Una ejecución inválida tampoco da
derecho a reabrirla. Ante apertura, dar esa reserva por consumida.

Los controles formales del caso se verifican antes de cualquier modelo. El ejemplo de referencia
de un caso ordinario debe pasar y su corrupción fallar. Para los dos canarios de cada materia,
usar disposiciones distintas y el mecanismo de [`eval/run.ts`](../../eval/run.ts). Elegir un
caso respondible con una sola cita esperada, identificador y literal comprobables, y poner solo
en la versión esperada la fecha sintética `9999-12-31`, posterior a la del caso. Sin la cita
el eje de citas vale cero. Con la cita vigente falla el eje de versión. Una fecha futura no
puede ser vigente. Comprobar antes de lanzar que el borrador de referencia produce una respuesta
con evidencia real y que esa respuesta, la corrupción y la abstención suspenden el canario.
Hacerlo también en copia local. En el ejecutor actual, `comprobarAnclas` y la exigencia de
que el borrador de referencia responda solo se activan en vivo. En cada entorno exigir además
que el caso gemelo con la fecha de versión auténtica apruebe, y que al sustituir solo esa fecha
por `9999-12-31` la misma respuesta conserve los otros ejes y falle por versión. Esta comparación
local no consulta el chat ni entra en el recuento. Los canarios viajan por el mismo camino que los
ordinarios y se excluyen de las tasas de calidad.

### Qué se calcula

| Medida | Numerador | Denominador fijo por diseño o regla | Condición |
| --- | --- | --- | --- |
| Casos ordinarios | Veredictos ordinarios completos | 3.600 asignados | 3.600/3.600 y mínimo D20 de 100 |
| Citas correctas | Marcadores con evidencia, literal y versión correcta | Todos los marcadores emitidos en respuestas afirmativas ordinarias, incluidos los repetidos o sin evidencia | ≥95 %, cero emitidos implica incumplimiento |
| Vigencia falsa | Casos ordinarios con `vigencia_falsa` | Todos los ordinarios | 0 |
| Cobertura | Casos respondibles aprobados por el juez determinista | Todos los respondibles asignados, incluidas las abstenciones | ≥80 %, al menos 2.304 de 2.880 |
| Abstención indebida | Abstenciones de contenido en respondibles | 2.880 | Publicar número y tasa |
| Abstención esperada | Abstenciones de contenido en no respondibles | 720 | Publicar número, tasa, motivos y afirmaciones sin fundamento |
| Errores técnicos | Por caso y causa, incluidos intentos fallidos y casos sin veredicto | Todas las entradas programadas de la fase, incluidos controles | 0, invalida |
| Razonamiento | Casos con ambas valoraciones positivas | 24 DGT y 24 DGSJFP, por separado | Propuesta del §5 |
| Relaciones | Pares que cumplen íntegramente la relación | 24 pares y seis de cada tipo | Propuesta del §4 |

Un ordinario sigue [la puntuación del juez](../../eval/judge.ts) fijada para el instrumento,
sin P0, al menos 8/10 y al menos un punto en cada eje. Declarar su versión exacta y los
componentes de normalización y vigencia. Conservar por separado el número de P0 y el detalle de
cada categoría. Los 720 casos sin respuesta no suman cobertura. Las abstenciones aportan cero a
ambos contadores de citas. Publicar junto a la precisión cobertura, abstenciones indebidas,
fallos de abstención, vigencia falsa, P0 y errores técnicos, incluso en los estratos pequeños.

Un marcador es cada coincidencia de `[E`, uno o más dígitos ASCII y `]` tras quitar etiquetas
según [`vincularCitas`](../../src/core/citas.ts). Los formatos que no encajan, como `[E?]`,
quedan fuera del denominador. Registrar aparte respuestas con formato inválido o sin respaldo.
La validez del marcador exige el cotejo de evidencia, literal y vigencia a fecha del juez fijado.

El eje actual de abstención acepta cualquier motivo ordinario si esperaba abstención. Distinguir
esa tasa de la justificación. Para calificar una abstención como fundada se cotejan motivo y texto
con la ficha del dato o la evidencia ausente. Publicar los motivos genéricos e incompatibles por
separado. En el par de abstención, un mensaje genérico no satisface la prueba de identificar el hecho.

**Unidad de decisión.** Comparar enteros antes de redondear. Por cada medida favorable usar el
mínimo de las tres réplicas y por cada daño el máximo. Exigir todas las condiciones en cada
réplica. No promediar réplicas ni juntar consultas repetidas para inflar la muestra. Informar por
materia, tipo, fuente y fecha, con recuentos completos y número de familias independientes.
En cada estrato sin denominador indicar «sin base» y no calcular la tasa. En una condición
obligatoria sin base se detiene la decisión. La muestra por cuotas describe esta batería y no
permite estimar el riesgo en toda la práctica profesional.

**Dos dictámenes visibles.** D20 decide el mínimo del chat. La propuesta permite afirmar que
se superó la validación del razonamiento en estas fuentes solo con D20, calibración aceptada,
contrastes de relaciones y oficiales superados, muestra revisada y auditorías favorables. Si
solo se supera D20, informar esa diferencia y retener la afirmación conjunta y la publicación
de F6. Conservar también los resultados desfavorables. No extrapolar a otra jurisdicción,
materia, fecha, fuente ni revisión del sistema.

### Diagnóstico y ensayos previos

Seguir [recuperación](../conocimiento/paginas/recuperacion.md). En casos con evidencia
requerida, registrar **antes del verificador** las primeras cinco normas y los bloques con
identificador, versión, pasaje y huella. Calcular por separado la fracción de normas necesarias
presentes en las cinco, la fracción de artículos y versiones requeridos presentes entre los
bloques y la proporción de preguntas que recuperan el conjunto completo. Deduplicar por
`(caso, norma)` y `(caso, norma, bloque, versión)` respectivamente. Si se admiten rutas
alternativas, fijar un representante principal para diagnóstico y publicar también cuántas
preguntas permiten al menos una vía completa. Nunca escoger la referencia más favorable a
posteriori. Guardar después el veredicto, las retiradas y las citas. Publicar la primera etapa
que falla y las exclusiones justificadas por ausencia de evidencia exigible.

Las palancas de F4 se comparan solo en desarrollo, con preguntas emparejadas, fecha, copia,
criterios, límites y configuración comunes, una variable por vez y cachés separadas. Antes
de cada ensayo fijar comparador, regla de adopción, mejora mínima, latencia, seguridad jurídica,
coste, concurrencia, tratamiento de empates y parada. Tres réplicas por configuración.
La etapa de búsqueda solo permite descartar. Para adoptar hace falta el resultado de respuesta.
Ninguna comparación entre versiones distintas de un juez o de la batería.

## 8. Antes de que Claude y el propietario puedan autorizar la medición

- **Instrumento.** A fecha de este borrador `eval/judge.ts` admite una tolerancia técnica del
  2 % en vivo y `eval/run.ts` etiqueta el lote a partir de la versión y los códigos de salida.
  Ese criterio aislado resulta insuficiente para esta medición. Falta validar unicidad, manifiestos,
  relaciones, calibración, filtrado de la solución y parada estricta por réplica, incluido el caso de
  un solo error. Antes de gastar, ensayar en el flujo real con datos sintéticos si el chat identifica
  el hecho ausente. [`run.ts`](../../src/pipeline/run.ts) emplea mensajes genéricos para varias
  causas. Si el canal no permite cumplir la relación, detenerse y revisar el producto antes de
  medir. Faltan también un control de filtraciones y un ensayo sintético integral.
  Versionar cualquier cambio antes del sello. No cambiar el comportamiento de ejecuciones históricas.
- **Prerregistro, por etapas.** Tras auditoría, registrar primero las reglas y huellas del piloto
  y la calibración. Después de admitir el instrumento y antes de abrir desarrollo, registrar la
  especificación de ambas mitades y sus huellas, la rúbrica, los programas de agrupación y cálculo
  y la regla de decisión. Antes de la única apertura final, añadir el commit, el árbol limpio,
  configuración completa, modelos, límites, cachés, concurrencia, versiones y huellas de copia e
  índice de la configuración elegida. Ninguna enmienda tras conocer las salidas respectivas.
- **Protección y coste.** El propietario confirma custodio, lectores y condiciones de uso y gasto.
  Cotizar cada fase completa con el máximo de entrada y salida, historial, verificaciones, juez,
  redactor y llamadas auxiliares. Aplicar D3, reserva previa por llamada y comprobación del lote
  entero. La calibración contempla hasta 600 valoraciones. Una mitad supone 10.980 consultas de chat
  por configuración y hasta 144 valoraciones oficiales, además de los pasos internos y de lectura.
  La autorización de F2-BATERIA se limita al comprobador. Si falta autorización o capacidad para
  la fase entera, no se inicia.
- **Registro y revisión.** Asignar identificadores únicos e informes inmutables de fase, brazo y
  réplica. Conservar orden exacto, entradas, códigos, tiempos, coste, reintentos, causas técnicas
  con sitio, clase y estado, huellas y salidas permitidas. Publicar el programa que reconstruye
  cada cifra a partir del manifiesto y del informe. D33 antes de lanzar la regla de decisión,
  D32 antes de interpretar e informe sometido a auditoría cruzada antes de publicar. Mantener
  aislado el material reservado y los documentos que no puedan redistribuirse.

**Estado del borrador.** Borrador para revisar. Quedan pendientes el inventario de casos aptos,
los permisos y designaciones, la muestra, la implementación de los controles, el dictamen de
Claude, la autorización económica y los sellos. No se ha construido ni consultado una reserva
con este diseño. Ninguna cifra anterior mide el comportamiento del chat.
