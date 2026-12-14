# Cotejo · Plan de producto y empresa para España

**Propuesta de decisión · 13 de diciembre de 2026 · Versión 3.** Cotejo es el nombre provisional del proyecto n8nJuridico.

**Qué cambia en la versión 3.** Nueva sección 2 con la competencia en España y una matriz de lo que igualamos, superamos o nos falta. Catálogo del workspace por fases frente a esa matriz (§5), web y precios comparados (§8 y §9), centro de confianza y certificaciones (§20), novedades legales comprobadas el 13/12/2026 (§18 y §19), residencia de los modelos (§23) y una lista de lanzamiento por áreas (§29). **Revisión 3.1 (13/12/2026):** el propietario elige una beta completa (§2 y §5), sin fechas: el orden lo fijan las dependencias (§28). Las cifras del chat son las corregidas tras la auditoría A09.

**Empezaría por la última revisión de un escrito.** Un abogado selecciona la fecha que quiere contrastar, encuentra la frase exacta en el BOE, comprueba los cambios y lleva la cita a Word. Si se reforma el artículo, el despacho sabe qué escritos conviene volver a mirar y quién se encargará.

**Primer cliente.** Civilistas de uno a diez profesionales que trabajan con alquileres de vivienda. Pueden conservar su base jurídica y, con la beta completa, dejar su gestor si quieren (§5). Empezaría con una demostración abierta y diez despachos piloto. Probaría 39 € al mes por profesional individual y 79 € por equipo de dos, más IVA cuando proceda.

**Decisión de inversión.** Primero, demostrar ahorro de tiempo y detectar las citas omitidas. En paralelo, cerrar la medición del buscador y las garantías para información confidencial. La lectura integral del expediente y los dictámenes requieren validaciones propias.

> Mediría cuántos despachos vuelven cada semana para terminar una revisión que aprovechan en un escrito. La primera señal de utilidad es una cita que llega a Word y que otra persona puede comprobar.

**Frente a la competencia.** Las editoriales ganan en amplitud de fuentes y Harvey y Legora en plataforma. Cotejo puede ganar en la redacción exacta a una fecha pasada, la medición pública y la revisión reproducible por otra persona, con una beta completa que además iguala lo que el despacho ya conoce: Word, documentos del asunto, plazos, LexNET, facturación, residencia en la UE y seguridad publicada (§2 y §5).

**Dónde alojarlo.** Primero todo en local, en el Mac del propietario. Con su visto bueno, Hetzner en Alemania con Bedrock UE, la opción más económica (§23). Lo implementa Codex con `gpt-6.3-astra` en carriles paralelos ([ejecución en paralelo](../superpowers/plans/2026-12-13-ejecucion-en-paralelo.md)). Mantendría los documentos fuera de la web pública. Estas propuestas requieren validar costes, seguridad y contratos antes de admitir expedientes.

## 1. Por qué pagaría un despacho

**Hipótesis.** En una revisión urgente, el coste está en reconstruir qué dijo una norma, en qué momento y por qué se eligió ese párrafo. Quien firma necesita poder reconstruirlo sin repetir la investigación de quien preparó el escrito.

| Alternativa que ya tiene el abogado | Qué ofrece o permite | Qué tendría que demostrar Cotejo |
|---|---|---|
| BOE, Word y el gestor actual | Consultar versiones, copiar y documentar manualmente. El coste incremental de software puede ser cero. | Terminar antes, sin perder contexto al pasar de un documento a otro. |
| [GenIA-L de Lefebvre](https://lefebvre.es/genia-l/faqs/) | Verificación de citas en documentos, vigencia e informe navegable. | Enseñar sin alta el recorrido histórico completo y la revisión por otra persona. |
| [Prudencia](https://prudencia.ai/precios) | Pro 79 €/mes. Teams 138 €/mes para 2-5 usuarios y 59 €/mes por usuario extra (a partir de qué plaza, sin verificar). IVA sin verificar. Publicita Word, radar, expedientes y varias fuentes. | Que una alerta llegue al párrafo concreto del escrito y permita cerrar una tarea. |
| [Maite Max](https://www.maite.ai/precios/) | La página muestra 125 €/mes de entrada sin IVA, con documentos, biblioteca y expedientes. | Justificar un complemento más acotado y de adopción sencilla. |
| [Iberley IA](https://www.iberley.es/suscripcion-iberley) | Fondo documental, integración con Word y límites mensuales de capacidad según la consulta del 12/12. El 13/12 la web devolvió 403: sin verificar. | Explicar cuántos escritos se pueden revisar sin que el cliente tenga que calcular tokens. |

Fuentes de los fabricantes consultadas el 12/12/2026. Son ofertas publicadas, con alcances distintos. No se han probado sus cuentas privadas ni su precisión.

### Tres caminos

- **Chat jurídico generalista.** Competiría desde el primer día por jurisprudencia, amplitud y doctrina editorial. Hoy faltan esas fuentes.
- **Gestor integral.** Entra en la beta completa (§5). Migrar asuntos, facturación y comunicaciones oficiales aumenta el coste de adopción y la responsabilidad operativa: se mitiga con importación asistida y salida gratuita.
- **Complemento de revisión, puerta de entrada.** Decisión del propietario (13/12/2026): la beta completa une este camino y el anterior (§2). Se prueba con un solo escrito. La permanencia dependerá de que las citas guardadas, la segunda lectura y los cambios normativos ahorren trabajo repetido.

## 2. Competencia en España y dónde ganar

**Consulta del 13/12/2026, solo en webs oficiales de cada proveedor.** Las páginas que devolvieron 403 o desafío antibots no se sortearon: vLex (precios y seguridad), Clio, Iberley y Wolters Kluwer. Esos datos proceden de resultados de búsqueda y van marcados en los dossieres. Cada dato lleva su URL en [incumbentes](fuentes/2026-12-13-competencia-incumbentes.md) y [nativos y gestores](fuentes/2026-12-13-competencia-nativos.md). Lo que una web no describe no prueba que el producto no lo tenga. Las cifras de clientes y precisión son autodeclaradas.

| Grupo | Quién | Qué venden | Precio publicado |
|---|---|---|---|
| Editoriales con IA | vLex con Vincent (de Clio desde 2025), Lefebvre con GenIA-L y LexON, Aranzadi LA LEY con Allegra y Fusión (grupo Karnov), Tirant PRIME con Sofía y su gestión, Iberley IA | Base jurídica amplia (legislación, jurisprudencia y doctrina) más asistente y, cada vez más, gestión del despacho | Solo vLex: de 1.992 a 6.780 €/año según plan. Los demás piden demo o dan clave de prueba |
| Nativos españoles de IA | Prudencia, Maite, LAIER | Asistente con citas, expedientes, documentos propios y alertas | Prudencia Pro 79 €/mes y Teams 138 € (2-5). Maite Max desde 125 €/mes. LAIER Pro 19,99 € y Business 29,99 €/usuario |
| Internacionales con oficina en Madrid | Harvey, Legora | Plataforma completa: revisión tabular, Word, Outlook, agentes y flujos, DMS | «Varios cientos de dólares por usuario y mes» (Harvey). Legora no publica |
| Gestores de despacho | Sudespacho, Kleos, Aranzadi Fusión, Clio Manage | Expedientes, agenda, horas, facturación, portal de cliente y LexNET | Sudespacho de 35,95 a 89,95 €/mes. Clio Manage desde 79 € en Irlanda. Resto sin precio |

### Matriz frente a lo publicado

«Superamos» exige demostrarlo con medición propia y publicable. Hasta entonces es una hipótesis de producto.

| Capacidad | Mejor oferta publicada | Nosotros hoy | Veredicto | Qué hacer |
|---|---|---|---|---|
| Literal de la norma **a una fecha pasada** | Lefebvre muestra el consolidado vigente y cuatro estados (vigente, modificada, derogada, en recurso). Ninguno describe la redacción a una fecha anterior | Construido: copia del BOE con versiones e intervalos y selección por fecha | **Superamos** si se demuestra | Hacerlo visible en la demo pública y en cada cita |
| Verificación de citas y retirada de lo no fundado | Prudencia retira lo que no verifica. Tirant verifica citas. Lefebvre comprueba la vigencia de lo citado en documentos subidos | Construido: auditoría por frase, abstención motivada y verificador previo | **Igualamos** | Superar con el punto siguiente |
| Medición pública y reproducible | No descrita en lo leído. Prudencia cita un índice de un tercero, Maite y LAIER sus resultados en exámenes y Harvey su banco de pruebas | Prerregistro, evaluador y lotes etiquetados, solo internos | **Superamos** al publicar la v1.2 ciega | Publicar denominadores, abstenciones, errores y fecha (§12) |
| Segunda lectura por otro profesional | No descrita como función | Diseñada (§7) | **Superamos** si se construye | Versión, fecha y decisión reproducibles por quien firma |
| Amplitud de fuentes | Editoriales, Prudencia y Maite: jurisprudencia, doctrina, autonómicas, convenios, DGT y TEAC | Solo legislación consolidada del BOE: 12.504 normas (8.875 estatales y 3.629 autonómicas por el campo `ambito`: `select metadata->>'ambito', count(*) from source_docs where source='boe' group by 1`, 13/12/2026) | **Nos falta** | EUR-Lex primero, después doctrina y convenios (§13). Jurisprudencia solo con licencia |
| Expedientes con documentos por asunto (el chat sobre ellos no se midió por separado) | 9 de 11 productos, dos solo por búsqueda | Web: asuntos, archivos cifrados y versiones. Sin chat sobre documentos propios | **Nos falta** en parte | Motor E1 a E4 (§14) |
| Complemento de Word | Tirant, Harvey, Legora, Prudencia y CoCounsel | Descarga DOCX y PDF | **Nos falta** | En la beta (§5) |
| Correo en el asunto (Outlook, Gmail) | Harvey, Legora y Kleos | Importación de .eml | **Nos falta** | Seleccionar un mensaje, sin leer todo el buzón (§26) |
| Plazos, agenda y cómputo procesal | 6 de 11 con agenda. Cómputo procesal publicado por Prudencia; calculadoras en Aranzadi y Tirant | Agenda y plazos manuales | **Nos falta** | En la beta como ayuda revisable, nunca como decisión (§5) |
| LexNET | Lefebvre, Tirant, Aranzadi Fusión y Sudespacho | No | **Nos falta** | Recepción de notificaciones en la beta por los servicios web homologados; presentación de escritos después (§5) |
| Aviso de reforma ligado al escrito | Radar por áreas (Prudencia), monitores regulatorios (Legora y Harvey) | Diseñado: aviso por cita y versión (§7) | **Superamos** si llega al párrafo | Ensayar con cambios históricos conocidos |
| Revisión tabular de documentos | Harvey, Legora y CoCounsel. vLex y Tirant mencionan tablas; ninguno español describe la revisión por celda | No | **Nos falta** | En la beta: celda con pasaje, página y fecha (§5) |
| Facturación, horas, clientes y portal | Gestores, Lefebvre, Tirant y Sudespacho | No | **Nos falta** | En la beta (§5), con Verifactu y exportación al programa del despacho |
| Seguridad publicada | Lefebvre: ISO 27001, ISO 42001 y ENS. Tirant: ISO 27001. Aranzadi: ENS alta. Harvey y Legora: ISO 27001, ISO 42001 y SOC 2. Los nativos españoles no publican certificaciones | Nada certificado | **Nos falta** | Centro de confianza desde el primer día e ISO 27001 (§20) |
| Residencia en la UE y no entrenar con datos | Harvey, Legora, Prudencia, LAIER y Lefebvre | Para clientes: Bedrock UE. Hoy la API directa solo para demos (§23) | **Igualamos** al lanzar | Ninguna ruta de clientes fuera de la UE |
| Precio público y prueba | vLex, Prudencia, LAIER, Maite y Sudespacho | Propuesto (§9) | **Igualamos** | Coste total por tamaño de despacho visible |
| API o servidor MCP | Harvey, Legora, Sudespacho y LAIER (como conector) | No | **Nos falta** | En la beta, con contratos estables (§27) |

### Decisión del propietario: beta completa

El 13/12/2026 el propietario eligió una beta lo más completa posible, sin dejar mejoras para más adelante, frente a sacar antes un complemento reducido. Consecuencias:

- **Competencia.** Cara a cara con Prudencia, Lefebvre, Tirant y los gestores de despacho, además de con el tiempo que el abogado pierde hoy.
- **Coste.** El de §25 más la operación del motor de expedientes, la evaluación CASA si se lee Gmail, la publicación en AppSource y adelantar la ISO 27001.
- **Plazo.** Depende de lo rápido que se programe. El orden lo fijan las dependencias (§28), no un calendario.
- **Riesgo.** Tardar más en cobrar. Se compensa enseñando a los pilotos cada parte que cumple su condición mientras se desarrolla el resto (§11).

### Posición que propongo

**No competir en amplitud.** Una editorial ofrece millones de documentos y doctrina propia. Cotejo gana donde ellas prometen y no enseñan: qué decía exactamente la norma en la fecha que importa, con la frase de la fuente, una medición pública con sus fallos y una revisión que otra persona puede reproducir. Puede convivir con la base jurídica del despacho y, con la beta completa, también sustituir a su gestor.

**Paridad y superación en la misma beta.** Complemento de Word, documentos del asunto, plazos con recordatorio, residencia en la UE y una página de seguridad con controles verificables son el mínimo para que la comparación con Prudencia o Lefebvre no se pierda antes de probar el cotejo. La beta añade lo que nadie ofrece bien en España: redacción a una fecha pasada, segunda lectura reproducible, revisión tabular con fecha y medición pública (§5).

**Rival más cercano: Prudencia.** A 79 €/mes ya ofrece citas verificadas, gestor, radar normativo y Word. La diferencia defendible es la redacción a una fecha pasada, la segunda lectura reproducible, la medición pública y la certificación. La amenaza de arriba son Harvey y Legora, con oficina en Madrid y la plataforma más completa, pero a un precio y una complejidad de despacho grande.

## 3. Qué se puede demostrar hoy

Corte documental del 13/12/2026. Núcleo y aplicación están en `main` (la web desde `daf9142`) como entregas distintas; la lectura de la web es de `f6871cc`. «Construido» describe código o pruebas locales. «Medido» identifica un ensayo concreto. Una maqueta conserva la intención de uso y carece del servicio completo.

| Pieza | Evidencia y límite |
|---|---|
| Chat y BOE | **Construido.** Copia en Postgres, búsqueda local, verificador previo, versión por fecha, auditoría por frase y respuesta por eventos. T64 cargó 528.303 trozos. El BOE se consulta para sincronizar. La comprobación de que una conclusión se deduce de su cita está apagada por defecto. |
| Calidad anterior | **Medido en desarrollo.** En T44B con juez v2, las citas emitidas puntuaron 1,00 y hubo cero errores de vigencia. Cobertura mínima del 42,67 % y dos afirmaciones sin fundamento entre las tres réplicas. Esta cifra de citas sería engañosa como titular comercial. |
| Búsqueda local | **Medido en desarrollo.** El primer control dio 65, 60 y 62 de 80 (mínimo 61, no pasó). Tras el desempate por relevancia (T66), la única remedición dio 69, 72 y 71: pasa, con sesgo declarado porque la batería v1.1 es de desarrollo. |
| Sistema bajo carga | **Medido en desarrollo.** 10, 25, 50 y 100 preguntas a la vez contra la copia local, tres réplicas por escalón: las 12 válidas, citas correctas 1 y vigencia falsa 0. Hubo 4 errores técnicos en 1.260 casos lanzados y 17 afirmaciones sin fundamento según el juez (10 de ellas en un mismo caso, que falla en 10 de las 12 réplicas). El lote de 315 casos con 100 a la vez tardó 57 s. Coste ≈ 0,0018 € por caso lanzado. Ninguna de estas cifras es todavía una afirmación comercial (§12). |
| Web pública | **Construida (en `main`, lectura de `f6871cc`).** Demostración grabada de la LAU y de una abstención, método, navegación de normas por título y comparación de redacciones. Precios ocultos y textos legales en borrador. |
| Mesa privada | **Construida (en `main`, lectura de `f6871cc`).** Cuentas, asuntos privados y compartidos, tareas, plazos manuales, contactos, correo .eml, visor, archivos cifrados, tres plantillas, versiones, Word y PDF. La comparación de huellas comprueba igualdad de archivos. |
| Sin servicio completo | **Maqueta o pendiente.** Búsqueda web dentro del articulado, comprobador jurídico, gasto por mensaje, análisis del expediente y salidas a terceros. Falta conectar la vigilancia. El motor está diseñado. |

Pruebas de referencia en [T44B](../evidencia/2026-12-12-brazos.md), [búsqueda local](../evidencia/2026-12-12-busqueda-local.md) y [configuración del chat](../../src/server/deps.ts). Para la rama web, consultar `web/README.md`, `web/INTEGRACIONES.md` y `web/ESTUDIO.md` en la revisión indicada al final.

## 4. La primera demostración

**Asunto ficticio 024 · Alquiler de vivienda.** Una compañera recibe un borrador con la frase «El contrato dura siempre siete años». Tiene que decidir qué parte puede llevar al escrito. La demostración dura tres minutos y se puede repetir sin cuenta ni documentos privados.

1. **Elegir la cuestión.** La ficha separa fecha de firma, puesta a disposición, notificación y fecha del escrito. La abogada confirma qué fecha usa para contrastar la duración. El sistema conserva el motivo.
2. **Abrir la fuente.** Desde la frase se llega al [artículo 9 de la LAU](https://www.boe.es/buscar/act.php?id=BOE-A-1994-26003#a9). Se muestra el apartado completo, el fragmento resaltado y el enlace a la publicación pertinente. «Siempre siete años» carece del respaldo literal requerido.
3. **Comparar.** Se puede alternar entre dos redacciones, por ejemplo las correspondientes a 2015 y 2024. Las adiciones y supresiones llevan texto y marcas accesibles. Se mantiene la fecha original al volver.
4. **Detectar la pregunta pendiente.** El artículo distingue la naturaleza del arrendador y contiene condiciones de prórroga. Si falta ese dato, se pide. Si hay una posible regla transitoria, queda señalada para revisión. El sistema no determina automáticamente qué régimen contractual corresponde.
5. **Entregar.** El profesional selecciona el pasaje, guarda la evidencia, lo incorpora a Word con nota al pie y asigna la duda a una compañera. Esta abre la misma versión y registra su decisión.

### Ejemplo de resultado propuesto

> **Revisión incompleta.** Leímos 8 de 9 páginas. Localizamos 6 referencias. Dos contienen texto coincidente, una difiere, una solo identifica el artículo y dos pertenecen a fuentes sin cobertura. La página 7 necesita reconocimiento de texto.

Se ofrecen «Abrir primera diferencia», «Añadir referencia omitida» y «Descargar informe con pendientes». Queda visible qué procede del BOE, qué ha escrito el profesional y qué propone la herramienta. El ejemplo es ilustrativo. La muestra pública actual cubre solo parte de este recorrido.

## 5. La mesa de trabajo

**Diseño propuesto.** La acción principal sigue siendo «Revisar escrito», con agenda, clientes, horas y facturación a un clic. Al entrar por primera vez se ofrece el asunto ficticio. En visitas posteriores se retoma la última revisión con el párrafo, la fecha y el expediente a la vista. El abogado individual puede empezar sin configurar un equipo.

| Destino | Qué necesita hacer el profesional |
|---|---|
| **Hoy** | Ver tareas asignadas, plazos introducidos por personas, revisiones pendientes, cambios de normas y fallos de actualización. Filtrar por responsable y asunto. Distinguir lo urgente de lo que solo requiere lectura. |
| **Revisar** | Pegar una selección o elegir una versión del documento. A la izquierda, índice de referencias. En el centro, escrito. A la derecha, evidencia y acciones. En móvil se vuelve a la misma frase al cerrar el folio. |
| **Asuntos** | Unir ficha, partes y representación, órgano, procedimiento, materia, cuantía, fechas relevantes por cuestión, documentos, notas, tareas, cronología y actividad. Archivo reversible y número interno compatible con el gestor. |
| **Investigar** | Buscar norma, artículo o expresión, filtrar por fuente, territorio, intervalo y estado. Abrir la redacción exacta. Preguntar al chat con el alcance visible y guardar únicamente el turno elegido. |
| **Biblioteca** | Reutilizar citas, plantillas del despacho y cláusulas con autor, fecha y procedencia. Al insertar una cita guardada, contrastar de nuevo la fecha y avisar de cambios. |

### Detalles que evitan errores

- Un selector distingue «Solo legislación» y «Documentos seleccionados». La segunda opción permanece oculta sin el motor. Abrir una carpeta jamás envía su contenido.
- La paleta existente de teclado se amplía con asuntos recientes, salto a referencia, comparación y asignación. Autoguardado, deshacer y resolución explícita de cambios simultáneos.
- Ajustes agrupa equipo, permisos, avisos, plantillas, integraciones, sesiones, uso, facturas, exportación y borrado. Cada panel explica a quién afecta el cambio.
- Vistas y avisos personales, modo de lectura, zoom al 200 %, teclado completo y regreso del foco. El estado se puede comprender sin color. Empezaría por español y conservaría siempre el original de la norma.

### Catálogo de la beta completa

**Decisión del propietario (13/12/2026):** una beta lo más completa posible, sin dejar mejoras para más adelante. Todo lo que el despacho ha visto en otros productos y lo que nadie ofrece bien en España entra en la beta. Solo se queda fuera lo que no tiene vía oficial o lo que contradice el diseño. **Sin fechas:** el orden lo fijan las dependencias y el ritmo lo marca la programación (§28). Entre paréntesis, quién lo publica entre los productos estudiados ([nativos y gestores](fuentes/2026-12-13-competencia-nativos.md), [editoriales](fuentes/2026-12-13-competencia-incumbentes.md)).

Cada función entra en la beta cuando cumple su condición. Una función que no la cumple se queda oculta, nunca a medias. El plan de implementación dueño de cada fila está en el [mapa de planes](../PLANES.md).

| Área | Función de la beta | Condición para abrirla |
|---|---|---|
| Fuentes | Revisar escrito: identificación, literalidad, tiempo y alcance de cada cita (§6) | Batería del comprobador sellada y superada |
| Fuentes | Artículo a fecha, comparador de redacciones y enlace a la publicación oficial | Proveedor de índice con norma, bloque, versión e intervalo (§27) |
| Fuentes | Chat con citas verificadas, abstención motivada y alcance visible | v1.2 ciega superada (§12) |
| Fuentes | Aviso de reforma ligado a la cita y al párrafo del escrito (§7) | Cambios históricos reproducidos sin duplicados |
| Fuentes | EUR-Lex, doctrina administrativa y convenios (editoriales, Prudencia) | Cada fuente con licencia, sincronización y casos propios (§13) |
| Asuntos | Asuntos privados y compartidos, partes, cronología, notas y actividad (expedientes por asunto: 9/11, dos de ellos solo por búsqueda) | Aislamiento entre despachos probado (§20) |
| Asuntos | Documentos del asunto con lectura, búsqueda y preguntas sobre ellos (biblioteca y búsqueda sobre documentos propios: 8/11) | Motor de expedientes, fases G, 1, 2 y 3, y preguntas por la puerta de salida (§14) |
| Asuntos | Seudonimización local antes de cualquier envío a un modelo | Batería con cero identificadores críticos expuestos (§20) |
| Asuntos | Revisión tabular: documentos en filas y preguntas en columnas, con pasaje, página y fecha por celda (Harvey, Legora, CoCounsel) | Motor, fase 4, y batería de extracción |
| Asuntos | Cronología del expediente con prueba documental y contradicciones | Objetivos del motor (§14) |
| Asuntos | Borrador de dictamen con dos evidencias por conclusión (hecho y norma), siempre revisado por el abogado | Batería jurídica propia y márgenes fijados antes de medir |
| Asuntos | Biblioteca de citas, cláusulas y plantillas con fusión de campos (categoría agrupada «redacción y plantillas»: 6/11; la fusión de campos solo consta expresamente en Sudespacho; la biblioteca de citas no se midió) | Procedencia, autor y fecha en cada elemento |
| Asuntos | Segunda lectura firmada por versión, reproducible por quien firma | Diseño de §7 construido y medido |
| Agenda | Plazos con recordatorio y calendario de Google u Outlook (plazos y agenda con recordatorios: 6/11; la sincronización con calendarios externos no se midió) | Alta y cambio con vista previa y aprobación |
| Agenda | Cómputo de plazos procesales con inhábiles nacionales, autonómicos y locales (Prudencia; calculadoras en Aranzadi y Tirant) | Batería de plazos con casos límite. Siempre confirmación humana antes de guardar |
| Agenda | Importación de notificaciones de LexNET al asunto y propuesta de plazo (Lefebvre, Tirant, Aranzadi Fusión, Sudespacho) | Por fichero o correo y, con la homologación del Ministerio, por los servicios web de LexNET |
| Despacho | Clientes y contactos con comprobación de conflicto de intereses | Búsqueda por parte contraria y representante, con registro de la decisión |
| Despacho | Horas, cronómetro y minuta por asunto (gestores, Lefebvre, Tirant) | Exportación al programa de facturación del despacho |
| Despacho | Facturación de honorarios con Verifactu (Lefebvre, Tirant) | Cumplir el RD 1007/2023 como productor de software y la factura electrónica B2B (§19), antes de la beta (D34) |
| Despacho | Firma electrónica de documentos: preparar el PDF para que el abogado firme con su certificado en AutoFirma | Prueba de que el PDF preparado se firma y valida; integración con un prestador cualificado solo si un piloto lo exige y el propietario aprueba el gasto. Cotejo no firma por sí mismo |
| Despacho | Portal de cliente para pedir y entregar documentos (3/11) | EIPD propia y acceso por asunto |
| Despacho | Roles, permisos por asunto, MFA y SSO con SAML u OIDC (colaboración, roles y permisos: 5/11; SSO no publicado en dos de ellos) | Pruebas de revocación |
| Integraciones | Complemento de Word para insertar y comprobar citas sin salir del documento (Tirant, Harvey, Legora, Prudencia) | Probado en local; publicación en AppSource y su validación |
| Integraciones | Correo de Outlook y Gmail: `.eml` y Outlook por Graph; en Gmail, elegir mensajes sin ámbitos restringidos (complemento de Outlook o correo en el asunto: 5/11) | Ámbitos mínimos. La sincronización por asunto con reglas y los ámbitos restringidos de Gmail, solo si los pilotos lo piden y el propietario aprueba la evaluación CASA |
| Integraciones | Drive, OneDrive y SharePoint; Docs y Word en la nube; Tasks, To Do, Meet y Teams (§26) | Permiso por archivo o por servicio, con desconexión visible |
| Integraciones | API y servidor MCP para el gestor del despacho y otros asistentes (API o servidor MCP: 4/11) | Contratos estables y permisos por token |
| Acceso | Aplicación web instalable en el móvil, con lectura, agenda y avisos | Pruebas en iOS y Android |
| Acceso | Aplicación nativa en las tiendas | Decisión de gasto del propietario: cuentas de desarrollador de Apple y Google |
| Cuenta | Exportación completa, baja y borrado | Ensayo de baja y restauración (§22) |

**Fuera de la beta, y por qué.**

- **Presentar escritos por LexNET.** Hay vía oficial: servicios web con homologación del Ministerio de Justicia, solo para una aplicación terminada (D0-LEXNET). Se empieza por la recepción y la presentación va después (D34); consulta al Ministerio en `docs/empresa/borrador-consulta-lexnet.md`.
- **Dictamen o decisión autónoma.** Contradice el diseño: el producto propone con evidencias y el abogado decide. El Reglamento de IA y la deontología apuntan en el mismo sentido (§18).

## 6. Qué comprueba cada cita

**Primera versión propuesta.** Empezar por una selección de texto y documentos digitales de prueba. Detectar referencias explícitas y abreviaturas frecuentes de legislación estatal. En textos escaneados, anunciar las páginas sin leer. Permitir correcciones manuales sin alterar el original.

| Comprobación independiente | Qué debe ver el usuario |
|---|---|
| Identificación | Norma, artículo, apartado y posición en el escrito. Si «art. 9» puede apuntar a dos normas, pedir elección. Distinguir 9, 9 bis y 9.1. |
| Literalidad | «Coincide», «Difiere», «Fragmento insuficiente» o «Sin cita textual». Resaltar cifras, negaciones y condiciones. Una referencia indirecta puede ser correcta aunque no reproduzca un literal. |
| Tiempo | «Redacción encontrada», «Aún no vigente», «Derogado en esa fecha» o «Fecha incierta». Mostrar vigencia desde/hasta, publicación, reforma posterior y última sincronización. |
| Alcance | «Fuera de cobertura» para jurisprudencia, boletines o doctrina ausentes. «Fuente desactualizada» o «Error de lectura» si falló la consulta. Nunca mostrar un resultado vacío como aprobación. |
| Decisión humana | «Pendiente», «Aceptada para este escrito», «Corregida» o «Descartada», con responsable y motivo. La coincidencia literal nunca aprueba el razonamiento jurídico. |

### Qué queda guardado

Cada hallazgo vincula revisión y huella del escrito, página o párrafo, rango de texto, identificador estable de norma, bloque, versión, pasaje, fecha jurídica, fuente y resultado por dimensión. El informe DOCX/PDF para lectura y el JSON para archivo incluyen omisiones, incidencias, cambios y decisiones. El documento del cliente y el informe interno se descargan por separado.

Editar el borrador crea una revisión. Al volver de Word se cotejan las referencias afectadas, se invalida lo que haya cambiado y se conserva la lectura anterior. Si no se puede establecer correspondencia, solicitar revisión completa. La huella SHA-256 sirve para detectar diferencias de bytes. Por sí sola no acredita autoría, firma ni fecha fehaciente.

## 7. El motivo para volver cada semana

**Funcionalidad prioritaria después del cotejo.** Seguir un artículo desde un escrito o una plantilla. Una modificación de la norma solo merece interrumpir al abogado cuando sabe qué parte de su trabajo puede verse afectada.

### De una reforma a una decisión

1. Tras una sincronización válida, comparar por artículo la versión, la huella y la fecha de efectos. Separar publicación, modificación editorial y entrada en vigor futura. Las consolidaciones pueden llegar con retraso.
2. Relacionar el cambio con citas o plantillas guardadas. Crear un único aviso por asunto, artículo y nueva versión. Un reintento no debe duplicar avisos. Agrupar los asuntos autorizados para cada lector.
3. Mostrar «Cambió el artículo que citaste en dos escritos». Abrir el antes y el después, la fecha elegida y el pasaje del escrito. Una fecha histórica conserva la redacción elegida.
4. Ofrecer «Mantener por fecha», «Preparar corrección», «Asignar revisión» y «Posponer». Guardar decisión, motivo y responsable. No modificar borradores, plazos ni documentos ya entregados sin intervención.
5. Si falla la actualización, indicar última comprobación válida y período pendiente. Al recuperarse, reprocesar el intervalo y avisar. El correo opcional lleva una notificación genérica con acceso autenticado.

### Revisión por otra persona

El titular gestiona miembros y facturación. Cada asunto nace privado y se comparte con personas concretas. El profesional asignado decide sobre las citas. El asistente prepara el material y el revisor puede comentar sin exportar si así se ha configurado. La administración de la cuenta no da acceso automático a todas las carpetas.

Una plantilla marcada para revisión avisa al crear un escrito. Se puede consultar la versión anterior, autorizar la nueva y ver dónde se usó. Publicaría la hora de la última sincronización diaria. Evitaría las notificaciones por cada novedad general del BOE.

**Prueba de aceptación propuesta.** Reproducir cambios históricos conocidos, incluidos uno futuro y una rectificación. Comprobar todos los vínculos esperados, cero duplicados y cero avisos a personas sin acceso. Registrar cuánto tardan en resolverse y cuántos se descartan por irrelevantes.

## 8. La web que enseñaría antes de vender

**Titular propuesto** · «Comprueba qué decía el artículo cuando se firmó el contrato».

**Texto de apoyo** · «Abre la redacción de la fecha elegida, compárala con la actual y prepara la cita para tu escrito».

**Acción principal** · «Probar con un alquiler». Segunda acción, «Ver cuándo falta fundamento». Durante la demo se identifica la grabación. La página puede mostrar «Solicitar piloto» cuando exista recogida de datos conforme.

| Página | Contenido que debe resolver una duda real |
|---|---|
| Inicio y ejemplo | Conservar el ejemplo actual. En el primer pantallazo, frase seleccionable, fecha y fuente. Tras el ejemplo, informe descargable ficticio, límites, privacidad y precio cuando esté aprobado. |
| Comprobar un escrito | Revisión guiada con referencias correctas, ambiguas y ausentes. Indicar formatos, tratamiento y qué queda sin leer. No admitir archivos privados en la zona pública. |
| Normas y cambios | Buscar por cita y después por texto. Enlaces separados a «esta redacción» y «última disponible». Comparador de versiones y novedades por artículo con contexto editorial. |
| Casos de uso | Alquiler de vivienda, revisión de una plantilla y segunda lectura por un compañero. Mostrar resultado y esfuerzo real. Ampliar a otra materia solo tras medirla. |
| Método y cobertura | Mantener `/metodo`. Añadir fuentes, exclusiones, fecha por norma, lagunas, errores conocidos, métricas autorizadas con denominador y vía para informar de un error. |
| Confianza y servicio | Seguridad, tratamiento por función, ubicaciones, subencargados, retención, continuidad, estado del servicio, historial de incidencias y contacto responsable. |
| Planes y ayuda | Comparador con coste total para 1, 2, 5 y 10 personas, preguntas frecuentes, cambios de plan, baja, documentación de exportación, integraciones y permisos. |

En el pie incluiría identidad, contacto, aviso legal, privacidad, cookies, términos, accesibilidad y créditos. Evitaría cifras sin muestra, insignias de certificación sin respaldo y pantallas de funciones que aún no se puedan usar.

### Qué enseña la competencia y qué haría mejor

La competencia pide demo comercial (Harvey, Legora, Lefebvre, Aranzadi) o da una prueba con registro (vLex, Prudencia, LAIER, Maite). Enseña vídeos, calculadoras de impacto (Lefebvre), calculadoras jurídicas gratuitas (Prudencia), comparativas propias (LAIER), estudios sectoriales (Tirant) y resultados en exámenes o índices de terceros (Maite y Prudencia). En lo leído, ninguna publica una medición reproducible con sus fallos.

| Elemento | Propuesta para Cotejo |
|---|---|
| Demostración sin registro | El recorrido de §4 entero en la portada, con la respuesta grabada y sin coste de modelo |
| Medición pública | Página con lote, fecha, denominadores, cobertura, abstenciones, errores graves y técnicos, y lo que falló. Se actualiza solo con un lote sellado |
| Herramienta gratuita | «Qué decía este artículo en esta fecha»: una norma, una fecha y su redacción, con la atribución del BOE. Sin generar miles de páginas duplicadas |
| Centro de confianza | Ubicación por función, subencargados, no entrenamiento, cifrado, retención, incidentes, certificaciones (cuando existan) y documento descargable para el comité del despacho |
| Precio y coste total | Precio visible para 1, 2, 5 y 10 personas, comparado con la herramienta que el despacho ya paga, no con la competencia |
| Comparativa honesta | «Cotejo y tu base jurídica»: qué cubre y qué no, sin descalificar a nadie |
| Estado del servicio | Última sincronización del BOE, incidencias y su historial |

## 9. Planes y precios que probaría

**Oferta profesional propuesta para España.** Euros sin IVA u otros impuestos aplicables. Dos planes de pago. La prueba se abre cuando el tratamiento y la calidad estén validados. Hoy mantendría solo la demostración ficticia sin registro.

| Plan | Precio | Incluye |
|---|---|---|
| Demostración | 0 € | Ejemplos grabados, visor público e informe de muestra. Sin carga de documentos, tarjeta ni chat de coste abierto. |
| Prueba profesional | 14 días sin tarjeta | Una persona, 20 consultas, 3 revisiones y 5 artículos vigilados. Sin conversión automática a pago. |
| Profesional | 39 €/mes | Una persona, 300 consultas, 30 revisiones, 100 artículos vigilados y 5 GB. Asuntos privados, agenda manual, alertas, plantillas y exportaciones. |
| Despacho | 79 €/mes por dos. 29 € por cada alta adicional hasta diez. | Capacidad del Profesional por plaza, compartida. Revisión por compañeros, asignaciones, biblioteca común, permisos, actividad y factura única. |

**Ejemplos mensuales.** Tres personas pagan 108 €, cinco pagan 166 € y diez pagan 311 €. Solo tras comprobar renovaciones ofrecería el año por diez mensualidades, 390 € o 790 € más 290 € por plaza extra. Reservaría equipos mayores para evaluación individual.

### Referencias publicadas el 13/12/2026

| Producto | Precio publicado | Qué incluye |
|---|---|---|
| LAIER | Pro 19,99 €/mes más IVA. Business 29,99 €/usuario | Chat, revisión de contratos, expedientes, archivo y portal |
| Prudencia | Pro 79 €/mes. Teams 138 €/mes para 2-5 y 59 € por usuario extra (IVA sin verificar) | Citas verificadas, radar, expedientes, plazos y Word |
| Maite | Max desde 125 €/mes, sin IVA | Documentos, biblioteca y expedientes |
| Sudespacho | 35,95, 49,96 y 89,95 €/mes sin IVA | Gestor completo; IA de terceros por MCP |
| vLex | De 1.992 a 6.780 €/año | Base jurídica; 6.780 € con Vincent completo |
| Harvey | «Varios cientos de dólares por usuario y mes» | Plataforma completa, despacho grande |
| Lefebvre, Aranzadi, Tirant, Legora | No publicado | Demo o clave de prueba |

**Lectura.** Los 39 € del plan Profesional quedan por debajo de Prudencia y Maite y por encima de LAIER. Se justifican como puerta de entrada que no obliga a cambiar de base ni de gestor. Con la beta completa, el plan que incluye la gestión del despacho compite también con Sudespacho (de 35,95 a 89,95 €) y con Prudencia Teams. Probaría con los pilotos un tercer plan, **Despacho Plus**, de 49 €/usuario con documentos del asunto, agenda, LexNET, horas, facturación y SSO. Es una hipótesis que hay que validar con los pilotos, no un precio decidido.

### Reglas que publicaría junto al precio

- Una revisión cubre una versión de hasta 50 páginas digitales y 20 MB. Reabrirla, descargarla o consultar una fuente no consume otra. Una versión modificada se confirma antes de procesarla. Un artículo repetido en varios asuntos cuenta una sola vez por despacho.
- Una pregunta completada consume una consulta, incluida una abstención motivada. Un fallo técnico se devuelve. Aviso al 80 % y al 100 %. Al agotar la cuota se mantiene lectura y exportación. Sin cargos automáticos por exceso.
- Renovación mensual explícita, prorrateo visible al añadir plazas y reducciones al renovar. Cancelación en ajustes. Segundo factor, cifrado, privacidad y salida de datos en ambos planes.
- OCR masivo, borradores de dictamen e integraciones con coste propio (CASA, firma) están en la beta (§5). No cobraría suplementos hasta disponer de coste por página, calidad y aceptación.

## 10. Cuánto tendría que ahorrar y costar

**Valor para el abogado.** Con una hora de tiempo útil valorada en 60 €, el plan de 39 € se justifica al ahorrar 39 minutos al mes. Con seis escritos, 6,5 minutos por escrito. A 40 €/hora hacen falta 58,5 minutos al mes. Son hipótesis de tiempo recuperable. La entrevista debe comprobar si ese tiempo se aprovecha.

### Margen mensual por cuenta

Objetivo inicial propuesto del 75 % de margen de contribución antes de costes fijos. Se calcula como ingresos netos sin impuestos menos costes variables, todo dividido por los ingresos netos.

| Cuenta | Ingreso | Máximo variable al 25 % | Contribución objetivo |
|---|---:|---:|---:|
| Profesional | 39,00 € | 9,75 € | 29,25 € |
| Despacho de dos | 79,00 € | 19,75 € | 59,25 € |
| Despacho de cinco | 166,00 € | 41,50 € | 124,50 € |

El [lote de desarrollo T44B](../evidencia/2026-12-12-brazos.md) costó 0,712625 € en total para tres réplicas de 100 casos ordinarios más cinco controles por réplica. Repartido entre 300 casos ordinarios son 0,00238 € por caso. No permite fijar el precio de procesar un expediente, hacer OCR ni operar Bedrock en Europa.

[Stripe España](https://stripe.com/es/pricing) publica 1,5 % más 0,25 € para tarjetas estándar del EEE. Un cobro de 47,19 € con IVA ilustrativo del 21 % cuesta unos 0,96 € antes de extras. Quedan 8,79 € del máximo variable individual para modelos, datos, soporte, devoluciones y otras comisiones.

**Umbral de rentabilidad ilustrativo.** Con 3.000 € mensuales de fijos completos y el margen objetivo hacen falta 103 cuentas individuales o 51 despachos de dos. Con pago anual individual el ingreso mensual baja a 32,50 € y el máximo variable a 8,125 €. Medir uso intensivo y soporte antes de descontar. En las plazas adicionales de 29 €, el coste variable objetivo baja a 7,25 €. No contar dos veces infraestructura, soporte ni impuestos.

## 11. Cómo conseguir y evaluar diez pilotos

**Hipótesis de captación.** Buscar seis profesionales individuales y cuatro equipos de dos a diez, preferentemente con al menos seis revisiones al mes. El socio decide la compra, quien prepara el escrito prueba el flujo y un segundo profesional comprueba si puede reconstruir el resultado.

### Primeras conversaciones

Enseñar el ejemplo a través de referencias personales, una sesión práctica para un colegio o asociación que acepte colaborar y talleres con asesores de despachos. Sin atribuir aval a nadie. Publicar tres recursos útiles, una comparativa de dos redacciones de la LAU, una guía para localizar transitorias y un informe de revisión descargable. Autor, fecha, fuente y revisión editorial visibles. Evitar miles de páginas duplicadas del BOE.

Preguntar por la última cita que hubo que corregir, minutos empleados, coste de su herramienta actual, quién revisó la versión y qué les impediría subir un documento. Pedir una demostración con un texto ficticio. No recabar datos del cliente para entrevistar.

### Experimento propuesto

| Momento | Señal que decidirá la inversión |
|---|---|
| Antes del piloto | En diez despachos, cronometrar dos tareas equivalentes alternando orden y herramienta habitual frente a Cotejo. Mismo criterio de corrección y registro de abandonos. No revelar las respuestas. |
| Primera sesión | Al menos 8 de 10 llegan sin ayuda a una cita exportada en menos de cinco minutos. Mediana del ahorro por despacho de al menos 30 %, sin aumentar omisiones ni falsos positivos. |
| Semana cuatro | Al menos 5 de los 10 iniciales terminan otra revisión sin asistencia. El piloto de investigación dura cuatro semanas, separado de la prueba comercial de catorce días. |
| Contratación | Tras la habilitación legal y técnica, al menos 3 de 10 pagan la tarifa propuesta. Revisar renovación al segundo mes y coste de adquisición con horas comerciales incluidas. |

Medir por despacho y por semana la secuencia ejemplo, inicio, cita abierta, revisión exportada y vuelta. Usar contadores sin nombres, textos ni identificadores de clientes. Si ahorra tiempo pero no se repite, mirar qué partes de la beta usan y cuáles no. Si se repite sin ventas, contrastar presupuesto y frecuencia antes de reducir precio. Diez pilotos orientan la decisión, sin representar el mercado español.

## 12. Qué tiene que demostrar el chat

**Base construida del Plan 1.** T1–T4 cubren tipos, normalización, vigencia y auditoría. T5–T7 aportan conector, Postgres y presupuesto. T8–T11 unen planificación, recuperación, respuesta, historial e interfaz. El evaluador incorpora controles, casos de prueba y reglas posteriores al diseño inicial.

La pregunta se resuelve en la copia local. El verificador previo comprueba si hay evidencia suficiente. El redactor propone frases y la auditoría retira las que pierden respaldo, incluida una cifra que se haya recortado. La interfaz transmite progreso y muestra solo la respuesta auditada. Devuelve motivos diferentes para falta de evidencia, datos insuficientes, fallo técnico y límite de gasto.

### Secuencia vigente de medición

**Estado a 13/12/2026.** Los pasos 1 a 3 están hechos y documentados en la [evidencia de la búsqueda local](../evidencia/2026-12-12-busqueda-local.md), con las correcciones de la auditoría A09. Queda el paso 4.

1. **Desempate T66.** Mantener la clasificación de normas y usar relevancia del título dentro de cada clase. T65 ya pasó la repetición de carga informativa sin errores. Con 100 búsquedas simultáneas, el percentil 95 fue de 346 a 395 ms según el grupo de conexiones. Esto mide la búsqueda aislada.
2. **Control de recuperación.** Repetir la carga tras el candidato y hacer una única remedición, concurrencia uno, tres réplicas. Si la peor queda por debajo de 61/80, parar y documentarlo. Sin ajustar más contra v1.1 ni recurrir al BOE en vivo para resolver consultas.
3. **Sistema completo.** Solo si pasa, escalones de 10, 25, 50 y 100. Tres réplicas por escalón. Exigir citas correctas ≥95 %, cero vigencia falsa y errores técnicos ≤2 %. Informar latencia, 429, cobertura, abstenciones, errores graves y coste. Una única repetición de un escalón inválido tras diagnóstico.
4. **Afirmación pública.** v1.2 ciega, configuración congelada, un único lote de tres réplicas. En la peor réplica, ≥100 casos ordinarios, ≥95 % de citas correctas, cero vigencia falsa y cobertura ≥80 % de los casos respondibles. Ningún control imposible puede aprobar.

Rigen el [prerregistro](../../eval/PRERREGISTRO.md) y [D20, D30 y D31](../DECISIONES.md). Los jueces v2 y v3 no son comparables. Un resultado negativo también se conserva.

## 13. Corpus, búsqueda y calidad del comprobador

**Prioridad técnica compartida.** Crear un índice por artículo y por versión para buscador, chat, alertas y expedientes. T56 ya genera trozos con jerarquía, huella y manifiesto por fecha. Conservar todas las procedencias como `norma#bloque#version#parte`, con intervalos, derogación y fecha de actualización. Fue un error dar por futuras las 68 fichas sin fragmentos del chat (#0013). En el [corte del 14/12](../evidencia/2026-12-14-boe-cobertura.md), 28 solo tienen fragmentos históricos futuros y 40 carecen de versiones guardadas. Indicar la fecha del pasaje cuando conste y señalar las lagunas de cobertura.

### Qué medir por separado

- Capturar norma candidata, artículo, versión y pasajes antes del verificador. Medir presencia entre las cinco primeras normas, proporción de artículos necesarios y porcentaje de preguntas que recuperan el conjunto completo. Una mejora de orden necesita además mejorar la respuesta.
- Batería amplia con cientos de casos por materia y tipo, mitad desarrollo y mitad ciega. Literal, derogación, fechas limítrofes, ausencia de fuente, premisa falsa, varios turnos y hechos insuficientes. Validar muestra, sellar huellas, fijar denominadores y separar cachés. No consumir la reserva ciega al depurar.
- Una variable por ensayo. Relevancia, recuperación por artículo, búsqueda léxica y vectorial combinada, reordenador local, anotación al indexar, redactor T58, verificador e implicación. Antes de activar la última, exigir pruebas de contradicciones. El redactor Sonnet se ensaya por separado frente a Haiku. El literal procede siempre de la copia a fecha.
- **Prueba propia del comprobador, propuesta.** Cien escritos sintéticos o autorizados y al menos 500 referencias anotadas, con citas breves, falsas, ambiguas, fuera de alcance y páginas ilegibles. Exigir cero coincidencias falsas observadas y detección ≥95 % de referencias dentro de alcance. Publicar denominadores, incertidumbre y omisiones por formato. Una muestra sin errores no garantiza riesgo cero.

### Ampliación territorial y material

Primero [EUR-Lex](../conocimiento/paginas/eurlex.md), con alta aceptada y prueba de versiones, aplicación, idioma y transposición. Después, escoger boletines autonómicos según los fallos de los pilotos. Evaluar DGSJFP, Consejo de Estado, DGT, TEAC, convenios y TC individualmente. Jurisprudencia de CENDOJ queda fuera hasta acreditar acceso y reutilización. Cada alta exige licencia, límites, identificación, sincronización y pruebas propias. Véanse [recuperación](../conocimiento/paginas/recuperacion.md) y [fuentes](../conocimiento/paginas/reutilizacion-fuentes.md).

## 14. El motor de expedientes por etapas

El [plan técnico del motor](../superpowers/plans/2026-12-12-motor-expedientes.md) y su [diseño con la revisión v4](../superpowers/specs/2026-12-12-motor-expedientes-design.md) permiten pasar del escrito aislado al expediente sin duplicar la custodia. La lectura integral sigue pendiente.

| Fase | Entrega que la cierra |
|---|---|
| E0 · Reglas | Resolver licencias de motores, pesos y conversores, incluido Ghostscript. Validar proveedores, costes y fuentes. Sellar pruebas separadas y revisar tratamiento, secreto e IA con profesionales. |
| G · Garantías | Completar aislamiento, salidas, registro, claves, borrado y MFA. Migrar las carpetas existentes mediante un repositorio documental único. Conciliar recuentos, permisos y huellas antes de retirar el almacén previo. Revisión independiente conforme. |
| E1 · Custodia | Guardar originales cifrados y versiones. Taller Python aislado con dependencias fijadas, límites por carga y trabajos reanudables. |
| E2 · Lectura | PDF nativo y escaneado, DOCX, imágenes y después correo, adjuntos y ZIP. Texto por página con posición y confianza. Indicar huecos y preservar el original. |
| E3 · Identidad | Detectores locales y reconocimiento de entidades. Seudónimos estables y mapa separado. Revisar ambigüedades con el profesional. Ningún envío de contenido sin aprobación válida. |
| E4 · Análisis | Extraer hechos con pasaje y página. Revisar sujeto, signo, importe, condición y contradicciones. Una premisa retirada invalida las conclusiones dependientes. Estimar coste, confirmar y dividir entradas largas. |
| E5 · Producción | Entorno europeo comprobado, acuerdos, soporte, restauración y beta cerrada antes de abrir acceso comercial. |

**Salida futura.** Cronología con prueba documental y preguntas abiertas. Cada cuestión requiere fecha confirmada. El dictamen enlaza dos evidencias, hecho y norma. Ante hechos dudosos o transitorias sin resolver, abstención. Versiones, aviso de IA y revisión jurídica antes de uso.

**Objetivos propuestos en el diseño.** OCR ≤2 % de error de caracteres y ≤0,5 % en campos críticos. Hechos ≥95 % de precisión y ≥80 % de cobertura. Contradicciones ≥90 % de precisión y ≥70 % de detección. El dictamen necesita una batería jurídica independiente y márgenes de confianza fijados antes del ensayo.

## 15. Secreto profesional y legitimación

**Mapa de diligencia para un SaaS B2B en España.** Revisión propia (D35) sobre la actividad, los contratos y la configuración finales: fuentes oficiales y contraste con Codex y el advisor; no es dictamen. Diferenciar obligaciones legales, obligaciones asumidas por contrato y salvaguardas elegidas para el producto. El diseño no acredita cumplimiento.

### Quién decide y quién puede ver cada dato

| Finalidad | Rol inicial que se debe confirmar | Actuación antes de recoger datos |
|---|---|---|
| Cuenta, facturación, soporte propio, seguridad del servicio y captación | Cotejo será normalmente responsable de sus fines propios. | Documentar necesidad y base por finalidad, información, plazos y destinatarios. Separar comunicaciones de servicio y comerciales. |
| Expedientes, correos, pruebas, consultas y copias por cuenta del despacho | El despacho suele ser responsable y Cotejo encargado. Si el despacho actúa por otro responsable, revisar la cadena de subencargo. | Instrucciones documentadas, confidencialidad, personal limitado y encargo firmado. Clasificar por separado a cada proveedor. |
| Mejora de modelos, demostraciones y estadísticas | Reutilizar expedientes para fines propios podría cambiar los roles. | Política propuesta de excluir contenido de clientes del entrenamiento, publicidad y evaluación. Usar material ficticio, público reutilizable o anonimizado de forma efectiva. |

El [Estatuto de la Abogacía, arts. 21 a 23](https://www.boe.es/buscar/act.php?id=BOE-A-2021-4568#a22) alcanza hechos, documentos, comunicaciones y colaboradores. El deber perdura al terminar la relación. El [art. 16 de la Ley del Derecho de Defensa](https://www.boe.es/buscar/act.php?id=BOE-A-2024-23630#a16) exige especial cautela con comunicaciones entre defensores. Marcar esos mensajes, excluirlos por defecto de anexos probatorios y exigir decisión profesional sobre las excepciones. Revisar además confidencialidad de negociación y MASC.

**Medidas de producto.** Asuntos reservados, acceso del soporte excepcional, autorizado, temporal y registrado. No pedir originales por correo para resolver incidencias. Canal separado para requerimientos oficiales, validación de su alcance y aviso al despacho cuando sea lícito. Ninguna función firma, presenta escritos o crea una relación abogado-cliente con el visitante.

## 16. Protección de datos en cada tratamiento

Aplicar el [RGPD](https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807) y la [LOPDGDD](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673#a10) desde el diseño. Elaborar diagramas de flujo y registros de actividades para responsable y encargado. El art. 30.5 exige el registro para el tratamiento habitual de expedientes, incluso por debajo de 250 empleados.

1. **Base y necesidad.** Documentar art. 6 por finalidad. El contrato puede servir para la prestación al propio contratante. Evaluar por separado a empleados, representantes, contrarios, testigos y menores. Informar según arts. 13 y 14 y justificar cualquier excepción de secreto, sin extenderla a toda la plataforma.
2. **Datos sensibles.** Para categorías especiales hace falta además una excepción del art. 9. El 9.2.f exige necesidad para reclamaciones o defensa. Datos penales, procesos y medidas cautelares exigen habilitación específica. El art. 10.3 LOPDGDD se limita a abogados y procuradores en sus funciones con información facilitada por sus clientes. Excluir estas cargas inicialmente hasta validar su tratamiento.
3. **Impacto.** Analizar riesgo, volumen y combinación de datos para OCR, identidades, consultas, modelos e integraciones. Exigir como política de lanzamiento una evaluación de impacto de protección de datos (EIPD) de referencia y adaptación por el responsable. Es legalmente preceptiva cuando sea probable un alto riesgo. La [lista AEPD](https://www.aepd.es/documento/listas-dpia-es-35-4.pdf) orienta sobre concurrencia de criterios. Si persiste alto riesgo, consulta previa. Evaluar delegado de protección de datos con arts. 37 RGPD y 34 LOPDGDD.
4. **Derechos.** Canal identificable, verificación proporcionada, registro y derivación inmediata al despacho cuando corresponda. Para fines propios, contestar en un mes salvo prórroga motivada conforme al art. 12. Proteger derechos de terceros al entregar copias.
5. **Minimización.** Política de retención por clase de dato y asunto. Incluir cachés, índices, copias, pruebas, herramientas de soporte y trazas. Seudonimizar reduce exposición. La posibilidad de reidentificación mantiene las obligaciones.

## 17. Contratos, transferencias y salida

**Paquete de compra profesional.** Entregar antes del alta los términos del servicio, encargo, anexo técnico, lista de proveedores, niveles de soporte, condiciones de devolución y un ejemplo de exportación. Conservar aceptación, versión y fecha.

### Encargo y cadena de proveedores

Según el art. 28 RGPD y las [directrices de la AEPD](https://www.aepd.es/documento/guia-directrices-contratos.pdf), especificar objeto, duración, finalidad, naturaleza, datos y personas. Incluir instrucciones, confidencialidad, seguridad, asistencia en derechos, evaluación e incidentes, auditoría y devolución o supresión. La autorización de subencargados debe ser previa y escrita, específica o general. En el segundo caso, informar de cambios con antelación y permitir oposición. Trasladar obligaciones equivalentes.

En la ficha de cada servicio identificar entidad contractual, rol, países de almacenamiento, inferencia, soporte, telemetría y recuperación. Revisar accesos desde terceros países aunque el disco esté en Frankfurt. Si hay transferencia internacional, comprobar adecuación y alcance o garantías válidas, evaluación del destino y medidas complementarias cuando procedan. Para Estados Unidos verificar entidad y certificación vigente si se invoca el marco de adecuación. Guardar evidencia y fecha de revisión.

### Portabilidad y cambio de proveedor

Analizar si Cotejo es servicio de tratamiento de datos del [Reglamento de Datos, arts. 23 a 31](https://www.boe.es/buscar/doc.php?id=DOUE-L-2023-81895). Si aplica, incorporar inventario exportable, interfaces, asistencia y continuidad. El art. 25 prevé preaviso máximo de dos meses, transición ordinaria máxima de 30 días naturales y al menos 30 días de extracción posterior. Documentar excepciones y prórrogas. Para servicios incluidos, el art. 29 elimina costes de cambio desde el 12/01/2027. Ofrecer salida gratuita desde el primer día.

Exportar originales y versiones, índices CSV/JSON, citas, eventos, notas y permisos en un ZIP cifrado con manifiesto y huellas. Probar reimportación y recuentos. Al finalizar, devolver o borrar según instrucciones y obligaciones legales, gestionar bloqueo si corresponde, caducidad de copias y constancia de eliminación. Distinguir cancelación del cobro, cierre de acceso y fin de la ventana de salida.

## 18. Inteligencia artificial y fuentes jurídicas

**Antes de publicar una función de IA**, inventariar finalidad, modelo, versión, datos, límites, riesgos y papel de Cotejo como posible proveedor del sistema y del despacho como responsable del despliegue. Contratar un modelo externo no resuelve la clasificación del producto.

- [Reglamento de IA](https://www.boe.es/buscar/doc.php?id=DOUE-L-2024-81079) y [modificación 2026/1744](https://www.boe.es/buscar/doc.php?id=DOUE-L-2026-81147). Revisar usos prohibidos y promover alfabetización adaptada a cada función. Documentar formación y supervisión. El anexo III.8.a se refiere a autoridades judiciales o actuación en su nombre y usos análogos en resolución alternativa de litigios. Reevaluar cualquier ampliación a esos ámbitos y el calendario específico del art. 113. No presumir alto riesgo por el mero uso jurídico. Evitar decisiones automatizadas con efectos sobre personas y revisar art. 22 RGPD.
- **Transparencia.** El art. 50 es aplicable desde el 02/08/2026. La transición limitada del apartado 2 hasta el 02/12/2026 ya terminó. Avisar de la interacción con IA desde el inicio. Evaluar por separado marcado detectable por máquina en chat, copia, DOCX y PDF, viabilidad y posibles excepciones de edición estándar o alteración no sustancial. La excepción editorial del apartado 4 tiene otro objeto. Requerir criterio profesional y prueba del marcado antes de liberar la salida correspondiente.
- **Fuentes.** Las [condiciones del BOE](https://www.boe.es/informacion/aviso_legal/index.php#reutilizacion) distinguen reproducción y transformación. Usar, según proceda, «Fuente de los datos: Agencia Estatal Boletín Oficial del Estado» o «Basado en datos de la Agencia Estatal Boletín Oficial del Estado», con enlace a [la sede](https://www.boe.es/). En cada texto consolidado indicar su carácter meramente informativo, también al exportar. Mostrar la última fecha de actualización cuando conste en el original. Preservar sus metadatos y los de reutilización. Identificar cambios propios y enlazar la publicación oficial. Evitar apariencia de aval.

Mantener matriz de permisos por fuente para extracción, almacenamiento, redistribución, vectores y explotación comercial. Revisar derechos sobre bases, obras de terceros y datos personales, incluyendo prohibiciones de reidentificación. No incorporar fondos editoriales por tener una suscripción. Revisar también licencias de componentes, plantillas, tipografías, fotografías, pesos y conjuntos de entrenamiento.

### Novedades comprobadas el 13/12/2026

Detalle, artículos y fuentes oficiales en el [dossier legal](fuentes/2026-12-13-marco-legal.md). Revisión propia (D35): no es dictamen.

- **Reglamento de IA y Ómnibus Digital.** El Reglamento (UE) 2026/1744 aplaza el alto riesgo del anexo III al 02/12/2027 y el del anexo I al 02/08/2028, y rebaja el art. 4 a «apoyar la alfabetización». Un asistente para abogados queda fuera del anexo III.8.a mientras no se venda a órganos judiciales ni de resolución alternativa. Documentar esa evaluación por escrito. El proyecto de ley orgánica de gobernanza de la IA (AESIA) está en el Congreso; su régimen sancionador final, sin confirmar.
- **Transferencias.** El Marco de Privacidad UE-EE. UU. sigue vigente tras la sentencia del Tribunal General de 03/09/2025. El recurso C-703/25 P está pendiente. Plan B: ningún contenido de clientes por rutas de EE. UU.; Bedrock o Vertex en la UE (§23).
- **Deontología.** La Circular interpretativa 3/2026 del CGAE sobre IA y deber de verificación existe, pero `abogacia.es` devolvió un desafío antibots: su contenido queda pendiente de lectura manual antes de redactar los textos de la web.
- **Ciberresiliencia (CRA).** Notificación de vulnerabilidades desde el 11/09/2026 y aplicación completa el 11/12/2027. Su encaje en un SaaS puro, sin confirmar. NIS2: transposición española sin confirmar.
- **Productos defectuosos.** La Directiva (UE) 2024/2853 trata el software como producto y su transposición vencía el 09/12/2026. No se ha encontrado la ley española. Revisar seguro de responsabilidad, registro de actualizaciones y trazabilidad.
- **Reutilización.** La licencia del BOE permite uso comercial con la atribución de §18 y excluye la Biblioteca Jurídica Digital. Nada de descarga masiva del CENDOJ: su reutilización exige acuerdo.
- **Marca.** OEPM, 127,88 € la primera clase en presentación electrónica y 82,84 € cada clase siguiente. EUIPO, 850 € una clase, 50 € la segunda y 150 € desde la tercera. Clases probables 9, 42 y 45. Buscar anterioridades antes de fijar el nombre.

## 19. Web, contratación y facturación en España

**Antes de captar interesados.** Definir titular, forma jurídica, alta fiscal y, si procede, mercantil y de Seguridad Social. Revisar marca en OEPM y EUIPO, dominio y cesiones de derechos de colaboradores. Estudiar seguros de responsabilidad tecnológica, profesional cuando corresponda y ciberriesgo.

- [LSSI, arts. 10, 20 a 22 y 27 a 28](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758). Identidad, NIF, domicilio, contacto, registro cuando corresponda, precios e impuestos. Política de privacidad por formulario. Empezar sin rastreadores comerciales. Si se usan cookies opcionales, consentimiento previo, rechazo igual de accesible y retirada. Evitar correo comercial no solicitado incluso B2B. Documentar autorización o excepción aplicable y oposición gratuita.
- **Contrato.** Definir uso profesional, cobertura, deber de revisión, disponibilidad, soporte, propiedad de documentos, licencias, límites de responsabilidad legalmente válidos, renovación, cambios, suspensión, baja, ley y foro. Facilitar corrección de datos, condiciones descargables y confirmación. Si se admite consumo, revisar información, desistimiento, garantías y contratación digital antes de abrir. Evaluar [Ley 11/2023](https://www.boe.es/buscar/act.php?id=BOE-A-2023-11022), alcance B2C y exención para microempresas de servicios. Adoptar WCAG 2.2 AA como objetivo.
- **Cobro propio.** Pasarela alojada sin datos del expediente y facturación mediante proveedor fiscal. Verificar IVA, Canarias, Ceuta, Melilla, regímenes forales y ventas UE según destinatario. Conservar facturas y rectificativas con calendario propio.
- **Dos calendarios.** Para operaciones B2B sujetas, el [RD 238/2026](https://www.boe.es/buscar/act.php?id=BOE-A-2026-7295) y la [Orden HAC/1028/2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20587) sitúan la aplicación general el 06/10/2027 si se superan ocho millones de euros de operaciones el año anterior y el 06/10/2028 para el resto. Para sistemas informáticos de facturación de usuarios obligados, la [AEAT](https://sede.agenciatributaria.gob.es/Sede/iva/sistemas-informaticos-facturacion-verifactu/nota-informativa-ampliacion-plazo-adaptacion-facturacion.html) señala adaptación antes del 06/10/2028. El [RDL 43/2026](https://www.boe.es/buscar/doc.php?id=BOE-A-2026-24701) aplaza la adaptación de los sistemas de facturación del RD 1007/2023 para hacerla coincidir con la factura electrónica obligatoria. Nuestra copia del RD 1007/2023 (actualizada el 25/11/2026) ya lo recoge en su disposición final cuarta, que remite al plazo de la disposición final cuarta del RD 238/2026. Revisar convalidación, exclusiones y cambios en la revisión propia (D35, D0-VERIFACTU). El cobro con Stripe no acredita Verifactu: elegir un emisor de facturas adaptado. La facturación de honorarios de la beta (§5) convierte a Cotejo en productor de software de facturación: sus obligaciones propias (RD 1007/2023, art. 3.2 y disposición final cuarta) se verifican en la fase 0 de su plan.

## 20. Seguridad exigible antes de admitir expedientes

**Condición del proyecto.** En el entorno local solo demostraciones ficticias o material autorizado sin datos de terceros. Antes de recibir asuntos de clientes se exige evidencia de cada control, revisión independiente y resolución de los puntos legales. La aprobación de una pantalla no cubre el tratamiento completo.

| Riesgo | Control a implantar | Evidencia para permitir el uso |
|---|---|---|
| Mezclar despachos o asuntos | Denegación por defecto, claves compuestas y políticas de fila forzadas en Postgres. Contexto de despacho y asunto limitado a la transacción. Permisos en archivos, búsquedas, caché y trabajos. | Pruebas de aislamiento y revocación en dos despachos, incluidas exportaciones pendientes y reutilización de conexiones. |
| Acceso indebido | Segundo factor obligatorio (MFA), preferiblemente llaves de acceso, recuperación controlada, sesiones revocables, permisos mínimos y doble aprobación para accesos excepcionales del personal. | Acta de alta, cambio de función y baja, revisión periódica y registro consultable por el despacho. |
| Exposición de datos | TLS, cifrado de objetos y copias, claves separadas por expediente para contenido y reidentificación. Custodia externa de claves maestras, rotación y revocación. | Pruebas de recuperación y de borrado, sin recuperar un expediente eliminado al restaurar copias. |
| Archivo no fiable | Cuarentena, validación de contenido, antimalware, límites de tamaño, páginas, recursos y adjuntos. Conversores aislados sin red. El documento se trata como dato, sin seguir instrucciones incrustadas. Metadatos, cambios ocultos y comentarios excluidos del texto remitido. | Procesamiento acotado y estado explícito por página. El original se conserva íntegro y separado de su representación. |
| Salida no autorizada | Una única puerta de salida para modelos, vectores, contadores y conectores. Consentimiento operativo para contenido, versión, destino y finalidad específicos. | Conciliar cada petición con una autorización vigente y su huella. Cero envíos no aprobados. |

El mapa de reidentificación permanece separado. Una edición, cambio de permisos, detectores, política, OCR o destinatario invalida la aprobación. Antes del análisis externo, exigir **cero identificadores críticos expuestos** en la batería y detección propuesta de nombres ≥97 % por mención. Informar riesgo por expediente con intervalo de confianza. Documentar que una aprobación de envío no crea por sí misma una base jurídica.

### Centro de confianza y certificaciones

**Lo que publican los demás.** Lefebvre enlaza certificados de ISO 27001, ISO 42001, ISO 9001 y ENS. Tirant declara ISO 27001 e ISO 9001 con servidores propios. Aranzadi publica ENS de categoría alta para Fusión. Harvey y Legora suman ISO 27001, ISO 42001, SOC 2 tipo II, SSO y retención configurable; Legora ofrece además clave del cliente en sus planes mayores. Maite, Prudencia y LAIER declaran RGPD, cifrado y no entrenamiento, sin certificación publicada.

| Momento | Qué publicaría o certificaría | Por qué |
|---|---|---|
| Antes de la beta | Página de seguridad con ubicación por función, subencargados, no entrenamiento, cifrado en tránsito y en reposo, MFA, retención, incidentes y contacto. Documento descargable para el comité del despacho | Iguala a los nativos españoles. Lo pide cualquier despacho antes de subir un expediente |
| Antes de la beta | Prueba de intrusión externa con informe resumido y corrección de lo crítico | Ninguna garantía de §20 vale sin una prueba independiente |
| Al lanzar el plan Despacho | SSO con SAML u OIDC y registro de accesos consultable por el titular | Harvey y Legora lo ofrecen; lo exige un despacho con varias personas |
| Tras abrir la beta, con el sistema de gestión ya funcionando | Certificación ISO 27001 con entidad acreditada por ENAC, sobre el alcance real del servicio | Iguala a Lefebvre y Tirant. Sin ella, se pierden despachos medianos |
| Solo si se vende al sector público | ENS de la categoría que exija el contrato | Aranzadi y Lefebvre lo tienen. Encarece la operación |
| Después | ISO 42001 (gestión de la IA) y SOC 2 si hay clientes internacionales | Diferencia con los nativos; no es requisito en España hoy |

**Coste.** Auditoría, consultoría y mantenimiento de cada certificación: pedir al menos dos presupuestos. No hay cifra oficial publicada que sirva de referencia, y no la invento. Las certificaciones del proveedor de nube (AWS ENS alto en España, ISO 27001 de Hetzner, Neon o Vercel) no certifican Cotejo: solo cubren su parte.

## 21. Operación, incidentes y continuidad

**Responsable inicial propuesto.** El propietario designa un responsable de servicio y un sustituto antes de admitir clientes. Contratar administración si no hay guardia suficiente. Ofrecer soporte en horario laboral peninsular y una vía urgente para incidentes. Evitar garantías de disponibilidad sin medición y capacidad de respuesta.

### Qué ensayar y registrar

- **Producción separada.** Desarrollo, pruebas y producción con datos, claves y cuentas independientes. Sin documentos privados en Git, vistas previas, analítica, grabación de sesiones, incidencias ni entornos de prueba. Inventario de activos y dependencias, actualizaciones, revisión independiente, lista de componentes y versiones recuperables.
- **Trazas mínimas.** Id técnico, hora, acción, resultado, actor autorizado y versión. Sin pregunta, pasaje, correo, nombre de archivo ni identificadores personales innecesarios. Separar historial funcional cifrado de registros técnicos. Accesos de soporte con justificación y caducidad.
- **Continuidad.** Copia cifrada independiente del entorno principal y recuperación a un instante de Postgres. Propuesta de ensayo mensual de restauración y trimestral de caída completa. Objetivos del piloto, perder como máximo una hora de datos y recuperar en ocho horas. Contar también objetos, claves y permisos. Conservar evidencia del tiempo real de recuperación.
- **Degradación.** Si falla el proveedor, mantener lectura local, exportación y consulta con fecha conocida. Señalar fuente atrasada, suspender afirmaciones de actualidad, evitar cobros duplicados y conciliar trabajos inciertos antes de reintentar.

### Si ocurre un incidente

Contener, preservar evidencias mínimas, identificar afectados, comunicar, recuperar y revisar causas. El encargado avisa al responsable sin dilación indebida. Propondría un límite contractual inicial de 24 horas desde que tenga constancia. El responsable notifica a la autoridad salvo riesgo improbable, de ser posible en 72 horas desde que tenga constancia. Si hay alto riesgo, informa a las personas sin dilación salvo excepción legal. Registrar incluso brechas no notificadas. Véanse [arts. 33 y 34 RGPD](https://www.boe.es/buscar/doc.php?id=DOUE-L-2016-80807).

Un error jurídico grave tiene su propio circuito. Retirar la versión afectada, localizar revisiones dependientes, avisar por canal privado y ofrecer nueva comprobación sin alterar el histórico.

## 22. Qué se guarda y cuándo se elimina

**Política inicial a negociar.** Los plazos de esta tabla son objetivos operativos para validar en la EIPD y el contrato. La instrucción del responsable, la finalidad, la obligación legal y las órdenes de conservación documentadas determinan cada plazo efectivo. Dar de baja a un usuario revoca su acceso sin llevarse el archivo común.

| Información | Propuesta de conservación y acceso |
|---|---|
| Ejemplo público y solicitudes de piloto | Ejemplos ficticios. Eliminar solicitudes sin seguimiento a los 90 días del último contacto. Mantener por separado las oposiciones necesarias para evitar nuevos envíos. |
| Preguntas y borradores | Por defecto, búsqueda sin guardar contenido privado. Historial opcional de 30 días. Al guardar una versión en un asunto rige la política de ese asunto. Archivar solo el turno autorizado. |
| Expedientes y correo | Calendario elegido por el despacho por tipo de asunto, con revisión anual y al archivar. Sin eliminación por simple inactividad. Borrado confirmado de derivados, vectores, miniaturas y mapas de identidad. |
| Procesamiento temporal | Limpiar archivos de trabajo al terminar. Proponer un máximo de 24 horas para restos de trabajos interrumpidos y siete días de cuarentena restringida. Informar al titular. |
| Auditoría y soporte | Probar 90 días de registros operativos sin contenido, doce meses para accesos relevantes y revisión de incidencias a los 90 días. Restringir y justificar excepciones. |
| Copias y baja | Ventana rotatoria propuesta de 30 días. Mientras dure la transición contractual, mantener descarga controlada. Tras el borrado, claves revocadas, registro de supresión y comprobación de que una restauración no repone el asunto. |

**Prueba de aceptación.** Con datos ficticios, crear un asunto, dos versiones y un aviso. Retirar a un miembro, exportar, cancelar, solicitar supresión y restaurar una copia anterior en un entorno separado. Acreditar permisos, integridad de la exportación, expiración y ausencia de reapariciones.

Si una obligación impide suprimir, aislar la parte afectada, registrar motivo, responsable y fecha de revisión. Facturación, prueba de contratación y conservación legal tienen calendario propio. Explicar al despacho las copias enviadas a sus servicios externos y quién puede eliminarlas.

## 23. Dónde montaría cada parte

**Recomendación.** Mantener la demo local mientras se valida el flujo. Para el piloto profesional elegiría Hetzner en Alemania con aplicación y procesos documentales separados, Postgres y almacenamiento privado. Usaría Bedrock UE solo si supera la validación del modelo y del contrato. Si nadie asume la administración diaria de Postgres, probaría primero Neon Frankfurt y mediría los tiempos entre aplicación y base.

| Servicio | Uso que le daría | Condición que cambia la elección |
|---|---|---|
| [Hetzner Cloud](https://www.hetzner.com/cloud/) | Next.js, API, sincronización, Postgres y taller aislado en servidores separados. [Objetos compatibles con S3](https://www.hetzner.com/storage/object-storage/) para archivos cifrados. | Elegir ubicación UE explícita y formalizar [encargo](https://docs.hetzner.com/general/company-and-policy/data-protection-at-hetzner/). Operación, parches, disponibilidad y restauración son responsabilidad propia. |
| [Vercel Pro](https://vercel.com/docs/plans/pro-plan) | Opcional para portada, documentación y ejemplos públicos estáticos con despliegues independientes. | CDN global. [Funciones](https://vercel.com/docs/regions) por defecto en EE. UU. Configurar región y contingencia si se usan. [Límites](https://vercel.com/docs/functions/limitations) de 4,5 MB por petición por defecto y 800 s de máximo estable Pro. Mantendría archivos y OCR fuera. |
| [Neon](https://neon.com/docs/introduction/regions) | Postgres gestionado en Frankfurt con pgvector. Reduce trabajo de operación. | Verificar residencia de copias, soporte, restauración y coste sostenido. Elegir región al crear. [Agrupación de conexiones](https://neon.com/docs/connect/connection-pooling) por transacción, contexto local en la misma transacción. |
| [Microsoft Dataverse](https://learn.microsoft.com/en-us/power-platform/admin/regions-overview) | Conector opcional para clientes que ya trabajan en Power Platform. Sincronizar estado y referencia con permiso. | Usarlo como base principal exigiría rediseñar el almacenamiento. Verificar licencias y permisos del conector. [Excepciones de residencia](https://learn.microsoft.com/en-us/dynamics365/get-started/data-residency) para metadatos y servicios conectados. Evitar replicar corpus y expedientes. |
| [Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html) | Inferencia bajo demanda con perfil geográfico UE verificado, a través del servicio autorizado. | Confirmar modelo, destinos, retención y coste. Cerrar el envío si la configuración deja de cumplir. |

Si un cliente exige servicios gestionados en una sola nube, pediría también oferta para contenedores, RDS PostgreSQL, S3, gestión de claves y Bedrock en AWS. No hay presupuesto cerrado para esa opción.

### Dónde se ejecuta el modelo

**Comprobado el 13/12/2026 en la documentación de Anthropic:** la API directa no ofrece inferencia en la UE (`inference_geo` admite `us` y `global`). Por eso la demo local con la API directa no puede recibir contenido de clientes. Para clientes, Claude vía **Bedrock** con perfil geográfico `eu.` (Haiku 5.5 y Sonnet 5.5 están en los perfiles UE con origen Fráncfort y destinos que incluyen España, según la [spec del motor](../superpowers/specs/2026-12-12-motor-expedientes-design.md)) o **Vertex AI** en la multirregión `eu`. Alternativa europea: Mistral con su punto de acceso en la UE. Detalle y precios en el [dossier de plataformas](fuentes/2026-12-13-plataformas.md).

| Opción | A favor | En contra |
|---|---|---|
| C · Hetzner (Alemania) + Bedrock UE | Lo más barato (132,46 €/mes de servidores en Núremberg; 113,46 en Helsinki, §25). Contenedores y Postgres estándar | Administración, parches, copias y guardia propias |
| A · AWS en Madrid (RDS, objetos, Bedrock UE) | Menos proveedores que C (AWS para base, objetos y Bedrock), ENS alto anunciado para la región (comprobar el alcance de cada servicio en el certificado) y datos en España | Más caro: ≈ 350-450 USD/mes para el piloto sin modelo, estimación que incluye Vercel y Sentry y sin precio oficial de RDS en Madrid; falta valorar la alternativa solo con AWS |
| E · Vercel (portada) + Neon Frankfurt | Menos operación | Vercel no tiene región en Madrid; dos proveedores más y latencia entre ellos |

Las letras siguen la [spec del motor](../superpowers/specs/2026-12-12-motor-expedientes-design.md), donde D es la demo actual en el Mac. Decidido por delegación del propietario (13/12/2026): C. A solo si el primer cliente exige ENS o un solo proveedor (A completo, sin Vercel ni Sentry, aún sin presupuestar), con nueva decisión de gasto.

### Decisiones tomadas: lo más económico para empezar

Por delegación del propietario (13/12/2026: «decide por mí aquello que sea más económico para empezar»). **Primero todo en local; el paso a remoto, con su visto bueno, en las plataformas que aquí se eligen.**

| Asunto | Mientras todo es local | Al pasar a remoto (con visto bueno) |
|---|---|---|
| Alojamiento | Mac del propietario (opción D), sin coste | Opción C: Hetzner en Alemania con Bedrock UE de pago por uso |
| Modelo | Haiku 5.5 por la API actual, solo con material ficticio o propio | Bedrock UE; la API directa nunca con datos de clientes |
| Vectores y reordenado | Modelos locales (D12) | Los mismos, en el servidor del taller |
| Firma | Preparar el PDF y que el abogado firme con su certificado en AutoFirma (gratuito) | Prestador cualificado solo si un piloto lo exige |
| Correo | `.eml` y Outlook por Microsoft Graph; ningún ámbito restringido de Gmail, así no hace falta la evaluación CASA | Igual; CASA solo si los pilotos lo piden y se aprueba el gasto |
| Móvil | Aplicación web instalable | La nativa solo con cuentas de tiendas aprobadas |
| Facturación de honorarios | Desarrollo propio conforme al RD 1007/2023, como productor (Plan 6, D3-VERIFACTU) | Declaración responsable como productor |
| Cobro | Nada | Stripe, sin cuota fija |
| Marca y dominio | Nada | OEPM electrónica, una clase (127,88 €), y dominio |
| Revisión legal propia (D35) y prueba de intrusión externa | Revisión propia sin empezar; prueba de intrusión sin contratar | Revisión cerrada y prueba de intrusión contratada antes del primer dato real de un tercero |
| ISO 27001 | Nada | Tras abrir la beta, con ingresos |

## 24. Arquitectura del piloto profesional

**Separación por tipo de dato.** Un solo dominio comercial y orígenes diferenciados para la web y la aplicación. La primera puede compartir proveedor con la segunda con aislamiento de despliegues. Un sitio estático en Vercel tendría sentido si aporta suficiente autonomía editorial para justificar otro proveedor.

1. **Web pública.** Ejemplos grabados y material público preseleccionado. Sin sesión del despacho, claves del núcleo ni consultas privadas. Analítica mínima. Las solicitudes de piloto recogen solo datos profesionales necesarios.
2. **Aplicación privada.** Next.js con interfaz y API internas, eventos de chat y sesiones propias. Sin caché pública de información privada. Carga de ficheros en almacenamiento privado europeo con autorización de corta duración y control de tamaño. Una carpeta en cuarentena precede al visor.
3. **Datos.** Postgres 17 con la copia BOE y otro ámbito privado para cuentas, expedientes y auditoría. Separar roles, bases y copias según riesgo. El servicio de consulta solo lee la copia. Documentos en objetos cifrados. La base guarda referencias y permisos. El motor es el único propietario documental al terminar la migración.
4. **Procesamiento.** Cola persistente con reserva temporal, latido, generación, cancelación, límites por despacho y operaciones repetibles sin duplicados. Trabajador aislado para OCR y extracción. Solo el servicio de salida autorizado puede conectar con modelos o servicios externos.
5. **Inferencia.** Comprobar perfil, destinos y [retención efectiva de Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html) por región, proyecto y modelo. Proponer modo `none` como condición para texto de clientes. Verificar compatibilidad, registro de invocaciones, cachés y términos. Usar material ficticio para ensayar antes de habilitar una ruta. Ante incompatibilidad, mantener búsqueda local sin modelo externo. Sin cambio automático a perfil global ni a la API de desarrollo.

**Salida del proveedor.** Contenedores reproducibles, PostgreSQL estándar, adaptadores para objetos, identidad y modelos, migraciones aditivas y restauración probada en un entorno independiente. Si se aloja en Neon, medir la latencia entre proveedores y limitar conectividad. Revisar costes y transferencias antes de mover datos. «UE» describe una ubicación elegida. No implica procesamiento exclusivo en España.

## 25. Presupuesto de infraestructura y capacidad

**Estimaciones de diseño a 12/12/2026.** Cada proveedor factura en su moneda. Importes sin impuestos, sin cambio de divisa y sin compromisos de disponibilidad. Confirmar disponibilidad y cotización por centro. La ficha de servidores incluye avisos de falta de disponibilidad.

| Escenario | Referencia mensual | Qué queda fuera |
|---|---|---|
| Demo local | 0 € de nueva cuota de alojamiento si se aprovecha el Mac existente. | Electricidad, dominio, conectividad, modelos y trabajo. Sin disponibilidad comercial. |
| Piloto en Hetzner | En Núremberg (NBG1), CPX22 para la aplicación 19,99 €, CPX42 para la base 69,99 €, CPX32 para el taller 35,99 € y objetos 6,49 €. **132,46 €/mes**. En Helsinki (HEL1), el mismo conjunto suma 113,46 €. | Copia externa, monitorización, correo, direcciones IP, claves, modelos, alta disponibilidad y administración. |
| Piloto con Neon | Aplicación, taller y objetos en Núremberg **62,47 €**. Neon Launch a 1 CU continua y 80 GB, **105,38 USD**. | Historial de cambios, exceso de tráfico, restauración, soporte, conexiones entre proveedores y extras anteriores. |
| Portada en Vercel | Añadir **20 USD/mes** de Pro para un desarrollador con crédito incluido según plan. | Más puestos, consumo adicional e impuestos. Prescindible si sirve la portada el alojamiento europeo. |

Fuentes de tarifa · [Servidores](https://www.hetzner.com/cloud/regular-performance/) · [Objetos](https://www.hetzner.com/storage/object-storage/) · [Neon](https://neon.com/pricing) a 0,106 USD/CU·h × 730 h más 0,35 USD/GB·mes · [Vercel](https://vercel.com/pricing). [Dataverse por uso](https://learn.microsoft.com/en-us/power-platform/admin/pay-as-you-go-meters#dataverse-capacity-meter) publica ejemplos de 48 USD/GB·mes de base, 2,40 de archivo y 12 de registro sobre capacidad incluida. Licencia de acceso externo y tarifa española pendientes de oferta.

### Presupuesto de lanzamiento

Lo que tiene precio publicado y lo que hay que pedir. Sin impuestos.

| Concepto | Importe | Fuente o estado |
|---|---|---|
| Alojamiento del piloto | Opción C: 132,46 €/mes en Núremberg (113,46 en Helsinki). Opción A ≈ 350-450 USD/mes sin modelo, estimación que incluye Vercel y Sentry; falta valorarla solo con AWS | Tarifas de Hetzner (§25) y estimación del [dossier de plataformas](fuentes/2026-12-13-plataformas.md) |
| Modelo | ≈ 0,0018 € por caso en la medición de desarrollo; con Bedrock UE, un 10 % más | Prueba del sistema (§3) y spec del motor. No es el coste de un expediente |
| Cobro con tarjeta | 1,5 % + 0,25 € por cobro con tarjeta estándar del EEE | Tarifa publicada de Stripe |
| Marca | 127,88 € una clase en la OEPM (electrónica) | Tasa oficial |
| Dominio, correo y monitorización | Pocos euros al mes | Pedir oferta al elegir proveedor |
| Revisión legal y fiscal propia (D35) | Sin coste externo | Cerrada antes de cobrar y de admitir expedientes |
| Prueba de intrusión externa | Pedir presupuesto | Antes de admitir expedientes |
| ISO 27001 | Pedir presupuesto | Tras abrir la beta (§20) |
| Evaluación CASA de Google | 500-4.500 USD al año según un tercero | Solo si se lee Gmail con ámbitos restringidos |
| Firma electrónica | AutoFirma, sin coste; presupuesto del prestador cualificado solo si un piloto lo exige | Plan 6, D0-FIRMA |
| Cuentas de desarrollador de Apple y Google | Precio oficial por verificar | Plan 7, I0-TIENDAS; solo si se aprueba la app nativa |
| Verifactu como productor de software | Revisión propia (D35) y, si procede, adaptación | Plan 6, D0-VERIFACTU |
| Motor de expedientes (OCR y taller) | Incluido el servidor del taller en la opción C; el coste por página está por medir | Plan 3 |

**Dimensionado.** Este presupuesto y el margen de §10 se calcularon para el cotejo. Con la beta completa, el coste
variable suma OCR, análisis del motor, firma y evaluaciones de proveedores: se recalculará cuando el Plan 3 y el Plan 6
midan su coste por uso, antes de fijar los precios definitivos.

### Prueba antes de dimensionar

Los 528.210 vectores de T57 de 3.072 dimensiones requieren 6,49 GB solo en valores de 32 bits. [pgvector](https://neon.com/docs/extensions/pgvector) limita HNSW e IVFFlat a 2.000 dimensiones con `vector` y 4.000 con `halfvec`. Conservar originales, comparar candidatos en media precisión y reordenación completa contra búsqueda exacta. Medir RAM, índice, versiones, latencia, recuperación, tamaño de copia y tiempo de restauración. La estimación preliminar de 25–45 € no presupuestaba este despliegue separado.

## 26. Qué integraría y qué quitaría del lanzamiento

La beta incluye las integraciones de §5. La identidad de terceros, la importación y la escritura externa tienen permisos y riesgos diferentes: cada una se abre solo cuando cumple su condición.

| Orden | Capacidad | Decisión de producto |
|---|---|---|
| 1 | Word y PDF | Consolidar la descarga que ya existe, notas fijadas a versión, estilos del despacho y comparación al recibir cambios. Complemento de Word en la beta (§5). Lo publican Tirant, Harvey, Legora y Prudencia (§2). Su distribución pasa por AppSource y sus requisitos de validación; la certificación Microsoft 365 App Compliance, sin confirmar si es obligatoria. |
| 2 | Acceso y documentos | Mantener acceso propio. Validar Google y Microsoft en producción tras marca, dominio, privacidad y revisiones. Drive ha listado archivos de prueba. Verificar importación completa y OneDrive con datos ficticios. SharePoint empresarial también en la beta (§5). |
| 3 | Correo | Conservar .eml y adjuntos. Primero, `.eml` y Outlook por Graph; en Gmail, ningún ámbito restringido (así no hace falta CASA, §23). La sincronización por asunto con reglas entra solo si los pilotos la piden y el propietario aprueba la evaluación CASA (decisión de gasto). |
| 4 | Agenda y tareas | Agenda local, recordatorios y exportación ICS con plazos manuales. Crear eventos externos tras vista previa y aprobación. Mostrar conflictos si se mueve un evento. Tasks, To Do, Meet y Teams también en la beta (§5). |
| 5 | Otros sistemas | CSV con vista previa, deshacer importación y referencias al gestor. API documentada y servidor MCP en la beta (§5). Dataverse solo con patrocinio de un cliente y licencia comprobada. |

### Microsoft 365 y Google Workspace, servicio por servicio

Estado en la web según `web/INTEGRACIONES.md` (revisión `f6871cc`, ya en `main`). Todo con datos de prueba; nada en producción.

| Servicio | Estado en la web | Primero en la beta | Después, también en la beta | Requisito del proveedor |
|---|---|---|---|---|
| Entrar con Google o Microsoft | Identidad y sesión probadas en local | Sí, junto al acceso propio con MFA | SSO SAML u OIDC del despacho | Verificación de la app de Google y del editor en Microsoft Entra |
| Drive y OneDrive | Selector oficial abre y lista; apagado por defecto | Importar un archivo al asunto | SharePoint empresarial | Ámbito `drive.file`, sin acceso general |
| Gmail y Outlook | `.eml` disponible; lectura de un mensaje tras bandera | `.eml` | Elegir un mensaje y sus adjuntos | Gmail con ámbitos restringidos exige evaluación CASA anual (500-4.500 USD según un tercero, sin fuente oficial) |
| Calendario y Outlook | Agenda local; altas preparadas y apagadas | Exportación ICS | Alta y cambio con vista previa y aprobación | Ámbitos de calendario mínimos |
| Word | Descarga DOCX con notas y huella | Descarga | Complemento de Word | Publicación en AppSource y su validación |
| Google Docs y Word en OneDrive | Preparado, salidas apagadas | No | Crear el borrador en la cuenta del despacho | Permiso por archivo |
| Tasks, To Do, Meet y Teams | Preparados, salidas apagadas | No | Según la demanda de los pilotos | Ámbitos por servicio |

Los tokens van cifrados con AES-256-GCM por cuenta y servicio (11 pruebas). Microsoft exige retirar el permiso a mano en su portal; se explica en la pantalla de desconexión.

**Contrato de uso.** Por servicio, mostrar cuenta, permisos, último éxito, conflictos y desconexión. Solicitar lo mínimo al usar cada función, proteger autorizaciones, gestionar caducidad y explicar qué datos permanecen al desconectar. Un cambio de destinatario o versión exige nueva aprobación. Conservar recibo del proveedor sin texto confidencial. Evitar reenvíos si se desconoce el resultado.

**Fuera de la beta.** Solo el dictamen autónomo (§5); la presentación por LexNET llega después de la recepción homologada (D34). Para firma, justicia digital o sector público, revisión específica de eIDAS, condiciones de conexión, ENS y contratación aplicable.

## 27. Cómo conectar las piezas que ya existen

La prioridad de ingeniería es que la web y el núcleo hablen de la misma versión. Acordar los campos de entrada y salida sin importar el código interno del núcleo en la web. Completar una tarea de principio a fin antes de activar otro menú.

| Entrega | Qué falta y cómo comprobarlo |
|---|---|
| Artículo a fecha | Ampliar el proveedor de índice para devolver norma, bloque, pasaje, intervalo y marca de copia. El selector de texto aparece solo si existe proveedor. En pruebas, el artículo histórico sobrevive al copiar el enlace público sin incluir fechas privadas. |
| Cotejo reproducible | Ampliar el contrato de comprobación, hoy basado en documento y observaciones, con revisión, fecha, estados y motivo por hallazgo. Probar citas con elipsis, operadores y unidades. El núcleo exige al menos 25 caracteres y cuatro palabras por fragmento para acreditar literalidad. |
| Respuesta y coste | Versionar los eventos del chat (SSE) antes de añadir EUR-Lex y mantener compatibilidad con los folios BOE. Separar causas de abstención. Un importe ausente se muestra como desconocido. Conciliar las reservas con los cargos y los errores con la cuota comercial. |
| Suscripción | La configuración actual de la web limita consultas diarias por cuenta y puede descontar una petición interrumpida. Crear saldo mensual por despacho y un registro de devoluciones antes de prometer los límites del apartado 9. Mantener protección diaria independiente y explicarla. |
| Documentos y avisos | Verificar migración al repositorio único, historial de permisos y alertas generadas solo tras una sincronización completa. Conciliar trabajos y envíos al reiniciar. |

**Criterio de entrega.** Empezar por una prueba que falle y aplicar el cambio mínimo. Validar entradas con esquemas, contrastar con Postgres real aislado y comprobar teclado, móvil, errores y permisos. Conservar código y configuración medidos, informes sin sobrescribir y una vía para volver a la versión anterior.

**Referencias.** En la web, `web/config/indice.ts`, `web/lib/nucleo/contratos.ts` y `web/config/planes.ts`. En el núcleo, [literalidad](../../src/core/quotes.ts), [auditoría](../../src/core/audit.ts) y [evaluador](../../eval/judge.ts).

## 28. Orden de trabajo hasta la beta

**Sin fechas, y todo en local hasta la puerta remota.** El ritmo lo marca la programación. El orden lo fijan las dependencias: nada empieza antes de que la pieza de la que depende pase su condición. El orden, el carril y el estado de cada tarjeta están solo en la [tabla de tarjetas](../PLANES.md#tarjetas-orden-carril-y-estado); esta tabla agrupa el trabajo por etapas y fija sus condiciones de salida. Los bloques sin dependencia mutua van en paralelo, con encargos de archivos disjuntos. Una fecha nunca autoriza el paso a datos reales.

| Etapa | Trabajo | Condición de salida |
|---|---|---|
| 0 · Decisiones y verificaciones | Segmento, marca y dominio; alojamiento (§23); presupuestos de prueba de intrusión e ISO; cuentas de las tiendas. Fase 0 del motor y de cada plan nuevo: licencias, proveedores, costes y requisitos externos | Decisiones registradas y verificaciones [X] resueltas |
| 1 · Base común | Base de verificación aislada (T67), verificación por rutas (H02) y carriles (H04) | Verificación completa en su tiempo habitual |
| 2 · Fuentes | v1.2 ciega, comprobador de escritos, aviso de reforma, EUR-Lex, doctrina y convenios; contratos entre web y núcleo, en cuanto su productor (índice con versión) los define | Condiciones de §5 y §12; contratos con su consumo probado en la web |
| 2 · Garantías | Fase G del motor: aislamiento, MFA, claves, salida única, registro y borrado | Revisión independiente conforme |
| 3 · Expediente | Motor, fases 1 a 4: custodia, lectura, seudonimización, análisis, revisión tabular, cronología y borrador de dictamen | Baterías del motor (§14) |
| 3 · Despacho | Agenda y cómputo, LexNET, clientes y conflictos, horas, facturación, firma y portal | Condiciones de §5 |
| 3 · Integraciones | Word, correo, nube, API y MCP, aplicación instalable | Condiciones de §5 en local; los requisitos del proveedor (§26), como la publicación en AppSource, tras la puerta remota |
| 3 · Web y empresa | Web pública (§8), textos legales, contratos, EIPD, centro de confianza y cobro (incluido el saldo mensual por despacho) | Revisión legal propia cerrada (D35) |
| 4 · Ensayo general en local | Pilotos con material ficticio (§11), carga, restauración y baja completa en el Mac | Garantías de §29 que se pueden probar en local |
| 4 bis · Puerta remota | Visto bueno del propietario para pasar de local a remoto: despliegue en la opción C, dominio, marca, cobro y entrada de Google y Microsoft en producción; ensayo en destino (carga en el alojamiento, restauración) y prueba de intrusión | Visto bueno registrado y ensayo en destino superado |
| 5 · Beta | Fase 5 del motor (entorno europeo, acuerdos, restauración) y apertura a los despachos piloto de todas las funciones que cumplen su condición | Contratación, cobro y soporte listos. Sin fase 5, ningún expediente real |

Los pilotos ven cada parte en cuanto cumple su condición, sin esperar a la etapa 5, siempre con material ficticio hasta el ensayo general.

**Decisión al terminar.** Continuar si el trabajo se repite, tres despachos pagan cuando sea posible cobrar y el margen es defendible. Si la venta no puede abrirse, registrar intención de pago por separado. Si falta jurisprudencia en la mayoría de tareas, reconsiderar el segmento o priorizar licencias. Si predominan fallos de lectura, invertir en cobertura documental antes de probar nuevos modelos.

El chat general, el comprobador y el motor requieren validaciones distintas. Un módulo sin medir permanece oculto aunque otro se pueda vender.

## 29. Control de lanzamiento y trazabilidad

**Quién firma la salida.** El propietario decide nombre, dominio, presupuesto, planes y proveedor. La revisión legal y fiscal es propia (D35): fuentes oficiales, contraste con Codex y el advisor, declarada como tal. Ingeniería aporta resultados reproducibles y administración de sistemas. Un revisor independiente comprueba las garantías, y la revisión propia (D35), declarada como tal, cubre lo que exige criterio jurídico.

| Antes de | Evidencia mínima a conservar |
|---|---|
| Publicar | Identidad, derechos y atribuciones, textos legales revisados, accesibilidad, inventario de cookies, ejemplo reproducible y coberturas exactas. |
| Admitir expedientes o conectar servicios reales del despacho | Contratos y subencargos, EIPD, clasificación de IA, ubicación y retención verificadas, controles de los apartados 20 a 22, salida autorizada, restauración, revocación y baja ensayadas. Revisión sectorial de ENS, NIS2 y otras obligaciones si cambia el cliente o la actividad. |
| Cobrar | Oferta validada, sistema fiscal, prueba de factura y abono, cuotas comerciales, cancelación, soporte, seguros evaluados y coste por cuenta medido. |
| Ampliar funciones | Medición propia, revisión de fuentes, cambio contractual si procede, responsable, criterio de retirada y comunicación de incidentes. |

### Lista de lanzamiento por áreas

Estado a 13/12/2026. «Hecho» solo con evidencia citada; el resto es trabajo pendiente.

**Sin jurista externo hoy.** Avanza sin contratar a nadie: borradores de condiciones, privacidad y encargo a partir de las guías de la AEPD, registro de actividades, EIPD de referencia, evaluación «no alto riesgo», página de seguridad y pruebas internas. La revisión legal y fiscal también es propia por decisión del propietario (D35): se cierra antes de cobrar o de admitir expedientes y se declara como revisión propia, no como dictamen; el riesgo de no tener asesoría lo asume el propietario. Siguen exigiendo gasto la prueba de intrusión y la ISO 27001, que no pueden sustituirse con trabajo propio.

| Área | Hecho | Falta para la beta profesional | Quién decide |
|---|---|---|---|
| Empresa y marca | Nombre provisional | Forma jurídica, alta fiscal, dominio, búsqueda de anterioridades y registro en la OEPM (§18), seguros | Propietario |
| Legal y contratos | Mapa de diligencia (§15 a §19) | Condiciones solo para profesionales, encargo del art. 28, lista de subencargados, aviso legal, privacidad, cookies, evaluación «no alto riesgo» por escrito, lectura de la Circular 3/2026 | Propietario, revisión propia (D35) |
| Protección de datos | Diseño de roles y retención (§16 y §22) | Registro de actividades, EIPD de referencia, canal de derechos, ensayo de brecha en 72 h | Propietario, revisión propia (D35) |
| Seguridad | Aislamiento diseñado, tokens cifrados en la web | Controles de §20 probados, página de seguridad, prueba de intrusión externa, MFA obligatorio | Ingeniería y revisor independiente |
| Infraestructura | Demo local | Opción C de §23 (decidida) contratada tras el visto bueno, copias y restauración ensayadas, monitorización y secretos | Propietario |
| Corpus | 12.504 normas del BOE, sincronización diaria a las 12:00 | Recarga histórica, 28 fichas solo con texto futuro y 40 sin versiones en la copia (#0013), disposiciones ausentes (#0015), EUR-Lex | Ingeniería |
| Chat | Medido en desarrollo (§3) | v1.2 ciega sellada y superada, verificador sin salidas inválidas (#0009) | Ingeniería con el prerregistro |
| Comprobador de escritos | Diseño (§6) | Batería de 100 escritos y 500 referencias, cero coincidencias falsas observadas | Ingeniería |
| Workspace | Web (en `main`) con asuntos, archivos, versiones y Word | Beta de §5 conectada al núcleo (§27) | Producto |
| Integraciones | Google Drive listado con archivos de prueba, tokens cifrados | Validación de Google y Microsoft en producción; complemento de Word y el resto de §5 | Producto |
| Web pública | Demo grabada, método, comparador | Medición pública, centro de confianza, precios, textos legales revisados, accesibilidad WCAG 2.2 AA | Propietario y producto |
| Precios y cobro | Propuesta (§9) | Saldo mensual por despacho, Stripe, emisor de facturas adaptado, prueba de factura y abono | Propietario |
| Soporte y operación | — | Responsable y sustituto, horario, vía urgente, circuito de error jurídico grave (§21) | Propietario |
| Captación | Plan de diez pilotos (§11) | Cinco conversaciones agendadas, materiales ficticios, tres recursos útiles | Propietario |
| Métricas | Prerregistro y evaluador | Contadores anónimos de §11 y tablero semanal sin contenido de clientes | Ingeniería |

### Trabajo técnico que sigue abierto

Resolver #0009 sin registrar contenido privado y alinear límites de contexto de chat y evaluación. T63 (Stryker incremental, con la calibración de `costeMB` pendiente) y T67 (base de verificación aislada, #0012) ya están integrados; queda calibrar `costeMB`, limpiar los esquemas huérfanos (#0011), cerrar T57B antes de incorporar vectores y auditar decisiones según D33. Conservar ensayos prerregistrados, etiquetas y recibos. El [límite D3](../DECISIONES.md) de 50 € para la API de Claude no cambia con la previsión de 200 USD/mes para Claude y 100 USD/mes para OpenAI.

### Fuentes del plan único

La relación entre todos los planes y su estado está en el [mapa de planes](../PLANES.md). Integra [plan operativo](../../.projectmem/plan.md), [núcleo BOE](../superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md), [motor de expedientes](../superpowers/plans/2026-12-12-motor-expedientes.md) y el plan de empresa de esta ruta, versión inicial `e17e590`. Los anexos técnicos conservan el detalle de tareas y pruebas. Corte revisado en `main` · `3fa4a36` y `codex/web-workspace` · `37a7e8e` (la rama se fusionó después, `daf9142`). La versión 3 añade los dossieres de [competencia incumbente](fuentes/2026-12-13-competencia-incumbentes.md), [nativos y gestores](fuentes/2026-12-13-competencia-nativos.md), [marco legal](fuentes/2026-12-13-marco-legal.md) y [plataformas](fuentes/2026-12-13-plataformas.md), consultados el 13/12/2026 con corte en `main` · `d3f0cec`. Las fuentes externas de la versión 2 se consultaron el 12/12/2026. Volver a comprobar legislación, precios, regiones, permisos y términos antes de contratar o publicar.
