# Dirección de diseño de Cotejo

## Plan antes de construir

Un abogado que duda si el plazo es de cinco o siete años debe poder leer la respuesta, localizar esas palabras en la ley y discutir la fecha desde la primera pantalla. La imagen principal será esta interacción con el artículo 9 de la LAU. La respuesta procede de la grabación. La copia local aporta las redacciones y su fecha de actualización.

- Papel frío como lienzo principal. Hoja para leer, tinta para actuar y grafito para contexto. El verde señala la coincidencia literal, el lacre señala error o retirada y el ocre identifica pestañas de expediente. El modo oscuro deriva de los mismos nombres. Sin color de adorno.
- Literata con tamaño óptico, pesos moderados y espaciado natural en el titular. Cuerpo legal a 1,6 y menos de 75 caracteres por línea. Atkinson Hyperlegible en controles, fechas y navegación. Ambas locales por `next/font`.
- Retícula de doce columnas. Encabezado corto alineado a la izquierda y una frase. Debajo, una sola mesa ancha. La respuesta y el folio se leen enfrentados. En móvil se sigue F1 hasta la cita y se vuelve a la frase sin perder la selección.
- El gesto distintivo es elegir una redacción en la regla de vigencia. Se ven las nueve posiciones, cuál se aplicó y qué texto cambió. Solo se anima la llegada del folio y la respuesta a acciones. Se respeta el movimiento reducido.
- En la mesa de trabajo el carril de expedientes se puede plegar. Conversación y folios comparten espacio regulable. Con poca anchura, los paneles laterales se abren a petición. El compositor y la búsqueda son acciones principales.

```text
Cotejo              Normas     Método              Tema     Abrir la mesa
Titular y propósito de la consulta                         Ir al ejemplo
┌─────────────────────────────────────┬─────────────────────────────────┐
│ Pregunta sobre el contrato          │ F1  Artículo 9                  │
│ Respuesta grabada                  │ Regla de vigencia               │
│ Frase elegida                   F1 │ Literal en su párrafo           │
└─────────────────────────────────────┴─────────────────────────────────┘
Avisos y procedencia                                     Límites del método
```

## Revisión del plan

El reparto inicial a medias entre titular y dibujo relegaba la prueba debajo del primer desplazamiento. Lo descarto. El encargo y `frontend-design` piden que el propio asunto identifique al producto. Se eliminan tribunal, tramas, tarjetas flotantes, texto comprimido, rótulos superfluos y fondos oscuros por defecto. La marca y la regla se dibujan para Cotejo. El espacio se dedica a la norma, incluida su procedencia. La abstención tiene la misma jerarquía de acceso que el ejemplo positivo.

Consulté las portadas públicas de [Harvey](https://www.harvey.ai/), [Legora](https://legora.com/) y [Linear](https://linear.app/). Revisé su estructura y capturas en Chrome. En Harvey se aprecia la escala de la interfaz respecto a la presentación. En Legora se pudo valorar la navegación y el uso de espacio, con el medio principal bloqueado por su servidor. En Linear se pudo recorrer el contenido del producto integrado en la página, pero su servidor de estáticos excluye robots y la captura carece de sus estilos. No se reutiliza material de esas páginas.

Guías y repositorios consultados para la ejecución

- [shadcn/ui](https://github.com/shadcn-ui/ui) y [sidebar](https://ui.shadcn.com/docs/components/radix/sidebar), para separar navegación, activación y contenido.
- [React Resizable Panels](https://github.com/bvaughn/react-resizable-panels), [patrón de separador del W3C](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) y [consultas de contenedor de MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries), para ajustar columnas y recomponer el contenido según el espacio disponible.
- [cmdk](https://github.com/dip/cmdk), [React Spectrum](https://github.com/adobe/react-spectrum) y [Floating UI](https://github.com/floating-ui/floating-ui), para navegación por teclado, foco y ayudas al lado del control.

Orden de revisión acordado en el encargo de rediseño. Primero la base, después la portada interactiva, la mesa y las demás rutas. Capturas propias a 1440, 1024 y 390 píxeles antes de cerrar las revisiones.

## Parte 1. Tema y componentes base

Revisé las capturas `base-1440`, `base-1024` y `base-390`. Con el tamaño óptico de Literata y el espaciado natural, las palabras dejan aire incluso en la segunda línea. La marca es una C formada por dos pliegues. El selector mantiene un área operable en la cabecera compacta. El punto débil se ve especialmente en 390 px, donde el dibujo todavía consume la pantalla y aleja el cotejo. El siguiente cambio lo elimina y coloca la interacción al comienzo.

- `app/publica.css:56` — la versión anterior comprimía el titular hasta −0,06 em. Corregido en los tres tamaños.
- `lib/tema.ts:5` — la elección implícita de sistema podía abrir el sitio en oscuro. Corregido para primeras visitas. Las preferencias explícitas se respetan en servidor.
- `componentes/ui/button.tsx:6` — reemplazadas las utilidades predeterminadas por variantes con los mismos tokens en páginas y diálogos. Las ayudas y el separador ajustable quedan listos para emplearlos en el folio y la mesa.

## Parte 2. Portada y cotejo de la LAU

La primera composición de esta parte, solo tipográfica, dejaba la cita incompleta a la altura de un portátil. El propietario pidió fotografía real. Integré la [biblioteca de Salamanca, de Carlos Reusser Monsalvez](https://commons.wikimedia.org/wiki/File:Biblioteca_de_la_Universidad_de_Salamanca_(30041998444).jpg) y las [columnas del Congreso, de Dilema](https://commons.wikimedia.org/wiki/File:Columnas_y_fachada_del_Congreso_de_los_Diputados_de_Espa%C3%B1a.JPG). El recorte de la primera conserva la mesa y evita el reflejo del cristal. La segunda introduce la búsqueda. Las dos se sirven localmente, sin animación.

Revisé la portada, sus cambios de fecha y los créditos en Chrome a 1440, 1024 y 390 px. En la primera iteración con foto el tamaño del titular desplazaba la regla. La escala ahora responde también a la altura. A 390 × 844 se ven la frase, el literal, el selector y los nueve controles. Con textos más largos hay que desplazarse. Dejo visible el contexto necesario para interpretar el fragmento y una acción para leer el párrafo entero. El título «¿Cinco años o siete?» es editorial. La grabación contiene la respuesta y sus fuentes, sin la pregunta original.

- `componentes/Ejemplo.tsx:27` — el fragmento de siete años perdía la condición de prórroga. Se ve el contexto literal con el pasaje marcado y se puede ampliar. La copia para un escrito conserva solo el fragmento acreditado y su referencia.
- `componentes/Ejemplo.tsx:139` — los temas cambiaban de lugar al pulsarlos. Permanecen en orden de lectura, con selección visible. Se recupera en móvil el foco del F1 usado en la respuesta completa.
- `componentes/normas/Regla.tsx:35` — las fechas intermedias eran difíciles de descubrir en pantalla táctil. El selector permite elegirlas directamente y los puntos admiten flechas, Inicio y Fin.
- `componentes/normas/Regla.tsx:219` — al cambiar a 1995 el artículo desplegable aún enseñaba 2026. El texto y los datos de publicación de la aplicada se ocultan durante la comparación. Los dos textos tienen sus fechas identificadas.
- `componentes/Fotografia.tsx:12` — el estilo por defecto de la imagen provocaba dos errores de CSP. Se mantienen los tamaños adaptativos y se omite ese estilo sin relajar la política.

## Parte 3. Mesa de trabajo

El diseño anterior separaba la pregunta de las sugerencias con una zona vacía y ocultaba los folios en tablet. En la nueva composición, el título, el editor y las sugerencias se leen en ese orden. Un tirador entre la consulta y el artículo permite ampliar el texto jurídico. Al plegar el carril se libera espacio sin borrar el borrador. El folio vacío sirve para buscar una norma por título y enlaza el ejemplo público. La guía usa una fotografía de la [Antigua Librería de Salamanca, de Carlos Reusser Monsalvez](https://commons.wikimedia.org/wiki/File:Antigua_Librer%C3%ADa_de_la_Universidad_de_Salamanca_(s._XIII)_(30183859623).jpg), CC0.

- `componentes/Division.tsx:9` — la retícula inicial se sirve por CSS. Los componentes de shadcn ajustan las medidas tras hidratar y evitan estilos en línea en el HTML inicial. El tirador responde al ratón y a las flechas.
- `componentes/Ordenes.tsx:10` — la paleta admite flechas y búsqueda sin tildes. Con el filtro vacío, Intro no borra el borrador.
- `componentes/chat/Frases.tsx:44` — una cita final duplicaba casi todo el texto de la afirmación. Cuando se encuentra exactamente en un único folio se puede desplegar desde el centro. F1 identifica la selección y abre el texto con el literal resaltado.
- `app/chat.css:270` — la última fecha se recortaba en el ancho de 1024 px. Los márgenes responden al ancho del propio folio. El control de la fecha debe entrar entero en la prueba de navegador.

Comprobé en Chrome la vista inicial en 1440, 1024, 390, 320 y 960 px. También inspeccioné las capturas `cotejo-mesa` con cuenta a 1440, 1024 y 390, el modo oscuro y la selección del tercer F1. En móvil el editor permanece al alcance mientras la respuesta se desplaza y el folio se lee en su propio diálogo. La mesa de 1024 permite cotejar en paralelo sin perder las nueve fechas. Los textos largos siguen necesitando desplazamiento vertical. Al pasar el ratón, un estilo compartido reducía el contraste de F1 a 1,37. Se reservó el fondo de cotejo y se indica el puntero con un contorno. Eliminé el fundido de entrada porque la medición durante la llegada detectó 4,3 en textos pequeños. La hoja solo se desplaza, con movimiento reducido desactivado por completo.

## Parte 4. Método, búsqueda, lectura y gestión

En las capturas a 1440, 1024 y 390 px revisé el método, el buscador, la norma, el aviso de privacidad y el expediente. La explicación del método dejaba demasiado espacio al adorno. Ahora abre con la diferencia entre localizar una cita y valorar si se aplica al caso. La [Biblioteca Nacional de España, de Emilio J. Rodríguez Posada](https://commons.wikimedia.org/wiki/File:Biblioteca_Nacional_de_Espa%C3%B1a_(25764730141).jpg), CC BY-SA 2.0, se conserva en color. En el móvil el enlace a la prueba queda antes de la foto. El buscador da prioridad al formulario y a tres lecturas directas. Una vez elegida la norma se retira la foto para dedicar el ancho al articulado.

- `componentes/Navegacion.tsx:34` — a 390 px la barra se quedaba sin enlaces de navegación. El menú compacto ofrece las mismas rutas y marca la actual.
- `componentes/normas/Indice.tsx:25` — filtrar por 9 devolvía también el 9 bis. Se distingue la coincidencia exacta al pulsar Intro. Se mantienen los otros resultados para recorrerlos.
- `app/normas.css:141` — el cambio simultáneo de fondo y letra al elegir un apartado daba 4,02 de contraste durante la transición. La inversión de colores ahora es inmediata.
- `componentes/normas/Enlace.tsx:9` — el enlace apunta al bloque y avisa de qué redacción se abrirá. La URL queda disponible para copiar a mano si el navegador lo impide.
- `componentes/expedientes/Asunto.tsx:125` — la ilustración del legajo consumía espacio sin ayudar a trabajar. El índice muestra recuentos, mueve el foco al contenido y abre la actividad. En móvil se accede desde los folios.

En Chrome medí el desbordamiento de la cabecera y el documento en 320, 360, 366, 390, 800, 821, 870, 960, 1024 y 1440 px, en la portada, método, búsqueda, artículo 9, privacidad y créditos. La página cabe a esas anchuras. En el artículo se conserva el desplazamiento horizontal del índice en móvil. El título del expediente y los correos largos se parten en varias líneas para conservar el texto completo. La legibilidad del correo en el carril estrecho tiene ese coste.

En el artículo 38 del Estatuto de los Trabajadores, la captura inicial mostraba una lista de una sola opción, un punto y el mismo año a los dos lados. Ahora se lee la única fecha disponible y se recupera espacio para el artículo. Se comprobó a los tres tamaños que la entrada de índice elegida está en pantalla.

## Expediente. Originales locales

Plan de lectura para el expediente. El índice lateral se mantiene como mapa. En el centro, los originales aparecen antes de las tareas. El visor conserva un acceso al asunto y sitúa los artículos reconocidos en el área de folios. La revisión de datos personales tendrá prioridad sobre los resultados del motor y distinguirá claramente texto original, menciones y decisiones del profesional.

En las capturas `subida` y `documentos` a 1440, 1024 y 390 px, el título del asunto y la condición de acceso son visibles antes de elegir un archivo. En el diálogo, un control separado informa de la selección y del peso sin mostrar el nombre. En móvil la descarga ocupa una segunda línea. El espacio facilita pulsarla sin tocar el título. Se conservan las acciones de tareas, notas y consulta en la misma columna de lectura.

- `componentes/documentos/Subir.tsx:16` — ocultar el nombre hacía difícil saber si se había seleccionado algo. El control cambia de icono y texto y se anuncia el peso. Al cambiar de archivo se requiere confirmar de nuevo el permiso.
- `componentes/documentos/Lista.tsx:8` — el formato y el tamaño identifican la clase de original sin depender de un icono. Sin título, la ficha enseña parte de un identificador opaco.

## Expediente. Visor de PDF

Revisé el documento y la selección en 1440, 1024 y 390 px. El PDF conserva la disposición de la hoja. En móvil la letra de un A4 ajustado al ancho queda pequeña. «Leer como texto» permite pasar a Literata sin desplazamiento lateral cuando hay texto nativo. El selector de página y la búsqueda se mantienen fuera del desplazamiento de la hoja. El panel lateral conserva el contexto. Al pie queda la referencia que se consultará para evitar repetir el párrafo tres veces.

- `componentes/documentos/Visor.tsx:31` — el nombre accesible de «Ajustar al ancho» omitía el porcentaje visible. Se incluye el valor y se verifica con axe.
- `componentes/documentos/PaginaPdf.tsx:55` — la capa de texto y el lienzo usan el mismo tamaño al variar el ancho del panel. Se comprobó el arrastre con ratón, además del rango nativo y la selección por botón.
- `componentes/documentos/Visor.tsx:142` — al cambiar de página se descarta la selección anterior. Se ofrece quitarla expresamente si se quiere seguir leyendo.
- `app/icon.svg:1` — la primera visita solicitaba un icono ausente. Se usa el signo de la marca en la pestaña.

## Expediente. Personas asignadas

En `componentes/expedientes/Acciones.tsx:62`, el diálogo presenta una lista de casillas asociadas a los correos del equipo, inicialmente vacías en un asunto privado. Revisé las capturas `asignar` a 1440, 1024 y 390 px con dos miembros y una sola asignación. El nombre del asunto y la explicación van antes de la lista. El área pulsable ocupa la fila completa. La primera iteración conservaba las marcas canceladas al cerrar. En `componentes/expedientes/Acciones.tsx:81` se recupera la lista guardada al reabrir. «Hacer privado» se mantiene separado de la modificación de lectores.

## Expediente. Revisión por página

Revisé el progreso, las páginas, las identidades y las combinaciones a 1440, 1024 y 390 px en los componentes de la aplicación montados por Playwright. La hoja blanca mantiene la tipografía de lectura. El subrayado y los nombres de tipo distinguen menciones sin prestar a la revisión el verde de las citas. Reservé la marca de carpetilla para la sección activa. En tableta la navegación pasa arriba para dejar espacio al papel y los controles. En móvil la hoja se lee antes de decidir y se puede escribir el intervalo si falla la selección táctil.

- `componentes/motor/Menciones.tsx:209` — se puede añadir, corregir y quitar en la misma página. El selector compacto podía cortar el número detrás de un título largo. Ahora se lee la página al principio.
- `componentes/motor/Identidades.tsx:9` — se mostraban identidades confirmadas sin distinguir las candidatas de esa mención. Se limita la lista y se conserva la opción explícita de mantener separada la mención.
- `componentes/motor/Revision.tsx:24` — un botón desactivado sin explicación ocultaría el siguiente paso. La lista muestra lo que falta y el alcance de una anulación. La confirmación incluye el riesgo residual.
- `componentes/motor/Panel.tsx:97` — el estado se anuncia en texto. Si el total se desconoce, la vista de progreso omite la barra. El detalle de cuarentena queda junto a su documento.
- `app/motor.css` — en las combinaciones, la referencia podía dejar solo un número de página en la línea siguiente. Separé la procedencia debajo del fragmento y mantuve unidos la palabra «Página» y el número.

## Expediente. Fuentes, fechas y dictamen

Revisé hechos, contradicciones, cuestiones y dictamen a 1440, 1024 y 390 px con la misma composición que usa la ruta privada. Las dos rentas de la prueba se pueden confrontar en la misma línea en escritorio y tableta. En 390 px la disposición en una sola columna permite leer los dos pasajes sin arrastrar lateralmente. El encabezado reserva el centro al asunto y sitúa la actualización junto al estado.

- `componentes/motor/Hechos.tsx:43` — repetir identificadores largos en la cronología hacía que el código del pasaje pesara más que los hechos. El título y la página permanecen junto a la cita. «Leer pasaje» abre el contexto y su identificador. Se resalta únicamente una coincidencia literal que se distingue de otras posibles.
- `componentes/motor/Cuestiones.tsx:44` — la propuesta y su fundamento se leen al mismo nivel. La abstención tiene una explicación y carece de controles de confirmación.
- `componentes/motor/Dictamen.tsx:151` — el aviso y la marca de IA permanecen a la vista con el desplazamiento. Los enlaces de la conclusión llevan a las premisas numeradas. La conclusión retirada y su motivo permanecen visibles. Una versión anterior conserva sus citas sin incorporar texto de la página actual.
- `lib/boe/articulo.ts:50` — el vínculo inicial abría la última redacción de la norma aunque la referencia fuera histórica. La prueba sobre la copia detectó la diferencia. Ahora el enlace y su copia conservan la redacción citada. Una referencia contradictoria avisa y exige una elección explícita para continuar.

## Redacción. Hoja y biblioteca

Revisé el editor con y sin cita y el panel de selección en 1440, 1024 y 390 px. El carril conserva el expediente activo, la hoja muestra los apartados de la plantilla y la biblioteca lateral permite buscar por palabras de la cita, de la consulta o de la referencia. En tableta se conservan las tres zonas con el tirador. En móvil el selector de citas se abre en un diálogo y devuelve el foco al párrafo de continuación.

- `componentes/redaccion/Hoja.tsx:125` — la primera captura de móvil cortaba el título dentro de una caja de una sola línea. El título ahora ocupa las líneas necesarias. Se comprueba su altura y anchura visibles después de recargar.
- `componentes/redaccion/Hoja.tsx:79` — la selección podía quedar atrasada si se abría el panel nada más colocar el cursor. Se recoge al dejar el campo y al abrir las citas. Se comprobó la inserción entre dos frases, la retirada y la recuperación del foco.
- `componentes/redaccion/Biblioteca.tsx:28` — la misma fuente puede respaldar varias citas. Se conserva el folio del chat y la numeración de nota indica el orden de inserción en el escrito.
- `componentes/redaccion/edicion.ts:57` — el estado de guardado y la privacidad se muestran junto al botón. Si dos pestañas discrepan, la segunda mantiene su texto y avisa del conflicto.

## Redacción. Descarga e impresión

Revisé el diálogo desde la consulta del alquiler, con cambios sin guardar, en 1440, 1024 y 390 px. El título del escrito puede ocupar varias líneas. En la pantalla pequeña se ven las dos acciones y sus formatos sin desplazar el diálogo. Dentro del editor, la descarga vuelve al texto sin marcar el borrador como guardado.

- `componentes/redaccion/Exportar.tsx:109` — la primera prueba con axe detectó que las etiquetas accesibles omitían la descripción visible de los dos formatos. Ahora se lee la etiqueta completa y se anuncia el inicio de la descarga. El cierre interrumpe una petición pendiente.
- `lib/redaccion/atribucion.ts:7` — la fecha de actualización de la copia figuraba en el archivo pero faltaba en la nota del editor. Ambos usan ya el mismo criterio de atribución. La fecha de referencia y la de la redacción aplicada se conservan por separado.
- `lib/redaccion/paginar.ts:61` — la cita se separa del texto propio por la sangría y una regla. Se calcula el espacio de las notas antes de fijar la página. La comprobación de cuarenta inserciones compara cantidad, posición y número en las páginas extraídas del PDF.
- `lib/redaccion/word.ts:24` — abrí el DOCX descargado en LibreOffice y revisé su impresión junto al PDF nativo. Ambos presentaron el título, los tres apartados, el literal, la llamada elevada, la fuente completa bajo la línea de separación y la numeración en el margen inferior de una hoja A4. Las métricas de los tipos sustituidos por el procesador de textos difieren de las del PDF.

## Portada. Captura completa tras tocar F1

- `app/base.css:141` — al bajar a la cita a 390 px, el enlace «Saltar al contenido» permanecía fuera de la ventana visible pero reaparecía encima de la frase en una captura de la página completa. Se recorta el enlace sin foco. El primer Tab lo muestra e Intro lleva al contenido. Revisé de nuevo la portada servida a 1440, 1024 y 390 px.
- `recorridos/diseno.spec.ts:144` — la comparación inicial de dos capturas completas incluía también fotografías de carga diferida. El control visual se centra en el rectángulo de la respuesta en la página completa. Probé en el navegador que el estilo anterior modificaba esa zona y el actual la deja legible. Verifiqué también que un cambio en la foto inferior solo altera la comparación global.

Al repetir la prueba con Chrome apareció una diferencia de tres niveles de color en un píxel aislado de la esquina de F1. En la misma comparación con el enlace superpuesto se midieron 18.028 componentes de color distintos y una diferencia máxima de 227. La prueba inspecciona el valor máximo de cualquier canal y exige que sea inferior a ocho. Se repitió diez veces sin fallos.

- `app/publica.css:145` — la cabecera cabía en la ventana a 821 px, pero la última letra de Cotejo y de varios enlaces pasaba a otra línea. Se anticipa el menú compacto a las tabletas estrechas y se conserva la navegación por teclado.
- `app/portada.css:686` — el cuarto tema del alquiler se quedaba solo en otra fila. El grupo usa dos columnas al disponer de menos de 22 rem en la zona de respuesta. Así se conservan las cuatro acciones y su orden tanto al estrechar la pantalla como al repartir la hoja con el panel de folios.

Comprobé los temas a 26 anchuras entre 320 y 1440 px, la portada y la cabecera con las dos disposiciones y las capturas habituales a 1440, 1024 y 390 px. En la portada oscura abrí las cuatro citas a 320, 821, 1024 y 1440 px. No hubo desbordamientos ni infracciones detectadas por axe en esas vistas.

## Fecha y título del recordatorio

Revisé el panel de conexiones y los diálogos de selección, retirada y agenda en Chrome. El panel mantiene la explicación de los permisos en los folios. En móvil se llega desde la barra superior. En la hoja del asunto, «Añadir tarea» y «Añadir plazo» están al mismo nivel y la fecha se coloca debajo de la descripción cuando falta ancho. En las capturas de 1440, 1024 y 390 píxeles el botón de calendario queda separado de la casilla de resolución. El cuadro muestra primero el día, seguido del título que se verá en el calendario. Ese título empieza vacío de datos del asunto. Los conflictos entre pestañas conservan el texto que estaba editando el usuario.

## Destino de calendario

El recordatorio parte de la descarga local. Con las opciones de pruebas visibles, cada destino externo conserva el título y el día a la vista e indica por qué necesita una aprobación. El botón permanece inactivo sin motor. En las primeras capturas el tercer destino quedaba solo en otra línea en móvil. Tras la revisión, las tres opciones ocupan filas de ancho completo en móvil y se disponen en horizontal en tableta y escritorio. Verificado en Chrome a 390, 1024 y 1440 píxeles.

## Lectura de correo

El índice del asunto muestra el título elegido o una referencia corta, el origen, el peso, la fecha de incorporación y el número de adjuntos. Al abrir el mensaje, una doble regla separa el título editorial de los datos declarados por el remitente. El texto y los adjuntos tienen secciones propias. El importador indica qué se compartirá y oculta el nombre del archivo elegido. Revisé ambos diálogos a 390, 1024 y 1440 píxeles en Chrome con un mensaje local, un PDF y una segunda importación del mismo original.

## Origen del correo

Al activar las opciones de prueba, el primer control ofrece el archivo .eml y los buzones configurados. La guía cambia con el proveedor y avisa del alcance real de la lectura. Cambiar el identificador o el buzón exige confirmar de nuevo el permiso. En la primera revisión a 390 píxeles el botón principal quedaba por debajo del área visible. Reduje el texto y agrupé las tres etiquetas en una fila a partir de 368 píxeles. En Chrome a 390 × 900 se ven el alcance, el consentimiento y «Incorporar al expediente». Revisé también ambos proveedores a 1024 y 1440 píxeles.

## Copia editable del escrito

El destino inicial sigue siendo «Descargar». Al seleccionar un editor externo aparecen el nombre final del archivo, la vista de lectura con los apartados y sus notas y el estado de la autorización. Las opciones de nube explican por qué se exige guardar el borrador. Cerrar el diálogo vuelve a seleccionar la descarga local. Revisé Google Docs y Word en OneDrive en Chrome a 1440, 1024 y 390 píxeles. La vista del escrito admite desplazamiento y foco propio para revisar documentos largos.

### Clientes y selección de contactos

En el índice del expediente se ve el número de fichas. Para leerlas se abre la lista, donde cada procedencia lleva su fecha y hay una confirmación antes de retirar una ficha. En el alta se mantienen a la vista el carácter privado o compartido del asunto y la advertencia sobre quién verá los datos. El cambio de origen vacía el formulario. Editar un campo retira el consentimiento.

Capturas de Playwright a 1440, 1024 y 390 píxeles en los recorridos de clientes. Se revisan el alta manual, la lista, las opciones de libreta y el aviso de falta de autorización. La selección de un contacto real sigue pendiente de revisión con datos propios autorizados.

### Lista de tareas

Las tareas muestran «Lista de tareas» cuando hay destinos configurados. El cuadro abre un resumen del estado y del día guardados, con la distinción entre día previsto y vencimiento. El título se propone sin copiar la descripción. La confirmación previa a la salida vuelve a mostrarlo completo, con ajuste de línea para textos largos. Se revisaron las capturas de Google Tasks y Microsoft To Do a 1440, 1024 y 390 píxeles. En móvil, cada destino ocupa una fila.

### Fecha, hora y personas con acceso

La fila de agenda reúne las tres altas. En pantallas estrechas los botones llevan el nombre de la acción sin el signo redundante. La cita muestra el inicio, el fin y la zona de Madrid en una misma línea. La descarga vuelve a indicar la hora y propone un título sin la descripción privada. Se comprobaron «Añadir cita», la anotación y «Preparar recordatorio» a 1440, 1024 y 390 píxeles. La confirmación del nuevo alcance aplica al borrador conservado aunque se cierre el diálogo.

### Reunión en línea

En una cita pendiente, «Reunión en línea» separa la videollamada de la descarga de calendario. El diálogo presenta el proveedor elegido, la fecha y el horario de Madrid y un título editable. El texto explica quién podrá abrir el enlace. El aviso junto a la acción principal identifica qué falta para revisar y enviar. Se revisaron las capturas de Meet y Teams a 1440, 1024 y 390 píxeles. En móvil se apilan los dos destinos y se conserva la hora junto al día.

### Conexiones y retirada de permisos

El mismo icono de nube y catorce filas seguidas dificultaban encontrar un servicio. Ahora hay un icono por uso y se puede filtrar el listado por proveedor cuando hay más de dos opciones. La cuenta muestra los permisos guardados y las retiradas por revisar por separado. El estado de la fila ocupa una línea propia en columnas pequeñas. El aviso de desconexión permanece sobre los filtros y recibe el foco aunque desaparezca el servicio.

Al revisar el panel, el clic en los controles de filtro llegaba a su etiqueta. Se amplió el control nativo a toda la pestaña y se comprobó también con las flechas. En la variante sin permisos, axe identificó una región con desplazamiento sin acceso por teclado en móvil. Se le dio el nombre de la vista y un foco interior para no recortar el indicador.

### Entrada de Google y Microsoft

El formulario distingue las credenciales locales y la identificación con un proveedor. En la IP, el enlace de Microsoft muestra la apertura de una pestaña local y explica qué botón elegir. En localhost están los dos botones de acceso. El diálogo se abre directamente en la segunda pestaña y queda pendiente la elección del usuario. La marca de apertura se quita de la dirección para que no reaparezca al recargar.

En las primeras capturas el formulario desaparecía a 390 píxeles. Al pasar por el umbral de 760 píxeles se desmontaba el carril que alojaba el diálogo. Ahora en el carril solo están sus botones. Se comprobó el formulario a 1440, 1024 y 390 píxeles en ambos orígenes y en la nueva pestaña a 390 por 740. Se verificaron también los dos sentidos del cambio de tamaño, el foco, el descarte al cerrar y la creación de cuenta en la navegación móvil.

## Cotejar el original de un documento o un correo

El abogado quiere saber si tiene la misma copia que figura en el asunto. El acceso se sitúa junto a la descarga en la línea del documento y junto al título en la del correo. La ficha ocupa el diálogo de la mesa, con Atkinson para instrucciones y cifras y Literata para el encabezado. La acción principal es elegir una copia. En móvil se apilan los controles, sin acortar la referencia. La comparación ocurre en el navegador.

```text
Cotejar original                                    Cerrar
Título elegido o referencia del archivo
Vía de incorporación                    Fecha en Madrid
Huella SHA-256 del original                       Abrir
[ Elegir una copia ]                    Resultado en texto
```

La procedencia debe distinguir una subida, una importación y la posición de un adjunto. Si faltan datos históricos la ficha lo dice. Usamos papel, tinta y grafito para la información y lacre para la diferencia entre archivos. El verde de las citas jurídicas permanece reservado. Se descartó el sello de «autenticidad» porque el cotejo compara bytes, sin probar autoría ni fecha cierta. La ficha no debe mostrar nombres originales, identificadores externos ni cabeceras del correo.

### Revisión del cotejo

Revisé en Chrome `documentos`, `cotejo-correo` y `cotejo-diferencia` a 1.440, 1.024 y 390 px. A 1.024 px los dos controles caben junto al título de la prueba. Para dar espacio al nombre en la columna central estrecha, el grupo de acciones pasa a otra línea a 390 px. En móvil la huella completa se lee en dos renglones y puede seleccionarse de una vez. Los estados de igualdad y diferencia tienen iconos y texto. El detalle se cierra al salir y el foco vuelve al control de la fila.

Apliqué las referencias locales de Modern Web Guidance sobre diálogos y formularios, la lista de comprobación del MCP de shadcn y las guías de interfaz de Vercel. El diálogo común usa el botón de cierre del proyecto. La comparación solo empieza al elegir la copia. La lectura del original se cancela al cerrar mientras se espera la respuesta. Los recorridos usaron Chrome y axe. La prueba del navegador no cubre la lectura con un lector de pantalla físico.

## Abrir el permiso desde un formulario

El control «Conexiones» debe conservar la tarea en curso. El texto y el icono anuncian la pestaña nueva. El enlace apunta al servicio de la elección actual. En el panel, la fila actúa como destino de teclado y se distingue mediante un margen de tinta sobre el fondo papel, con los mismos tipos y tamaños del panel. Se deja espacio para leer la acción siguiente tanto en móvil como en la columna central de escritorio. En el expediente se conserva lo escrito y se vuelve a pedir la confirmación antes de usar esa conexión.

```text
Formulario en el expediente                 Conexiones en otra pestaña
Servicio elegido                            Nombre y estado del servicio
Datos escritos                              Alcance de lectura
Revisar el permiso en Conexiones            Acción para esa cuenta
Confirmación de la incorporación
```

El nuevo destino solo identifica el servicio. Se descarta enviar por URL el asunto, una dirección de correo, el título del archivo o el identificador de un mensaje.

### Revisión del enlace de permisos

En Chrome revisé `nube`, `pendiente-drive`, `fila-drive`, `gmail` y `buscar-people` a 1.440, 1.024 y 390 px, además del destino de Gmail abierto desde el formulario. A 390 px el icono del enlace quedaba separado del texto al cambiar de línea. Ahora el nombre, la flecha y el aviso forman un grupo. El título del archivo sigue visible al faltar el permiso, junto con la forma de continuar.

El foco de la primera versión tocaba el dibujo del sobre. Extendí el fondo hacia el margen de la lista para separar el contorno del icono sin desplazar el contenido. Probé con teclado el paso desde el servicio hasta el botón y la vuelta a la pestaña del expediente. El diálogo de correo puede requerir desplazamiento vertical en pantallas bajas. Se mantiene la información sobre el alcance del permiso antes de la confirmación.

## Identidad de la cuenta y de cada servicio

Objetivo de la revisión con frontend-design, web-design-guidelines y a11y-debugging. Distinguir las dos formas de acceso de un vistazo y poder reconocer el mismo servicio en el selector y en Conexiones. Los nombres, los estados de permisos y el foco de teclado seguirán aportando la información esencial.

- Reservar los símbolos originales de Google y Microsoft para la identificación y el de Google Drive para sus acciones. Mantener el fondo claro de los botones de acceso en ambos temas, con la misma anchura y el espacio de seguridad que indica cada guía.
- Usar las letras de cada proveedor en su botón. El resto de la interfaz conserva Atkinson y Literata. Definir los colores y la tipografía en los tokens. La paleta de Cotejo conserva su significado.
- Elegir un símbolo de Lucide por servicio. Componer cada selección con icono, nombre y control nativo. Comprobar especialmente el correo, los contactos y las opciones de agenda en 390 px.
- Evitar transferencias a terceros al mostrar los iconos y duplicados en la lectura accesible. Revisar la interfaz servida en las dos direcciones locales, con el teclado y en modo oscuro.

### Revisión del acceso con marcas

Revisé el diálogo real de acceso en Chrome a 1.440, 1.024, 390 y 320 px. Comprobé la IP y localhost en tema claro y repetí en localhost con tema oscuro. Las primeras capturas del botón de Microsoft mostraban dos líneas en la pantalla más estrecha. Al centrar cada pareja de icono y texto, en la vista de 390 px la G quedaba a 69 px del borde y el símbolo de Microsoft a 40 px. Anclé ambas imágenes a 12 px del comienzo del control. Al reducir el espacio del encabezado y del pie en móviles bajos se ven los dos accesos y «Crear cuenta» a 320 × 740 px. Se conservan el tamaño de letra de los botones de los proveedores, la posibilidad de ajustar la escala y el desplazamiento del diálogo si el contenido requiere más espacio.

La G original tiene proporción 200 × 204. Cabe en una caja de 20 × 20 mediante `object-fit: contain`. El PNG de Microsoft contiene 19 × 19 píxeles de color dentro de 21 × 21. El blanco de los botones se conserva en ambos temas. El foco se muestra fuera de ese fondo. La flecha y la explicación de la segunda pestaña acompañan al control cuando se entra por IP.

Comprobé las recomendaciones de accesibilidad y React y la lista del MCP de shadcn sobre importaciones, imágenes y pruebas. Los iconos locales de Next se sirven sin transformación. Mostrar los símbolos y la letra de acceso no requiere orígenes externos, cambios en la política de seguridad ni dependencias nuevas. Las acciones conservan sus nombres accesibles sin que el lector de pantalla repita la marca.

### Revisión de Conexiones y los selectores

Revisé el panel de permisos y los selectores de archivo, correo, contactos, agenda, tareas, escritos y reuniones a 1.440, 1.024 y 390 px. En la primera versión, el icono desplazaba Outlook a otra fila y partía «OneDrive personal» en dos líneas en el escritorio. Amplié a 34 rem el ancho máximo de los diálogos de archivo y calendario. En la revisión final, las opciones de calendario ocupan una sola fila en escritorio y cada opción conserva su nombre completo. A 520 y 390 px se apilan para que se pueda tocar toda la etiqueta.

El control nativo distingue la elección y el icono ayuda a reconocer el servicio. Una misma silueta acompaña al nombre en Conexiones y en los formularios del expediente. Revisé también el acceso y la importación de Drive en modo oscuro a 320 y 390 px. El nombre del servicio, el permiso y la acción siguen visibles. El componente que muestra la marca conserva las dimensiones de la imagen sin el estilo en línea que Chrome bloqueaba al abrir el expediente.
