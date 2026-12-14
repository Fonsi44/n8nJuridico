# Cobertura de la copia del BOE y de los índices locales · 14/12/2026

En el corte del 14 de diciembre a la 01:20:04 de Madrid hay **68 fichas sin fragmentos
en el índice de texto del chat**. Fue un error atribuir las 68 ausencias a normas futuras.
Solo en 28 casos la copia contiene versiones y todos sus fragmentos históricos empiezan
después del corte. Los otros 40 documentos conservan bloques sin versiones.

Este contraste resuelve la investigación de F0-CONSOLIDACION. Siguen abiertos el tratamiento en
el producto y la recarga operativa de F1-RECARGA. La cifra original de #0013 no venía acompañada
de una lista de identificadores. Se ha reproducido la cantidad, sin poder confirmar que sea el
mismo conjunto que el 12 de diciembre.

## Alcance del recuento

La lectura de la copia de referencia se hizo en una sola transacción de solo lectura y con
instantánea repetible. Se trabajó con datos públicos del BOE. Los dos puntos de avance,
`boe_copy_checkpoint` y `boe_trozos_marca`, indicaban el 13/12/2026 a las 12:00:00.679 de Madrid.
La segunda marca corresponde al índice del chat. No demuestra una recarga diaria del histórico.

| Conjunto | Fichas distintas | Filas | Fichas con marca coincidente |
| --- | ---: | ---: | ---: |
| Copia de legislación consolidada | 12.504 | 12.504 | 12.504 |
| Índice de texto del chat | 12.436 | 528.303 | 12.436 |
| Índice por versión | 12.464 | 673.221 | 12.464 |

Se cotejaron las marcas de origen y copia de cada ficha y la marca de copia de cada fragmento.
En ambos índices hubo cero filas con marca nula, cero marcas discordantes y cero normas ajenas a
la copia. La coincidencia refleja la revisión del documento que consta en la base. Por sí sola
no garantiza que estén todos los bloques publicados o que la copia sea la última disponible en internet.

| Fichas sin trozos en el chat | Bloques con posición | Versiones guardadas | Fragmentos históricos |
| --- | ---: | ---: | ---: |
| 28 con todos sus intervalos en el futuro | 1.671 | 1.668 | 1.497 |
| 40 sin versiones guardadas | 652 | 0 | 0 |

En las 28, la fecha de inicio de la ficha coincide con la primera fecha del índice histórico.
Las 1.668 versiones tienen texto no vacío. Los recuentos de bloques y versiones son distintos.
Por ejemplo, BOE-A-2026-24702 tiene 232 bloques y 229 versiones. Una coincidencia por norma
no acredita cobertura de cada precepto.

En las 40 restantes, 39 fichas carecen de fecha de inicio y BOE-A-2021-11871 indica el
05/08/2021. Cuatro tienen la marca `vigenciaAgotada`. El
[lector del XML](../../src/sources/boe/parse.ts) descarta versiones con fecha de vigencia vacía.
Sin contrastar los XML de origen y el proceso de copia no se puede atribuir a esa regla cada
ausencia. No se imputan fechas a los bloques a partir de la ficha.

## Qué puede recuperar el chat

El [servidor](../../src/server/deps.ts) monta el [conector local](../../src/sources/boe/local.ts).
El título se consulta en `source_docs` y las frases en `boe_trozos`. Cuando se combinan ambos
filtros deben cumplirse los dos. La [búsqueda](../../src/pipeline/run.ts) puede probar una
consulta menos restrictiva. Selecciona hasta tres candidatas por búsqueda y cinco en total,
y comprueba la redacción en la copia para la fecha pedida. Un título localizable no garantiza
que la norma llegue a la respuesta. Tampoco es correcto llamar invisibles a las 68 fichas.

La ficha BOE-A-2026-24189 coincidió por título con «salario mínimo interprofesional».
En una consulta directa al índice **por versión**, con esos términos, la misma marca y el
intervalo cerrado al inicio y abierto al final, se obtuvieron 0 filas el 31/12/2026 y 10 filas
de 10 bloques el 01/01/2027. El índice incluye el título en el material de búsqueda.
La prueba no mide literalidad del pasaje, orden de resultados ni respuestas del modelo.

## Tratamiento técnico de una consulta

- **Norma ausente de la copia.** BOE-A-2026-24701, ejemplo de #0015, no aparece en
  `source_docs` y queda fuera de las 68. El 404 de consolidada es un antecedente de la
  incidencia. No se volvió a consultar la API. Indicar que falta evidencia local para citar
  esa disposición. No inferir su inexistencia, derogación ni falta de efectos. Si se localiza
  la norma modificada, citar solo el texto comprobado de esta, con su fecha y procedencia,
  sin atribuir una cita al acto ausente.
- **Solo hay texto posterior a la fecha solicitada.** No presentarlo como aplicable en esa
  fecha. Para una consulta posterior, comprobar el bloque, el intervalo y la marca de copia
  correspondientes antes de ofrecer el pasaje. La fecha de la ficha por sí sola no basta.
- **Faltan versiones o texto del bloque.** Conservar la incertidumbre. Si falta respaldo para
  lo preguntado, abstenerse y explicar el límite de la copia. Revisar la procedencia antes
  de completar el índice. No reconstruir una redacción a partir de metadatos.

Son criterios de tratamiento de la evidencia para el Plan 5. Esta investigación no cambia
las respuestas del chat ni decide los efectos jurídicos de ninguna disposición.

## Reproducción

La [consulta SQL](2026-12-14-boe-cobertura.sql) se ejecutó con `psql -X -v ON_ERROR_STOP=1 -qAt`
sobre la copia de referencia. Termina con `ROLLBACK`. La fecha del servidor y el contenido
de la copia pueden cambiar en otra ejecución. Para comparar, anotar fecha y marcas, separar
las filas `FALTA` y `BLOQUES` y cruzarlas por identificador. Se comprobaron 68 identificadores
distintos y coincidentes en las dos listas y en la lectura previa de las 01:17. El
[detalle de los 68](2026-12-14-boe-sin-fragmentos.tsv) reproduce las columnas de `BLOQUES`
en el mismo orden, sin la etiqueta y con tabuladores. Las celdas vacías indican valor nulo
o vacío en la salida de la consulta. La marca de cada ficha es la de la copia del documento.

La revisión independiente de Codex `d32_f1_censo` contrastó la primera lectura con la ruta
del chat y el código de copia. Coordinación repitió el cruce en la transacción conjunta y
comprobó también marcas nulas y discrepancias por fila.
