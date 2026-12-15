# F0-BATERIAS · Evidencia esperada y diagnóstico de recuperación

Decisión del propietario del 15 de diciembre, a partir de [rag-ajenos](../conocimiento/paginas/rag-ajenos.md).
Extiende el [protocolo existente](2026-12-14-baterias-protocolo.md). Se mantienen las cuotas, D30,
la custodia temporal, la muestra del propietario y la revisión previa de Claude. El instrumento y
las métricas propuestas aquí requieren comprobación antes del sello. No se ha generado ninguna mitad.

El validador de f02cba4 solo permite probar el contrato con ejemplos sintéticos.
Su tipo `ReferenciaValidada` todavía no acredita una referencia para la batería.
Antes de admitirla, exigir cierre efectivo del bloque derogado (#0215), cotejo de los
actos con sus originales (#0216), anclas completas (#0219) y atestación de revisión
independiente del lector (#0220). Probar con una recuperación errónea que la versión
esperada permanece intacta y baja el grado del resultado (#0218).

## Qué contiene cada caso

Separar la entrada pública (pregunta, fecha de referencia e historial) de la referencia privada.
La referencia contiene la conclusión tipada, los hechos decisivos y la lista ordenada de evidencias
necesarias, fijada antes de redactar la pregunta. Para cada evidencia conservar los campos siguientes.

| Campo | Validación independiente del buscador |
| --- | --- |
| Norma y artículo | Identificador BOE, identificador de bloque y rúbrica del artículo con número, sufijo y apartado si procede. Conservar también el identificador de la disposición cuando corresponda. Nunca emparejar solo por número. |
| Versión | Identificador de la redacción, publicación, fecha de vigencia, intervalo de efectos, fecha a la que se pregunta y SHA-256 del texto UTF-8 de la copia congelada. Verificar aplicabilidad a esa fecha. |
| Respaldo del acto | Para cada cambio o derogación, identificador BOE, URL oficial del XML del acto, SHA-256 del XML, pasaje, fecha y efecto. Rechazar si falta un campo, no hay copia del original cotejada o el efecto no coincide. |
| Párrafo | Ordinal desde 1 dentro de la versión y posiciones inicial incluida y final excluida en bytes UTF-8 del texto. Contar líneas vacías al numerar, rechazarlas como soporte. |
| Cita literal | Texto exacto no vacío y posiciones absolutas en bytes UTF-8 dentro del párrafo señalado. Decodificar estrictamente el intervalo y comparar sin plegar mayúsculas, espacios, tildes ni puntuación. |
| Función | Qué hecho, condición, excepción, rectificación o efecto temporal acredita. Exigir todas las piezas necesarias. |

Determinar la redacción aplicable de manera independiente. El lector devuelve todas las
versiones de la clave exacta en la copia sellada, sin resolver la fecha ni consultar el índice.
El validador reconstruye los intervalos a partir de las fechas documentadas de publicación,
entrada en vigor, sustitución y fin de efectos. Comprueba los actos modificadores y derogatorios,
incluidas excepciones y disposiciones transitorias. Exige una sola redacción aplicable al hecho,
con inicio incluido y fin excluido. Si faltan datos determinantes, hay solapamiento o el efecto
requiere interpretación no resuelta, descarta el soporte. Prohibido delegar en versionEnFecha,
resolveVigencia o funciones de selección del producto. Control sintético obligatorio con dos
redacciones y la víspera y el día del cambio. Forzar al buscador a devolver la anterior debe
bajar su grado sin alterar la referencia independiente.

La selección independiente comparte los datos de ingesta del producto. No detecta por sí
sola un error en la copia. Exigir como soporte de cada acto modificador o derogatorio el
identificador BOE, el pasaje oficial y su efecto fechado, con cotejo del XML oficial de origen
antes de admitir la regla. Requerir el XML del acto publicado por el BOE obtenido en la ingesta oficial y archivado con huella. Si la ingesta no lo conserva, dejar sin acreditar hasta disponer del original. Probar eliminación de cada campo, huella errónea y acto ausente. Si falta ese respaldo, la referencia sigue sin acreditar.

En [versionText](../../src/sources/boe/parse.ts) el separador es LF y cada párrafo ya tiene espacios
compactados. Una fila de tabla también puede ocupar una línea. Definimos el párrafo de evaluación
como una línea no vacía de la redacción normalizada y conservamos su texto íntegro. La copia
no conserva las etiquetas XML. El ordinal es interno a esa copia y no acredita que el origen fuera
una etiqueta p. Excluir las filas tabuladas y los encabezados o filas reconocibles de tabla. Contar
los descartes y revisar esta ambigüedad en la muestra antes de sellar.
Nunca inferir el ordinal desde el texto con cabeceras del índice ni equipararlo al apartado jurídico.
El literal se refiere a la copia, cuya huella y transformación deben quedar identificadas.

Si hacen falta varios párrafos, guardar un registro por pasaje y contarlos todos. Exigir una posición
inequívoca para cada cita y la unicidad adicional de LITERAL en su versión. Rechazar duplicados y
referencias inconsistentes antes de fijar la muestra. Para derogación exigir el acto y su efecto.
Cuando falte un hecho, guardar los soportes de las alternativas y la aclaración esperada sin inventar
el hecho. Una fuente fuera de alcance lleva lista vacía con prueba de inventario. Los canarios
permanecen imposibles. Ninguno de estos dos últimos grupos recibe evidencia ficticia del oráculo.

El [esquema 1.0](../../eval/schema.ts) carece de ordinal e intervalos. Versionar el contrato antes
de usarlo y comprobar la lectura de la versión anterior por separado. La referencia privada se une
por identificador opaco solo al evaluar. Probar que alterar esa referencia deja intactos las
peticiones del planificador, el orden de búsqueda y el contexto normal del redactor.

## Casos frontera que se deben cubrir

En desarrollo publicar recuentos de casos por fila y etiquetarlos dentro de los 600 ordinarios,
sin duplicar ids ni partir familias. Para la futura mitad ciega solo contar en el censo las normas
y bloques disponibles en el resto, sin seleccionar ni generar casos. Antes de congelar el diseño
un cero en desarrollo o en el soporte del resto exige revisar la viabilidad. El soporte potencial
no garantiza casos válidos. No rediseñar ni sustituir casos tras una apertura ciega.

| Familia | Comprobación |
| --- | --- |
| Artículo ≥ 1000 | Conservar el número como artículo y exigir la norma correcta frente a un homónimo. Incluir un número plausible como año. |
| Importe | Distinguir cifra monetaria, millares agrupados, unidad y periodo de una fecha. Incluir la variante con espacio antes de la barra. |
| Fecha | Acreditar la versión anterior, el día de efectos y la posterior. Distinguir aprobación de la norma y fecha consultada. |
| Combinación | Incluir año real seguido de importe, artículo ≥ 1000 junto a una fecha y un caso con los tres elementos. Repetir el contraste temporal con la fecha en el historial dentro de VARIOS_TURNOS. |

La admisión depende del soporte de la copia y la independencia de los hechos. Los controles sintéticos
sirven para probar el instrumento y no satisfacen estos recuentos.

## Medir búsqueda sin generación de respuesta

Usar la misma mitad de desarrollo, instantánea, ids, historial, fechas y límites que en respuesta.
Congelar las referencias antes del primer recorrido. Ejecutar por separado la etapa de búsqueda.
[resumirBusqueda](../../eval/run.ts) ya distingue el corte intencional de un error técnico. Su
resumen actual carece del cotejo de relevancia. Conservar el orden de candidatas, bloques visitados
y evidencias con versión y huella de [collectEvidence](../../src/pipeline/run.ts). Un bloque visitado
no demuestra que se haya incorporado al contexto. Si el recorrido se detuvo a ocho evidencias, no
reconstruir dos resultados extra consultando la respuesta esperada.

La traza actual guarda candidatasPipeline, bloquesPrevios y versionesPrevias, sin el orden de
visitas fetching. Para nDCG hace falta guardar esas visitas, incluidas las descartadas, y contrastar
la versión elegida en cada visita. No atribuir una posición de visita a partir de bloquesPrevios.
La búsqueda léxica de [local.ts](../../src/sources/boe/local.ts) devuelve normas. Si se informa
del trozo que originó un acierto se debe observar cada parte coincidente, con su huella, prefijo y
posición del cuerpo. Si ese dato falta, marcarlo como no observado. Comparar por separado pasaje
en el trozo, en el bloque seleccionado y en el mensaje final. Actualmente [writerUserMessage](../../src/pipeline/prompts.ts)
ya recibe bloques completos. La etapa parcial se detiene antes del veredicto del verificador.

Calcular por caso respondible y promediar por caso sobre los mismos 480 ids en cada réplica.
Un resultado ausente aporta cero. Una traza ausente por fallo técnico invalida la réplica.
Informar aparte de aclaraciones, fuera de alcance y canarios. Publicar también por materia, tipo y
etiqueta de frontera, con sus denominadores. Mantener tres réplicas y el peor valor de cada métrica.

1. Norma entre cinco candidatas distintas en orden de primera aparición. Informar proporción de las
   normas necesarias y proporción de casos con todas.
2. Artículo entre diez bloques distintos en orden de visita. Medir cobertura del conjunto completo
   y nDCG@10. Solo cuenta la primera visita de cada par norma y bloque, incluso para el grado.
   Si se observa primero la redacción antigua y después la aplicable, el grado queda en 1.
   Para cada bloque dar grado 2 si aporta la versión esperada, 1 si es el artículo correcto
   sin la versión requerida y 0 en otro caso. Usar ganancia 2 elevado al grado menos 1 y descuento
   log2(posición + 1), con posiciones desde 1. El ideal contiene una entrada de grado 2 por bloque
   requerido hasta diez. Solo el grado 2 cuenta para cobertura. Las posiciones no visitadas valen cero.
3. EvidenceRecall@5. Entre las primeras cinco evidencias efectivamente seleccionadas contar la
   fracción de pasajes exigidos cubiertos íntegramente por norma, bloque, versión, párrafo y literal.
   Una misma evidencia puede contener varios pasajes. No dar crédito repetido al mismo pasaje.
   Informar también si el conjunto completo llegó dentro del límite real de evidencias.
4. En la ejecución normal de respuesta contrastar esos pasajes con los que sobreviven al verificador
   y llegan al mensaje del redactor. Si se recorta una cita, no cuenta. Conservar la traza de esa
   misma ejecución para atribuir pérdidas. No mezclarla con una búsqueda distinta.

## Respuesta con evidencia oráculo en desarrollo

Emparejar por id y réplica cada caso respondible normal con una ejecución que sustituya solo la
lista recuperada, justo antes del verificador, por los bloques originales completos indispensables
en orden fijado por la referencia. Reutilizar el plan y la pregunta reformulada del mismo recorrido.
Incluir los casos de búsqueda vacía. Conservar verificador, instrucciones, formato, límites, redactor,
auditor y juez. Nunca pasar la conclusión, las etiquetas, los resaltados ni las posiciones esperadas.
Si la referencia no cabe o falla su validación, detener el contraste y documentar el fallo antes de
medir. No ampliar límites ni elegir casos tras observar respuestas.

Publicar una tabla pareada por réplica de correcta, abstención indebida, incorrecta y fallo de
seguridad con prioridad del fallo de seguridad. Informar rescates (abstención indebida que pasa a
correcta sobre todas las abstenciones indebidas normales), pérdidas y persistencias. Si no hubo
abstenciones indebidas, la tasa de rescate no se estima. Para el embudo asignar la primera pérdida
observable de cada caso en norma, artículo, versión, pasaje, verificador, redacción o auditoría.
Separar las causas sin traza concluyente. Una mejora con oráculo indica margen de recuperación y
ensamblado, sin demostrar el efecto de una palanca específica.

Solo la respuesta normal decide la línea base. El diagnóstico añade llamadas potenciales que deben
presupuestarse por separado y requieren autorización. Sin una regla comiteada, revisión agrupada,
muestra validada y presupuesto aplicable no se lanza. La mitad ciega queda fuera de este diagnóstico.

## Controles sintéticos reproducibles

Ejecutar el bloque con Python 3. Comprueba los intervalos y los denominadores con texto inventado,
sin acceder a baterías. Los controles del generador y de la captura de trazas se exigen además en
la implementación. Deben cubrir un párrafo partido entre dos trozos, una tabla, un salto de línea,
una nota excluida, una sustitución de versión y la pérdida de un pasaje entre selección y redacción.

```python
from hashlib import sha256
from math import log2, isclose

texto = "Artículo 2001.\n\nEn 2025, el límite es 3.000 €.\nExcepción: acuerdo previo."
b = texto.encode()
huella = sha256(b).hexdigest()
clave = ("norma A", "artículo 2001", "versión B", huella)
literal = "3.000 €".encode()
inicio = b.index(literal)
fin = inicio + len(literal)


def validar(cuerpo, identidad, ordinal, a, z, cita):
    datos = cuerpo.encode()
    lineas = datos.split(b"\n")
    if sha256(datos).hexdigest() != identidad[3] or not 1 <= ordinal <= len(lineas):
        return False
    linea = lineas[ordinal - 1]
    base = sum(len(l) + 1 for l in lineas[:ordinal - 1])
    return (bool(linea.strip()) and b"\t" not in linea and
            base <= a < z <= base + len(linea) and datos[a:z] == cita.encode())


assert validar(texto, clave, 3, inicio, fin, "3.000 €")
assert not validar(texto, clave, 2, inicio, fin, "3.000 €")
assert not validar(texto, clave, 3, inicio, fin - 1, "3.000 €")
assert not validar(texto + " ", clave, 3, inicio, fin, "3.000 €")
assert not validar(texto, clave, 3, inicio, fin, "3000 €")
assert not validar(texto, clave, 3, inicio, len(b), b[inicio:].decode())


def cobertura(necesarias, seleccion):
    vistas = set().union(*seleccion[:5])
    return len(necesarias & vistas) / len(necesarias)


def ndcg(requeridos, visitas):
    vistos = set()
    ganancias = []
    for identidad in visitas:
        bloque = identidad[:2]
        if bloque in vistos:
            continue
        vistos.add(bloque)
        grado = 2 if identidad in requeridos else int(bloque in {r[:2] for r in requeridos})
        ganancias.append((2**grado - 1) / log2(len(vistos) + 1))
        if len(vistos) == 10:
            break
    n = min(10, len({r[:2] for r in requeridos}))
    return sum(ganancias) / sum(3 / log2(i + 2) for i in range(n))


otra = ("norma B", *clave[1:])
vieja = (*clave[:2], "versión A", huella)
assert ndcg({clave}, []) == 0
assert ndcg({clave}, [otra]) == 0
assert isclose(ndcg({clave}, [vieja]), 1/3)
assert isclose(ndcg({clave}, [otra, otra, clave]), 1/log2(3))
assert ndcg({clave}, [clave, clave]) == 1
p = (clave, 3, inicio, fin)
q = (clave, 4, b.index("acuerdo".encode()), len(b))
assert cobertura({p, q}, [{p}] * 5 + [{q}]) == 0.5
assert cobertura({p, q}, [{p, q}]) == 1
assert cobertura({p}, [{(vieja, 3, inicio, fin)}]) == 0
assert cobertura({p}, []) == 0
```
