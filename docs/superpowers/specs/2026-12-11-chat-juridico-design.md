# Chat jurídico español — Documento de diseño (v1)

Fecha: 2026-12-11 · Estado: aprobado por el propietario (D5) e implementado por el Plan 1 (`superpowers/plans/2026-12-11-chat-juridico-v1-nucleo-boe.md`).
Nota del 13/12/2026, sin cambiar el diseño: la búsqueda pasó del BOE en directo a la copia local en Postgres; el BOE se
usa solo para sincronizar. Lo continúan el Plan 2 y el Plan 4 (`docs/PLANES.md`).

## 1. Intención y porqué

Un chat de pago por suscripción, al estilo ChatGPT. Para cada pregunta consulta en directo fuentes jurídicas
oficiales españolas y europeas, comprueba que el texto está vigente y responde con citas literales y enlaces
verificables. Si no encuentra evidencia suficiente, no responde.

El valor comercial está en la **fiabilidad verificable**: cada afirmación lleva detrás un artículo que existe,
en la versión vigente en la fecha que importa y citado al pie de la letra. Inventar una cita es el peor fallo
posible.

**Público (decisión mía, no confirmada):** profesionales, como abogados, asesores fiscales y gestorías. Por eso
el tono es técnico, se cita norma y artículo exactos, se incluyen consultas de la DGT, y no responder cuando falta
evidencia se ve como una ventaja.

**Objetivo final (propietario, 2026-12-12):** «que nuestro chat sea capaz de recibir un expediente completo sobre un
caso y poder procesarlo todo, extraer los datos importantes, y cruzarlos para poder sacar un veredicto… bajo aviso de
que la IA puede cometer errores, cotejar siempre los resultados, se comporte como un abogado». El chat de hoy es el
primer paso de ese motor. Lo que exige más adelante, sobre la misma base verificable:

- ingerir expedientes completos (varios documentos y PDF largos, p. ej. sentencias de 100 páginas) y convertirlos en
  bloques con su fuente;
- seleccionar los pasajes relevantes dentro de documentos grandes, sin enviarlos enteros al modelo;
- extraer los hechos y datos de cada documento con su cita literal, y cruzarlos entre documentos y con la norma;
- razonar como un abogado hasta una valoración, con cada conclusión citada y verificable, y abstenerse donde falte
  evidencia;
- avisar siempre de que la IA puede equivocarse y de que el resultado se coteja.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos v1**
- Web de chat con conversaciones. Se muestra en directo el progreso; la respuesta aparece cuando ha pasado la auditoría (ver §5.1 paso 6).
- Búsqueda en directo en el BOE (legislación consolidada) y en EUR-Lex. La DGT y el TC entran solo si se cumple lo que dice la §6.4.
- Cada cita se audita con código determinista: la norma existe, el artículo existe, el texto citado es literal y la versión es la vigente en la fecha de referencia.
- No responder (abstención) cuando no hay evidencia, mostrando lo que se buscó.
- Caché persistente en Postgres de las fuentes ya verificadas.
- Elegir el proveedor del LLM en una línea de configuración: Claude Haiku 5.5 por la API de Anthropic, en desarrollo y en producción.

**No objetivos v1**
- CENDOJ y jurisprudencia del Tribunal Supremo y otros tribunales, porque el uso comercial exige un acuerdo con el CGPJ.
- Normativa autonómica y local, salvo la que esté en el BOE consolidado.
- Redactar escritos o contratos y subir documentos del usuario.
- Apps móviles.

**Anti-objetivos (aunque funcione, sería un fracaso)**
- Una cita que no aparezca literalmente en la fuente.
- Citar una versión derogada o no vigente como si estuviera vigente.
- Responder con seguridad sin fuente.
- Saltar un 403, un CAPTCHA o robots.txt, o superar los límites de uso de una fuente.
- Gasto en desarrollo por encima de lo autorizado. Todo el gasto con Haiku, también el del desarrollo, cuenta en el **tope de gasto fijado por el propietario (D3)**. Ese tope se hace cumplir en código: un contador de tokens y coste, guardado en Postgres, que bloquea las llamadas a Anthropic al llegar al tope.

## 3. Restricciones

- El desarrollo corre en el MacBook (M5 Pro, 24 GB) y llama a la API de Anthropic, dentro del tope de gasto (D3).
- El LLM, en desarrollo y en producción, es Claude Haiku 5.5 (`claude-haiku-5-5`) por la API de pago de Anthropic, con una API key de la Console. Se permiten modelos locales para embeddings, reordenado o un LLM local si una medición
  real demuestra que sirven (D12).
- **Licencia de las fuentes:** solo se usan fuentes reutilizables comercialmente. Las condiciones de reutilización del BOE se aceptan al usar su API.
- **Postgres en desarrollo:** Docker está parado. La recomendación es arrancar Docker (Postgres en un contenedor, con `docker compose`), con Postgres nativo de Homebrew como alternativa. Lo decide quien construya.
- Se trabaja en español, con TDD y commits pequeños. Antes de escribir código contra una API se verifica su documentación actual.

## 4. Enfoques considerados

| | Enfoque | Pros | Contras |
|---|---|---|---|
| A | n8n + Next.js | Flujos visuales | Riesgo de la Sustainable Use License en un producto de pago, poco testeable, dos sistemas |
| **B** | **Todo en TypeScript + Next.js** | TDD real sobre la lógica crítica, sin riesgo de licencia, un solo despliegue | Sin editor visual |
| C | n8n ahora y migrar después | Arranque rápido | Se construye dos veces y la lógica crítica queda sin tests |

**Elegido: B** (decisión del usuario, 2026-12-11). El valor está en el código determinista de vigencia,
auditoría de citas y caché, y ese código tiene que estar probado.

## 5. Arquitectura

Una sola aplicación Next.js (App Router) en TypeScript. Las capas:

```
web (UI de chat, streaming)
  └─ api/chat  →  orquestador (pipeline fijo, sin agentes)
                    1. LLM: clasificar + plan de búsqueda (JSON validado)
                    2. conectores de fuentes (deterministas) → evidencia
                    3. resolver vigencia / versión en fecha (puro)
                    4. LLM: redactar con la evidencia, citas marcadas
                    5. auditor de citas (puro) → aprobar / quitar / abstenerse
                  ├─ proveedor LLM (interfaz; Anthropic | falso para tests)
                  └─ caché (Postgres)
```

### 5.1 Pipeline de una pregunta

1. **Clasificar y planificar (LLM #1, salida JSON).** Recibe la pregunta, la fecha de hoy y los últimos turnos de la conversación (hasta 6 mensajes, recortados). Si la pregunta es una repregunta («¿y si es local de negocio?»), la reescribe como pregunta autónoma y hereda la fecha de referencia anterior salvo que se indique otra. La evidencia se vuelve a obtener (barata gracias a la caché); no se arrastra la evidencia de turnos anteriores al LLM #2. Devuelve, validado con un esquema (zod): el ámbito (`fiscal|civil|laboral|administrativo|ue|...`), la **fecha de referencia** (la que indica la pregunta o, si no indica ninguna, hoy), las normas candidatas si se nombran (por ejemplo «LAU», «Ley 29/1994»), y de 1 a 5 búsquedas con sus términos y la fuente a la que van. Si el JSON no es válido se reintenta una vez; si vuelve a fallar se aplica una búsqueda por defecto con la pregunta literal.
2. **Buscar (determinista).** Cada búsqueda va a su conector. Los resultados son normas candidatas. Luego se obtienen los bloques o artículos relevantes. Antes de ir a la red se mira la caché.
3. **Vigencia (función pura).** Para cada bloque se elige la versión cuya `fecha_vigencia` sea igual o anterior a la fecha de referencia y que no esté superada por otra versión posterior también anterior a esa fecha. Si la norma tiene `vigencia_agotada = S` o está derogada en esa fecha, se marca como tal.
4. **Redactar (LLM #2).** Recibe solo la evidencia numerada `[E1]…[En]`, con su texto literal, la norma, el artículo, la versión y la URL. Debe citar con marcadores `[E3]` y con citas literales entre comillas. No puede usar conocimiento que no esté en la evidencia. Si la evidencia no basta, debe decirlo.
5. **Auditar (función pura).** Unidad de auditoría: la **frase**. Toda frase con contenido jurídico lleva al menos un `[Ex]` (el LLM #2 lo sabe por su instrucción de sistema). Una frase sin marcador, o cuyo único marcador falla, se **quita entera**. Las cifras con unidad («cinco años», «30 días») deben aparecer en el texto de alguna evidencia citada; si no, la línea se quita (idea de corpushonduras). La unidad es la línea: el redactor escribe una afirmación por línea. El umbral del 30 % se calcula sobre las frases con contenido jurídico. Además, Para cada cita se comprueba que el `[Ex]` existe, que el texto entre comillas aparece literalmente en Ex tras la normalización (§5.3) y que la versión es la vigente en la fecha de referencia. Una cita que falla se quita. Si tras quitar las citas fallidas no queda ninguna que respalde la respuesta, o fallan más del 30 % (umbral configurable), la respuesta pasa a ser una **abstención**.
6. Se envía la respuesta al usuario en streaming **solo cuando ha pasado la auditoría**. Mientras tanto se va mostrando el progreso («buscando en BOE…», «verificando 4 citas…»). Así nunca se muestra texto sin auditar.

Total: 2 llamadas al LLM. Una tercera llamada opcional (reformular la búsqueda si no aparece nada) queda a criterio de quien construya, con un máximo de 3.

### 5.2 Abstención

Una abstención no es un error vacío. Muestra:
- que no hay evidencia suficiente;
- qué se buscó y en qué fuentes;
- las normas candidatas encontradas, con enlace, aunque no se hayan citado.

**Avisos obligatorios en cada respuesta:**
- La consolidación del BOE solo refleja modificaciones y derogaciones **expresas** y tarda de 1 a 3 días en aplicar una modificación publicada. Cada cita muestra la fecha de su última actualización consolidada.
- El texto consolidado es informativo. Para fines jurídicos vale el texto del diario oficial.
- La herramienta no sustituye el asesoramiento profesional.

### 5.3 Normalización para la cita literal

Antes de comparar se aplica lo mismo a la cita y a la fuente: Unicode NFC, espacios en blanco colapsados a uno solo,
comillas tipográficas convertidas en rectas, guiones (– — ‐) convertidos en «-», y eliminación de las etiquetas
HTML/XML. **No** se ignoran mayúsculas, tildes ni puntuación interna: eso cambiaría el texto. Se permite la elipsis
«[…]» o «...», que divide la cita en fragmentos; cada fragmento debe aparecer en orden.

**Longitud mínima** (tomada de corpushonduras, `analisis_validacion.py:17-18`): cada fragmento debe tener al menos **25 caracteres y 4 palabras**. Una cita corta encaja con casi cualquier texto y no prueba nada. Si es más corta, no cuenta como cita literal: la frase sigue necesitando un `[Ex]` válido.

**Normalización del número de artículo** (de `tabla_citas.py:21-24`): «art. 9», «artículo 09» y «Art 9» se reducen a `9`; «4 bis» y «4bis» a `4-bis`. El número citado debe corresponder a un bloque que exista en la norma.

**Una cita correcta no tapa otra errónea** (`cita.py:21`): una referencia a una norma o artículo que no está en la evidencia se marca como errónea aunque otras citas sean correctas.

### 5.4 Abstracción del proveedor LLM

Una interfaz `LlmProvider { completeJson(schema, msgs), streamText(msgs) }` con una implementación real:
`AnthropicProvider` (SDK oficial). Se configura con `LLM_PROVIDER=anthropic` y `LLM_MODEL=claude-haiku-5-5`. Las pruebas usan un proveedor
falso que devuelve respuestas predefinidas.

**Modelo (D9, propietario, 2026-12-11):** Haiku 5.5 redacta. Sonnet 5.5 como *advisor* dentro de la misma
llamada está apagado por defecto (`ANTHROPIC_ADVISOR_MAX_USES=0`); solo se enciende con decisión expresa y con
tope de usos y de gasto propios. Hay dos llamadas nuestras al LLM; las consultas internas del advisor, si se encendieran, cuentan en el tope de gasto. Se usan además
caché de prompts, salida estructurada para el plan, Batches para el evaluador y Workbench para afinar
prompts. Detalle: `docs/conocimiento/paginas/plataforma-claude.md`.

## 6. Fuentes (verificado el 2026-12-11)

### 6.1 BOE — legislación consolidada (núcleo de la v1)
- API REST `https://www.boe.es/datosabiertos/api/legislacion-consolidada`. Documentación: `APIconsolidada.pdf`.
- **Búsqueda:** el parámetro `query` acepta JSON con `query_string` sobre los campos `titulo`, `texto` (todo el texto de la norma), `materia@codigo` y otros, más `range` por fechas. Probado en directo: `titulo:arrendamientos` devuelve la LAU (`BOE-A-1994-26003`) con `fecha_vigencia`, `vigencia_agotada`, `estado_consolidacion` y `url_eli`, en JSON.
- **Texto:** `/id/{id}/texto/indice` da la lista de bloques; `/id/{id}/texto/bloque/{id_bloque}` da todas las versiones del bloque con `fecha_publicacion` y `fecha_vigencia`. Probado: el artículo 9 de la LAU. **Ese endpoint solo responde en XML** (`Accept: application/xml`); en JSON da error 400.
- robots.txt del BOE: solo prohíbe algunas variantes de idioma de páginas HTML, no la API.
- Límite: la consolidación solo refleja cambios expresos y tiene un retraso de 1 a 3 días (ver §5.2).

### 6.2 EUR-Lex — CELLAR SPARQL
- Endpoint `https://publications.europa.eu/webapi/rdf/sparql`, sin registro. Probado: buscar el CELEX `32016R0679` (RGPD) devuelve su recurso CELLAR.
- **Pendiente de verificar al planificar:** cómo buscar por texto o tema (SPARQL busca sobre metadatos, no sobre el texto completo) y cómo obtener el texto de un artículo en español (por la negociación de contenido de CELLAR, en formato XHTML/Formex). Si no hay búsqueda por texto, el LLM #1 propone CELEX o títulos y SPARQL los resuelve. El servicio SOAP de EUR-Lex (con registro gratuito) queda como alternativa si hace falta buscar por texto.
- **Actualización 2026-12-11:** el usuario ha aprobado el servicio SOAP y tiene cuenta en EU Login (alta del servicio web en curso). Según la ayuda de EUR-Lex, el servicio web admite las mismas consultas que la búsqueda experta, **incluida la búsqueda en texto completo**, y devuelve XML. No descarga documentos: el texto se obtiene por la API REST de CELLAR o por enlaces estables. Diseño: SOAP para buscar y CELLAR para obtener el texto. Las credenciales van en `.env`, nunca en el repositorio.
- La vigencia en la UE: v1 usa las versiones consolidadas de EUR-Lex cuando existan; si no, el acto original, marcado así.

### 6.3 Caché
- En Postgres. La clave es `(fuente, id_norma, id_bloque)`, con todas las versiones del bloque y `fecha_actualizacion` de la fuente.
- La caché se renueva si la `fecha_actualizacion` de la ficha de la norma es posterior a la guardada, con un TTL de 24 h para la comprobación de la ficha. Las versiones antiguas son inmutables y no caducan.
- También se guardan en caché los resultados de búsqueda, con un TTL corto (configurable, 24 h).
- Guardar es idempotente: repetirlo deja el mismo estado.

### 6.4 DGT y Tribunal Constitucional (revisado con Firecrawl local, 2026-12-11)

**Base jurídica común (texto vigente obtenido de la API del BOE):**
- TRLPI (`BOE-A-1996-8930`), art. 13: «No son objeto de propiedad intelectual las disposiciones legales o reglamentarias […], las resoluciones de los órganos jurisdiccionales y los actos, acuerdos, deliberaciones y dictámenes de los organismos públicos». Ni las sentencias del TC ni las contestaciones de la DGT tienen derechos de autor que impidan reproducirlas.
- Ley 37/2007 de reutilización (`BOE-A-2007-19814`):
  - art. 4.1: los documentos deben poder reutilizarse «para fines comerciales o no comerciales»;
  - art. 8: condiciones generales: no alterar el contenido, no desnaturalizar el sentido, citar la fuente, mencionar la fecha de la última actualización y, si hay datos personales disociados, no revertir esa disociación.

**DGT.** Las consultas están en el catálogo de datos.gob.es, que da como condiciones de uso `petete.tributos.hacienda.gob.es/consultas/avisoLegal.vm` y una actualización mensual. Ese aviso legal solo describe el carácter vinculante de las consultas (arts. 85, 86 y 89 de la LGT) y **no impone condiciones de reutilización**. El aviso general de hacienda.gob.es estaba en mantenimiento cuando lo consulté. Conclusión (lectura mía, no un dictamen): la DGT es un órgano de la Administración General del Estado, así que se aplica el régimen general de la Ley 37/2007, y la **reutilización comercial está permitida** con las condiciones del art. 8. **Entra en la v1**, con estas obligaciones en el diseño:
  - cita literal sin alterar;
  - enlace a la consulta y su número (p. ej. V0536-23);
  - fecha de la consulta;
  - no intentar reidentificar a los consultantes, cuyos datos ya vienen disociados;
  - advertir de que el efecto vinculante es para la Administración respecto del consultante (art. 89 LGT).

  Técnica: no hay API; se lee el HTML de petete respetando su robots.txt (`/consultas/robots.txt` no da reglas), con una petición cada 2 s y caché permanente, porque las consultas no cambian.

**TC.** El TC no es una Administración: el art. 2 de la Ley 37/2007 no lo menciona, así que esa ley seguramente no se le aplica directamente (inferencia mía). No he encontrado un aviso legal suyo sobre reutilización. Pero sus sentencias **se publican en el BOE** (p. ej. `BOE-A-2023-8217`, STC 10/2023), y el art. 13 del TRLPI las deja sin derechos de autor. Decisión: el TC **entra en la v1 a través del BOE**, con las condiciones de reutilización del BOE, y no se lee `hj.tribunalconstitucional.es`.

**Aviso:** esto es una lectura documentada, no asesoramiento. Antes de abrir el servicio al público conviene que un abogado lo confirme.
- Orden de implementación: BOE → EUR-Lex → TC (vía BOE) → DGT.

## 7. Datos (Postgres)

- `conversations(id, created_at, title)` y `messages(id, conversation_id, role, content, created_at, audit jsonb)`.
- `source_docs(source, doc_id, metadata jsonb, fetched_at, source_updated_at)`.
- `source_blocks(source, doc_id, block_id, versions jsonb, fetched_at)`.
- `search_cache(source, query_hash, results jsonb, expires_at)`.
- `audit` en cada mensaje: la evidencia usada, las citas aprobadas y rechazadas con el motivo, y si hubo abstención. Sirve para poder explicar cualquier respuesta.

**Despliegue y cuentas (decisión del usuario, 2026-12-11):** la v1 se queda **en local**. No tiene cuentas ni pagos. Es una sola persona en local
y las conversaciones no tienen dueño. La tabla `messages` se diseña para añadir `user_id` después sin rehacer nada.
Las cuentas y el pago (por ejemplo Stripe) son el siguiente proyecto, antes de abrir el servicio al público.

## 8. Interfaz

```
┌──────────────┬──────────────────────────────────────────┐
│ Conversac.   │  P: ¿Plazo mínimo de un alquiler de      │
│ + Nueva      │     vivienda firmado en 2024?            │
│ · Alquiler…  │                                          │
│ · IVA …      │  ⟳ buscando en BOE · verificando 3 citas │
│              │                                          │
│              │  R: … cinco años … «Si ésta fuera        │
│              │     inferior a cinco años…» [1]          │
│              │                                          │
│              │  Fuentes                                 │
│              │  [1] Ley 29/1994 (LAU), art. 9 · versión │
│              │      vigente a 01/03/2024 · BOE ↗        │
│              │  ⚠ Texto consolidado informativo…        │
│              ├──────────────────────────────────────────┤
│              │  [ Escribe tu consulta…            ] ⏎   │
└──────────────┴──────────────────────────────────────────┘
```
Al pulsar una cita se ve el texto literal de esa versión y el enlace a la fuente oficial (ELI o URL del BOE).

## 9. Pruebas

- Unitarias (Vitest) sobre las funciones puras: elegir la versión vigente en una fecha, normalizar y auditar citas, parsear las respuestas del BOE (con XML/JSON reales guardados como fixtures) y la lógica de la caché.
- Integración: el pipeline completo con el LLM falso y conectores que leen fixtures. Casos: respuesta correcta, cita inventada que se quita, abstención y versión derogada.
- Pruebas contra las APIs reales: aparte, marcadas y fuera de la suite por defecto, para no castigar a las fuentes.
- **«Abogado determinista» (evaluador, decisión del usuario).** Lo que se reutiliza de corpushonduras: las ideas, no el código, porque allí es Python y aquí TypeScript, y aquella normalización quita tildes y mayúsculas, lo que va contra §5.3.
  - **Esquema de cada caso** (JSONL, basado en `00_CONTROL/evaluacion/preguntas_F1-3.jsonl`): `id`, `version_esquema`, `tipo` (`LITERAL | SIN_RESPUESTA | PREMISA_FALSA | VARIOS_TURNOS | DEROGADO | TEMPORAL`), `pregunta`, `fecha_referencia`, `respuesta_oro{texto, abstencion_esperada, premisa_falsa}`, `citas_esperadas[{norma_id, articulo, version_fecha_vigencia, fragmento_literal}]` y `terminos_clave[]`.
  - **Ejes puntuados**: citas esperadas presentes, literalidad, versión correcta en la fecha y abstención correcta. Las abstenciones se cuentan aparte: no suman como acierto ni como falso positivo.
  - **Fallos bloqueantes (P0)**, que ninguna puntuación compensa: una cita inventada o que no respalda la frase, afirmar que algo está vigente cuando no lo está en esa fecha, y una norma de otra jurisdicción presentada como española.
  - **Validar el propio juez**: cada caso lleva una respuesta de oro (debe aprobar) y una corrupta (debe suspender). Si no se comportan así, el caso se rechaza. Además hay **casos canario** imposibles: si alguno aprueba, la ejecución entera no vale.
  - **Criterios de aprobado (B5, fijados el 2026-12-11, antes de ver ningún resultado)**. La v1 aprueba solo si se cumplen los dos sobre una batería de **≥ 100 casos** (sin contar los canarios):
    1. **≥ 95 % de citas correctas.** Se cuentan todas las citas `[En]` de las respuestas que no se abstienen. Una cita es correcta si cumple tres cosas: la norma y el bloque citados existen en la evidencia, el fragmento pasa `verifyQuote` contra la versión citada, y esa versión es la vigente en `fecha_referencia`. Tasa = correctas / emitidas.
    2. **0 normas derogadas presentadas como vigentes**: ningún caso con el P0 `vigencia_falsa`.
    Si no se cumplen, la v1 no se abre a nadie. No se bajan los umbrales después de medir: un cambio de umbral es una batería nueva.
  - **Prerregistro**: los umbrales y la batería se congelan con su sha256 antes de medir. No se comparan baterías distintas; un cambio de batería es una versión nueva (v1.1).
  - **Origen de los casos**: el texto real de la fuente (fixture del BOE o de EUR-Lex), nunca el índice propio, para no medir en círculo.
  - Lo que sigue a continuación es la definición original del evaluador: Es un conjunto de preguntas (≥ 100 desde B5; al principio se pensó en unas 20) en las que la respuesta correcta se define **por el texto de la fuente**, no por el criterio de una persona. Cada caso indica: la pregunta, la fecha de referencia, la norma y los artículos que deben citarse, los fragmentos literales que deben aparecer (o los términos clave, como «cinco años») y si lo correcto es abstenerse. Un verificador en código puro puntúa cada respuesta en cuatro cosas: cita lo esperado, las citas son literales, la versión es la correcta y se abstiene cuando debe. Los casos se crean a partir del texto real del BOE o de EUR-Lex (fixture guardado). Sirve para medir Haiku (dentro del tope de 5 €) y como prueba de regresión.
- Lección de corpushonduras: que un artículo aparezca en el texto consolidado no prueba que esté vigente. Por eso la batería incluye casos `DEROGADO` y `TEMPORAL`, además de casos de fe de erratas y de inconstitucionalidad cuando los haya.
- Límite del abogado determinista: comprueba que la respuesta **se ajusta al texto** citado, no que la interpretación jurídica sea correcta. No sustituye la revisión humana antes de abrir el servicio al público.

## 10. Lo que decidió el usuario

- Producto: chat de suscripción; la v1 es solo la web.
- Claude Haiku 5.5 por la API, en desarrollo y en producción (D9); modelos locales permitidos si una medición real
  demuestra que sirven (D12).
- Fuentes de la v1: BOE, EUR-Lex, DGT y TC; CENDOJ fuera.
- 2 o 3 llamadas al LLM; todo lo demás, con código determinista.
- Orquestación B: todo en TypeScript con Next.js.
- La v1 se queda en local, sin desplegar.
- Se autoriza gastar en Haiku para la evaluación, dentro del tope de gasto (D3).
- La validación se hace con un «abogado determinista» que contrasta las respuestas con el texto de la fuente (§9).
- EUR-Lex: servicio SOAP. El alta está enviada y pendiente de aprobación del administrador.
- TDD, commits pequeños, verificar las APIs antes de usarlas, y respetar robots.txt y los límites de uso.

## 11. Decisiones mías (por confirmar)

1. Público: profesionales.
2. La respuesta solo se muestra después de la auditoría (no se envía texto a medias); el streaming es del progreso.
3. Umbral de abstención: más del 30 % de citas fallidas o ninguna cita válida.
4. La auditoría se hace por frases y las frases sin evidencia válida se quitan (§5.1).
5. Las repreguntas se reescriben como preguntas autónomas a partir del historial reciente (§5.1).
6. DGT y TC entran en la v1 según la lectura documentada de §6.4: el TC vía BOE y la DGT por su HTML con las condiciones del art. 8 de la Ley 37/2007.
7. Postgres en Docker en desarrollo (en esta máquina, colima).

## 12. A criterio de quien construya

La estructura de carpetas, el ORM o el cliente SQL, la librería de UI, el parser de XML, el reintento del LLM #1,
una tercera llamada opcional al LLM, los TTL concretos y cómo hacer la evaluación.
