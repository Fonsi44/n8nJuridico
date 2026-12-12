# Plan de empresa del workspace jurídico verificable (nombre provisional: «Cotejo»)

Versión 1, 2026-12-12. Borrador del coordinador (Claude) para el propietario, revisado con el advisor. El nombre
«Cotejo» lo propuso Codex: la marca y el nombre son decisión del propietario (sección 15).

**Cómo leer este documento.** Cada afirmación sobre el producto lleva una etiqueta:

| Etiqueta | Significa |
|---|---|
| **Medido** | Hay una medición reproducible citada (informe, recibo o evidencia en `docs/evidencia/`). |
| **Construido** | El código existe y tiene tests, pero no se ha medido con usuarios ni con datos reales. |
| **Maqueta** | Pantalla o enchufe sin la capacidad detrás (o apagado por defecto). |
| **No existe** | Ni código ni diseño. |
| **Hipótesis** | Idea o dato de mercado sin comprobar por nosotros. |

El inventario de la web sale de leer el código de la rama `codex/web-workspace` sin ejecutarlo y con trabajo sin
comitear (correo). Las fuentes de mercado son las webs de los fabricantes, no contrastadas.

---

## 1. Resumen

- **Qué es.** Un workspace para abogados españoles donde cada respuesta y cada cita se comprueban **literalmente**
  contra una copia propia del BOE, con la versión vigente a la fecha que importa, y donde el sistema **se abstiene**
  cuando no hay fundamento. Alrededor: expedientes, documentos, redacción, agenda e integraciones con Google y
  Microsoft.
- **Dónde estamos.** El núcleo verificable se **midió** en el conjunto de desarrollo con la búsqueda en el BOE y el
  juez v2 (revisión `3d3e3ed`): citas correctas 1,0, vigencia falsa 0, cobertura 0,43-0,55, abstenciones indebidas 28,
  37 y 37 de 75, y técnicas 0, 2 y 0 (sección 2). **Lo que hay hoy en `main`** (búsqueda local, juez v3) está
  **construido y sin medir de punta a punta**. El workspace
  tiene buena base **construida**, pero los documentos son inertes, el análisis del expediente es una maqueta y la
  redacción son tres plantillas: por eso «parece de juguete».
- **Qué falta para que el abogado no pueda vivir sin él.** Que trabaje sobre **su** material (escritos, expediente,
  correo) y le **avise** de lo que cambia: comprobador de escritos, vigilancia de lo citado, fecha de los hechos por
  expediente, búsqueda en el articulado, y una mesa «Hoy» que reúna plazos, tareas, avisos y correo (sección 6).
- **La pregunta estratégica.** ¿Complemento del gestor de despacho que ya usa el abogado, o sustituto? (sección 4).
- **Lo que bloquea vender.** Marca y dominio, textos legales, verificación de Google y Microsoft, y despliegue en la UE
  (secciones 7, 8 y 15).

## 2. Qué existe hoy (inventario real)

### Núcleo (repo principal, `src/`)

| Capacidad | Estado | Evidencia |
|---|---|---|
| Chat con citas literales auditadas y abstención, **tal como se midió** (revisión `3d3e3ed`: búsqueda en el BOE, juez v2) | **Medido** (conjunto de desarrollo v1.1) | Brazo T44B, lote `0b6691bb`: citas correctas 1,0; vigencia falsa 0; P0 1, 0 y 1; cobertura 0,547, 0,427 y 0,467; abstenciones indebidas 28, 37 y 37 de 75 respondibles (`docs/evidencia/2026-12-12-brazos.md`) |
| **Chat en `main` hoy** (búsqueda local T61, juez v3, T58 sin activar) | **Construido, sin medir** de punta a punta | Pendiente: etapa de búsqueda local y prueba del sistema (sección 14, P0) |
| Verificador previo al redactor (abstiene si la evidencia no contesta, incluido el caso concreto sin un hecho) | **Medido** (mismo brazo) | T44B adoptado por su regla (`eval/PRERREGISTRO.md`) |
| Vigencia a fecha (versión del artículo vigente en la fecha de referencia) | **Medido** como guarda (`vigenciaFalsa` = 0) | Mismos brazos |
| Copia propia del BOE en Postgres | **Construido** y en uso | 12.504 normas, 578.791 bloques; sincronización diaria a las 12:00 (launchd) |
| Búsqueda local (el BOE solo para sincronizar) | **Construido**; latencia **medida** | T61: 528.303 trozos; `search` 3 ms de mediana y 23 ms de p95 en serie, 23 ms y 48 ms con 50 a la vez (base temporal, 14 CPU, 8 GB). Recuperación aún **sin medir** frente al BOE |
| Evaluador concurrente y juez v3 | **Construido** | T62 |
| Redactor con modelo propio (Sonnet 5.5) | **Construido**, sin ejecutar en real | T58 |
| Coste por pregunta (Haiku 5.5 con verificador) | **Medido** | 0,712625 € / 300 preguntas = **0,0024 € por pregunta** (lote `0b6691bb`) |

Límites declarados: la v1.1 es conjunto de **desarrollo** (no afirma calidad); la afirmación final exige una batería
v1.2 sellada medida una sola vez. Juez v2 y v3 no se comparan.

### Workspace (rama `codex/web-workspace`, `web/`)

| Función | Estado |
|---|---|
| Chat de la mesa (folios literales, diff entre versiones, frases retiradas, abstención con candidatas, historial, cuota) | **Construido**, conectado al núcleo |
| Buscador y visor de normas | **Construido**; busca solo por **título** |
| Cuentas, despacho, roles (titular/miembro), asignación | **Construido** |
| Expedientes: notas, tareas, plazos manuales, respuestas guardadas, actividad | **Construido** |
| Documentos: subida PDF/DOCX/imagen, almacén cifrado, visor PDF, «buscar la norma citada» | **Construido**; nadie lee el contenido (sin OCR ni extracción) |
| Redacción: 3 plantillas fijas, citas guardadas, borradores versionados, Word y PDF con notas al pie | **Construido** |
| Importar de Google Drive y OneDrive (OAuth, tokens cifrados) | **Construido**, en modo de prueba |
| Agenda con Google Calendar y Outlook (con aprobación humana) | **Maqueta** (necesita el motor para firmar) |
| Correos del expediente | En curso, sin comitear |
| Análisis del expediente (seudonimización, hechos, cuestiones, dictamen) | **Maqueta** (pantallas sin proveedor) |
| Búsqueda en el articulado, comprobador de escritos, gasto por mensaje, preguntar al documento | **Maqueta** (enchufes apagados: `WEB_BUSQUEDA_TEXTO`, `WEB_COMPROBADOR`, `WEB_GASTO`) |
| Precios, métricas públicas, textos legales | **Maqueta** o borrador |

## 3. Mercado y competencia (Hipótesis: fuentes de fabricante)

| Producto | Qué destaca | Precio público |
|---|---|---|
| Aranzadi LA LEY (K+, Allegra Flow) y Aranzadi Fusión/Infolex | Base de conocimiento + IA; gestor con LexNET homologado, agenda y facturación; calculadora de plazos por partido judicial | No publicado |
| Lefebvre (GenIA-L + LexON) | Un solo entorno de la investigación a la facturación: expedientes, Kanban, provisiones, minutas, portal del cliente, LexNET | No publicado |
| vLex + Vincent (ahora de Clio) | Expediente completo, +5.000 formularios, IA «3,67 veces más fiable» (cifra propia) | 2.116 € a 6.780 €/año |
| Tirant PRIME + Sofía | Gestión con LexNET, firma, VERI*FACTU, asistente de gestión en lenguaje natural | No publicado |
| Kleos (Wolters Kluwer) | Gestor con vencimientos y La Ley Digital | Desde ~40 €/mes con Microsoft 365 (buscador) |
| Harvey, Legora, CoCounsel | Word y Outlook integrados, vigilancia normativa (Horizon Scanning, Monitors), agentes | No publicado; CoCounsel ~415-1.286 $/mes |
| Clio (Manage + Duo) | Gestor de despacho de referencia | ~39-49 $/usuario/mes |

**Lo que más «engancha» según lo que todos destacan** (inferencia, no medición): el expediente como centro; agenda y
plazos con avisos; LexNET dentro del gestor; calculadora de plazos con festivos; chat sobre los documentos propios;
citas enlazadas a la fuente; redacción con plantillas y Word; tareas en Kanban; facturación (provisiones, minutas,
igualas); control de tiempos; vigilancia normativa; correo y calendario; portal del cliente; firma digital; asistente
sobre los datos del despacho.

**Hueco que podemos ocupar** (Hipótesis: el estudio dice «no lo vi», no «no existe»):
1. **Verificación a nivel de cita** contra el BOE, con vigencia a fecha: nadie publica una comprobación literal.
2. **Abstención explícita** como función.
3. **Ley a la fecha de los hechos** dentro del expediente.
4. **Gestión ligera para el abogado individual**, frente a gestores pensados para despachos medianos.
5. **Plazos que citen el artículo aplicable**.

## 4. Decisión estratégica: complemento o sustituto del gestor

Los gestores españoles retienen al abogado con **LexNET, agenda de plazos y facturación**. LexNET exige homologación
del Ministerio (RD 1065/2015; lista de homologados antigua, sin confirmar la vigente).

| Opción | Qué implica | A favor | En contra |
|---|---|---|---|
| **A. Complemento** («la capa de verificación y conocimiento») | Convivir con Infolex, LexON, Kleos, etc.: comprobador de escritos, vigilancia de lo citado, ley a fecha, chat, complemento de Word/Outlook | Diferencial claro; no compite con 20 años de gestores; menos responsabilidad | Menos «imprescindible» si no vive el día a día del despacho |
| **B. Sustituto** («todo el despacho») | Añadir LexNET homologado, plazos procesales, facturación, contabilidad, portal | Máxima dependencia | Homologación, responsabilidad por plazos, catálogo enorme |
| **C. Híbrido por etapas** (recomendación del coordinador) | A primero, con el expediente como centro y una mesa «Hoy» completa; B solo por módulos que no exijan homologación (tiempos, minutas, portal) | Engancha sin cargar con LexNET; deja la puerta abierta | Hay que decir que no a muchas cosas al principio |

**Decisión del propietario** (sección 15).

## 5. Propuesta de valor y principios

- **Verificable o nada**: toda cita literal y vigente a fecha; si no, se retira o se abstiene. El rastro de evidencia
  se puede descargar.
- **Sobre lo del abogado**: su escrito, su expediente, su correo, no solo preguntas sueltas.
- **Avisa antes de que pregunte**: lo que cambió en el BOE y afecta a sus asuntos.
- **Sus datos no salen sin permiso**: hoy, nada del cliente al modelo de EE. UU. (decisión del propietario); después,
  servidores y modelos en la UE (despliegue C).
- **Rápido y por teclado**: todo a un Cmd+K.
- **Fácil de gestionar**: ajustes por despacho, plantillas, estados y vistas sin tocar código.

## 6. Producto: catálogo completo del workspace

Columnas fijas:
- **Depende de**: qué pieza hace falta.
- **Texto al modelo**: si la función manda texto del cliente a un modelo (filtro del veto actual).
- **Sin jurista**: si su acierto se puede comprobar mecánicamente contra la copia del BOE.
- **Puerta**: en qué puerta de la hoja de ruta entra (sección 14).

### 6.1 La mesa «Hoy» (lo primero que ve cada mañana)

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| Bandeja única: plazos que vencen, tareas, avisos de normas citadas, correos nuevos de sus asuntos | No existe (piezas sueltas construidas) | Vigilancia (6.4), correo (6.7) | No | Sí | P2 |
| Paleta de órdenes Cmd+K (normas, asuntos, documentos, acciones) | No existe | Búsqueda local | No | Sí | P1 |
| Resumen semanal por correo (qué vence, qué cambió) | No existe | Vigilancia, correo saliente | No | Sí | P3 |
| Vistas guardadas y filtros personales | No existe | — | No | Sí | P2 |

### 6.2 Expedientes

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| Ficha completa: partes, contrarios, procuradores, órgano, nº de procedimiento, materia, cuantía, **fecha de los hechos** | Parcial | Migración de la web | No | Sí | P1 |
| Cronología del asunto (documentos, plazos, correos, escritos en una línea) | No existe | Correo, documentos | No | Sí | P2 |
| Estados configurables, etiquetas, archivo | Parcial | — | No | Sí | P1 |
| Plantillas de expediente por tipo (desahucio, despido, reclamación) con sus tareas | No existe | — | No | Sí (las tareas no son plazos) | P2 |
| Equipo: roles, asignación, actividad | Construido | — | No | Sí | P0 |
| Tareas en Kanban con subtareas | Parcial (lista) | — | No | Sí | P2 |
| Notas con menciones a compañeros | Parcial | — | No | Sí | P2 |

### 6.3 Documentos

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| Visor con búsqueda, anotaciones y marcadores | Parcial (visor PDF) | — | No | Sí | P1 |
| OCR **local** de escaneados (en el Mac / servidor UE) | No existe (diseño en el motor) | Docling/Tesseract | No | Sí (mecánico) | P2 |
| Custodia: versiones con huella SHA-256, certificado, detectar el Word devuelto editado | No existe (idea de LexHonduras) | — | No | Sí | P2 |
| Preguntar al documento, extraer hechos y fechas, contradicciones | Maqueta | Motor de expedientes (seudonimización local) | **Sí** (tras seudonimizar) | No | P4 |
| Dictamen con la ley vigente | Maqueta | Motor | **Sí** | No | P5 |

### 6.4 Verificación (el diferencial)

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| **Comprobador de escritos**: pegar o subir el escrito; por cita, literal, vigente a la fecha del escrito o de los hechos, reformada o derogada; semáforo e informe descargable | Maqueta (enchufe) + núcleo construido (`verifyQuote`, `resolveVigencia`) | Extracción local del texto | **No** (sin modelo, por confirmar) | Sí | P1 |
| **Vigilancia de lo citado**: «el art. 11 LAU de tu asunto García cambió ayer», con el diff | No existe | Registro de cambios en la sincronización (hoy solo cuenta normas) | No | Sí | P2 |
| Ley a la fecha de los hechos con comparación de versiones | Construido en el núcleo; falta en la ficha | Fecha de los hechos (6.2) | No | Sí | P1 |
| Rastro de evidencia descargable por respuesta («cómo lo sabemos») | Parcial (folios) | — | No | Sí | P1 |
| Página pública «Cómo verificamos» con la tasa medida | No existe | Batería v1.2 sellada | No | Sí | P3 |

### 6.5 Búsqueda y conocimiento

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| Búsqueda en el articulado (texto completo) | Construido en el núcleo (T61); maqueta en la web | Conectar `WEB_BUSQUEDA_TEXTO` | No | Sí | P1 |
| Búsqueda híbrida (vectores) | Embeddings calculados (T57), no cargados | pgvector (imagen de Docker) | **Sí**: la consulta va a OpenAI para su vector y puede llevar datos del cliente | Sí | P3 |
| Favoritos y colecciones de normas por asunto | Parcial (guardados) | — | No | Sí | P1 |
| Jurisprudencia (CENDOJ) | No existe | Condiciones de reutilización del CENDOJ (sin comprobar) | — | — | P5 |
| Derecho autonómico (boletines) y UE (EUR-Lex, plan 2) | No existe; EUR-Lex con alta aceptada | Plan 2 | No | Sí | P4 |

### 6.6 Redacción

| Función | Estado | Depende de | Texto al modelo | Sin jurista | Puerta |
|---|---|---|---|---|---|
| Biblioteca de plantillas del despacho con campos de la ficha (partes, órgano, nº de procedimiento) | Parcial (3 fijas) | — | No | Sí (mecánico) | P2 |
| Insertar citas verificadas con su nota al pie | Construido | — | No | Sí | P0 |
| Exportar a Word con los estilos del despacho (membrete, márgenes) y PDF | Parcial | — | No | Sí | P2 |
| Complemento de Word: verificar las citas sin salir del documento | No existe | Office Add-in + AppSource | No | Sí | P3 |
| Redacción con IA (borrador a partir de la evidencia) | No existe | Medición propia | **Sí** | No | P5 |

### 6.7 Integraciones con Google y Microsoft (detalle en la sección 7)

| Función | Estado | Puerta |
|---|---|---|
| Inicio de sesión con Google y Microsoft | Decidido | P1 |
| Selector nativo de Drive y OneDrive/SharePoint | Construido (prueba) | P1 |
| Correo del asunto (Gmail/Outlook) con adjuntos al expediente | En curso | P3 |
| Plazos y vistas al calendario, sincronización en los dos sentidos | Maqueta | P2 |
| Complementos dentro de Outlook y Gmail («guardar en el asunto») | No existe | P3 |

### 6.8 Gestión del despacho (módulos que no exigen homologación)

| Función | Estado | Texto al modelo | Puerta |
|---|---|---|---|
| Control de tiempos por asunto con cronómetro y hojas de horas | No existe | No | P3 |
| Provisiones de fondos y minutas sencillas, exportables (VERI*FACTU en estudio) | No existe | No | P4 |
| Contactos y clientes con su historial | Parcial | No | P2 |
| Portal del cliente de solo lectura (estado y documentos compartidos) | No existe | No | P4 (exige despliegue C) |
| **Plazos procesales automáticos** (LEC/LJCA, inhábiles, agosto, festivos) | No existe | No | Ver nota |
| LexNET | No existe | No | Solo con la opción B |

**Nota sobre los plazos.** El mercado los pone arriba (Aranzadi calcula por partido judicial). El coordinador los
aparcó porque, sin jurista, un plazo mal contado es responsabilidad profesional. Opción intermedia: una calculadora
**orientativa** que muestre el artículo aplicable (LEC 130-136, LJCA 128) y exija confirmación del abogado. Decisión
del propietario (sección 15).

### 6.9 Ajustes y administración (lo que lo hace «fácil de gestionar»)

Principio: todo lo que un despacho quiera adaptar se adapta desde **Ajustes**, sin pedírnoslo, con vista previa y
valores por defecto sensatos. Cada cambio queda en el registro de auditoría.

| Función | Estado | Puerta |
|---|---|---|
| Miembros: invitar, roles (titular, abogado, asistente, solo lectura), dar de baja conservando su trabajo | Parcial (titular/miembro) | P2 |
| Permisos por expediente (privado, equipo, despacho) y por función (quién exporta, quién conecta integraciones) | Parcial (asignación) | P2 |
| Tipos de asunto con su ficha, sus estados y sus tareas de inicio | No existe | P2 |
| Estados, etiquetas y colores configurables; reglas sencillas («al archivar, cerrar tareas») | No existe | P2 |
| Plantillas del despacho: escritos, correos, membrete, numeración de expedientes | Parcial (3 fijas) | P2 |
| Preferencias personales: vista de inicio, avisos por correo o solo en la app, horario de resumen, idioma | No existe | P2 |
| Avisos: qué cambios del BOE avisan (por norma, por materia, por asunto) y con qué frecuencia | No existe | P2 |
| Integraciones: panel único con estado, permisos y desconexión (sección 7.1) | Parcial | P1 |
| Seguridad: doble factor obligatorio por despacho, sesiones abiertas, cierre remoto, dispositivos | Parcial (sesión de 7 días) | P2 |
| Registro de auditoría consultable y exportable («quién vio o cambió qué») | Parcial (actividad) | P2 |
| Datos: exportación completa (ZIP con índice), borrado verificable con constancia, retención configurable | No existe | P3 |
| Uso y gasto: preguntas, documentos procesados, gasto del mes por miembro, cuotas | Maqueta (`WEB_GASTO`) | P2 |
| Suscripción: plan, usuarios, facturas (la web tiene `config/planes.ts` vacío a la espera de la oferta aprobada) | Maqueta | P3 |
| Importación inicial: clientes y expedientes desde CSV o desde otro gestor | No existe | P3 |

### 6.10 Experiencia

| Función | Estado | Puerta |
|---|---|---|
| Diseño profesional y consistente (tipografía, densidad, modo oscuro) | Parcial | P1 |
| Atajos de teclado en todo | No existe | P1 |
| Móvil (consulta y agenda) | No existe | P3 |
| Accesibilidad (contraste, lector de pantalla) | Sin auditar | P2 |
| Incorporación guiada con un expediente de ejemplo ficticio | No existe | P1 |

## 7. Integraciones con Google y Microsoft de nivel profesional

Fuentes oficiales en la investigación del 2026-12-12 (developers.google.com, learn.microsoft.com).

**Cadena obligatoria** (cada paso desbloquea el siguiente):

1. **Marca y nombre** (decisión del propietario).
2. **Dominio propio** verificado.
3. **Página pública, política de privacidad y condiciones** (sin jurista: ver choques).
4. **Google: verificación de marca** con solo `drive.file` (no sensible): 2-3 días laborables, sin vídeo ni CASA. Sale
   del modo Testing, donde los tokens de refresco caducan a los 7 días y hay un tope de 100 usuarios.
5. **Microsoft: editor verificado** (Partner One ID): gratis.
6. **Calendario** (Google sensible, hasta 10 días, con vídeo en inglés; Outlook `Calendars.ReadWrite` delegado).
7. **Correo**: primero `gmail.send` o complementos; leer el correo obliga a CASA.
8. **OneDrive/SharePoint de empresa y tiendas** (Workspace Marketplace, AppSource): cuando haya despachos con
   administradores de TI.

| Integración | Permiso mínimo | Verificación | Coste/tiempo | Riesgo |
|---|---|---|---|---|
| Drive (Picker) | `drive.file` | Marca, dominio, privacidad | 2-3 días | Bajo |
| Calendar | `calendar.events.owned` | Sensible, con vídeo (clasificación **sin confirmar**) | Hasta 10 días | Medio |
| Gmail (solo enviar) | `gmail.send` | Sensible | Hasta 10 días | Medio |
| Gmail (leer/redactar) | Restringidos | Verificación + CASA anual | 2-3 semanas, 500-4.500 USD (cifras de otra API de Google, **sin confirmar**) | Alto |
| OneDrive personal | `OneDrive.ReadOnly` | Editor verificado | Gratis; plazo de la cuenta de socio sin confirmar | Bajo |
| OneDrive/SharePoint empresa | `Files.Read.All`, `Sites.Read.All` | Editor verificado; consentimiento del administrador probable (**sin confirmar**) | Igual | Alto |
| Outlook Calendar | `Calendars.ReadWrite` | Editor verificado | Igual | Medio |
| Certificación Microsoft 365 | — | Opcional (autoatestación gratuita) | Sin confirmar | Bajo |

**Calidad profesional** (además de verificarse): consentimiento incremental y mínimo privilegio; tokens cifrados y
rotados, revocación desde los ajustes; reintentos con `Retry-After`; notificaciones de cambios (Drive `changes.watch`,
suscripciones de Graph con renovación) solo cuando aporten; selectores nativos; y, para el correo, **complementos
dentro de Gmail y Outlook** (evitan los ámbitos restringidos de Gmail y son lo más natural para un abogado).

### 7.1 Qué ve el abogado (calidad de uso, además de verificarse)

| Situación | Comportamiento profesional |
|---|---|
| Conectar | Un botón por servicio en Ajustes → Integraciones; cada permiso se pide solo al activar su función, explicado en una línea («para importar el archivo que elijas, solo ese») |
| Estado | Panel único: cuenta conectada, permisos concedidos, última sincronización, errores recientes |
| Desconectar | Desconectar y, a elección, borrar lo importado; revocación en el proveedor cuando lo permite (Google por proyecto; Microsoft exige retirada manual: el panel lo explica con el enlace) |
| Token caducado o revocado | Aviso claro en la mesa y en el asunto afectado, con «volver a conectar»; nada falla en silencio |
| Cuenta personal y de despacho a la vez | Varias cuentas por servicio, con etiqueta («Personal», «Despacho») y elección al importar |
| El administrador del despacho bloquea la app | Mensaje que lo explica y un texto listo para enviar al administrador (consentimiento de administrador en Microsoft) |
| El archivo cambia en origen | Se conserva la versión importada con su huella; si cambia, aviso y opción de importar la nueva versión (custodia, 6.3) |
| Conflicto de calendario | Antes de crear un evento se muestra el hueco; nunca se crea sin aprobación; si alguien lo mueve en el calendario, se refleja en el plazo como aviso, no como cambio silencioso |
| Correo | Guardar un correo concreto en el asunto con sus adjuntos; nunca leer el buzón entero |

**Choques con decisiones actuales** (para el propietario):
- El editor verificado de Microsoft **no admite** apps registradas con cuenta personal y pide una cuenta del programa
  de socios: es una **cuenta nueva** (D3: nada de cuentas nuevas sin aprobación).
- Leer el correo de Gmail obliga a **CASA, anual y de pago**. La web ya tiene preparado el correo con `gmail.readonly`
  (restringido) y Outlook con `Mail.Read` (`web/INTEGRACIONES.md`): habría que cambiar a complementos o pasar CASA.
- La política de privacidad, las condiciones y el **encargo de tratamiento (RGPD art. 28)** no tienen jurista que los
  revise.

## 8. Arquitectura e infraestructura

| | Despliegue D (hoy) | Despliegue C (después) |
|---|---|---|
| Dónde | Mac del propietario + túnel | Hetzner (UE) + Bedrock UE |
| Para qué | Demos, sin clientes reales con la API de EE. UU. | Clientes reales |
| Datos del cliente al modelo | No | Sí, en la UE (con seudonimización del motor para documentos) |
| Permite | Chat, comprobador sin modelo, vigilancia, búsqueda, redacción con plantillas, integraciones en prueba | Portal del cliente, correo real, documentos reales, motor de expedientes |

Piezas: Next.js (web), núcleo TypeScript, Postgres con la copia del BOE y el índice, sincronización diaria, colima
(Docker) con 8 GB.

## 9. Calidad y método

- **Medir y afirmar**: nada se dice «funciona» sin prueba citada; con modelos, 3 réplicas y lo peor de 3; regla
  comiteada antes de leer resultados (`eval/PRERREGISTRO.md`).
- **Guardas siempre**: citas correctas ≥ 0,95, vigencia falsa 0, P0 acotado, cobertura, abstenciones indebidas y
  técnicas.
- **Sin jurista**: la validación de baterías y expedientes la hace el propietario; lo que exige criterio jurídico
  queda fuera hasta que haya revisor (plazos procesales automáticos, dictamen, redacción con IA).
- **Pendiente**: batería v1.2 sellada para la afirmación pública; medición de la búsqueda local; prueba del sistema
  con las preguntas a la vez.

## 10. Economía (sin proyecciones)

- **Coste variable medido**: 0,0024 € por pregunta (Haiku 5.5 con verificador, lote `0b6691bb`). **Sin medir**: el
  redactor Sonnet (≈20 veces más caro en salida), Bedrock UE, la búsqueda local en carga real y el motor.
- **Fórmula del coste mensual por usuario**: `preguntas al mes × coste por pregunta + documentos procesados × coste
  del motor + infraestructura fija / usuarios`. Los parámetros se miden en P2-P3, no se suponen.
- **Anclas de precio del mercado** (Hipótesis): vLex 2.116-6.780 €/año; Clio ~39-49 $/usuario/mes; Kleos desde ~40
  €/mes; CoCounsel ~415-1.286 $/mes.
- **Topes actuales**: 200 $/mes Claude y 100 $/mes OpenAI.

## 11. Llegada al mercado (Hipótesis)

- **Primer segmento**: abogado individual y despacho pequeño (2-10), donde los gestores clásicos pesan y el
  diferencial de verificación se nota.
- **Entrada**: el **comprobador de escritos** como puerta (valor desde el primer uso, sin cambiar de gestor); la
  **vigilancia de lo citado** como hábito diario.
- **Demos** con expedientes **ficticios** mientras dure el despliegue D.
- **Medir demanda antes de cobrar**: registros, uso semanal del comprobador y de la mesa «Hoy», retención a 4 semanas.

## 12. Operaciones

- **Un propietario y agentes**: Claude coordina y audita; Codex (gpt-6.3-astra) implementa por encargo; subagentes
  Sonnet investigan; el advisor revisa decisiones; Codex audita a Claude (D33).
- **Recibo por encargo** con motor, esfuerzo, duración y consumo; recuento semanal por motor (idea de LexHonduras).
- **Máquina**: cola de trabajos pesados al máximo con un 15 % de margen; Stryker incremental (T63); sincronización
  diaria a las 12:00.

## 13. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Una cita falsa o una versión no vigente llega al abogado | Auditor literal + guarda de vigencia + abstención; medido 0 en desarrollo; v1.2 sellada antes de afirmar |
| Responsabilidad por un plazo mal calculado | Sin plazos automáticos hasta tener revisor; como mucho, calculadora orientativa con el artículo |
| Datos del cliente fuera de la UE | Despliegue D sin clientes reales; C en la UE; seudonimización local del motor |
| Integraciones bloqueadas por verificación | Cadena de la sección 7; mínimo privilegio; complementos en lugar de ámbitos restringidos |
| Dependencia del BOE | Copia propia y búsqueda local; el BOE solo para sincronizar |
| Competencia con gestores consolidados | Opción C: complemento con diferencial verificable primero |
| Sin jurista para textos legales y encargo de tratamiento | Decisión del propietario (sección 15) |
| Ventana sin servicio tras cada sincronización | T64 en curso (frescura por norma) |

## 14. Hoja de ruta por puertas

Cada puerta tiene criterio escrito **antes** de medir. No hay fechas: se pasa cuando se cumple.

| Puerta | Contenido | Criterio para pasar |
|---|---|---|
| **P0 — Núcleo sólido** | Chat verificable, búsqueda local, evaluador concurrente | Etapa de búsqueda local no inferior a la del BOE; un brazo de punta a punta con lo que hay en `main` (búsqueda local, juez v3) con sus guardas; T64 integrado |
| **P1 — Workspace útil a diario** | Búsqueda en el articulado, comprobador de escritos, fecha de los hechos, ficha completa, Cmd+K, diseño profesional, incorporación guiada; Google `drive.file` en producción | Comprobador medido sobre escritos de prueba con citas conocidas (0 falsos «verde») |
| **P2 — Hábito** | Vigilancia de lo citado, mesa «Hoy», cronología, calendario verificado, plantillas del despacho, OCR local, custodia, ajustes y auditoría | Prueba del sistema con las preguntas a la vez válida; vigilancia probada con cambios reales del BOE |
| **P3 — Afirmación pública** | Batería v1.2 sellada, «Cómo verificamos», complementos de Word/Outlook/Gmail, tiempos, móvil, búsqueda híbrida | v1.2 medida una sola vez con la configuración congelada |
| **P4 — Clientes reales (despliegue C)** | Hetzner + Bedrock UE, motor de expedientes (preguntar al documento, hechos), portal del cliente, minutas, EUR-Lex | Despliegue C con encargo de tratamiento y política aprobados |
| **P5 — Expansión** | Dictamen, redacción con IA, jurisprudencia, plazos automáticos, ¿LexNET? | Cada módulo con su medición y, si exige criterio jurídico, con revisor |

## 14 bis. Confianza y cumplimiento (requisito de compra)

Lo que un despacho español pedirá antes de subir un solo documento (Hipótesis del estudio de mercado; lo del CGAE y el
ICAM, **sin confirmar** su contenido):

| Requisito | Estado | Puerta |
|---|---|---|
| Contrato de encargado del tratamiento (RGPD art. 28) | No existe (sin jurista) | P4 |
| Servidores y modelos en la UE | Decidido (despliegue C) | P4 |
| Secreto profesional: el proveedor como colaborador del abogado; no entrenar con sus datos; acceso mínimo del personal | Sin redactar | P4 |
| Cifrado en reposo y en tránsito; claves por despacho | Parcial (documentos y tokens cifrados) | P2 |
| Registro de auditoría, doble factor, exportación y borrado | Parcial | P2-P3 |
| Copias de seguridad y plan de continuidad | Copia local de `llm_spend`; sin plan | P4 |
| Certificaciones (ISO 27001, ENS) | No existe; Legora publica ISO 27001 y SOC 2 | P5 |
| Circulares del CGAE sobre secreto (nov. 2025) e IA generativa (abr. 2026) y guía del ICAM | Sin leer | P3 |

## 14 ter. Lo que tiene que hacer el propietario

| Tarea | Para qué | Coste |
|---|---|---|
| Elegir marca y nombre | Todo lo público | 0 |
| Registrar el dominio | Verificaciones, correo, web | Dominio |
| Revisar los borradores de privacidad y condiciones | Verificación de Google y Microsoft, clientes | Tiempo |
| Proyecto de Google Cloud de producción (ya hay uno de pruebas) y verificación de marca | Salir de Testing | 0 |
| Cuenta del programa de socios de Microsoft (cuenta nueva) | Editor verificado | 0 |
| Decidir la opción de la sección 4 y los plazos (6.8) | Medio catálogo | — |
| Validar las baterías y aportar expedientes ficticios realistas | Medir sin jurista | Tiempo |

## 15. Decisiones reservadas al propietario

| Decisión | Bloquea | Estado |
|---|---|---|
| Marca y nombre (¿«Cotejo»?) | Dominio, verificación de Google y Microsoft, web pública | Pendiente |
| Dominio propio | Verificaciones, correo, despliegue | Pendiente |
| Complemento, sustituto o híbrido (sección 4) | Medio catálogo | Pendiente |
| Plazos procesales: aparcar, calculadora orientativa o automáticos | 6.8 | Pendiente |
| Textos legales y encargo de tratamiento sin jurista | Salir de prueba, clientes | Pendiente |
| Cuenta del programa de socios de Microsoft (cuenta nueva) | Editor verificado | Pendiente |
| CASA para leer Gmail (anual, de pago) | Correo de Gmail completo | Pendiente (recomendado: complementos primero) |
| Demo con documentos ficticios del motor | Enseñar el análisis del expediente | Pendiente |
| Mantener colima a 8 GB, colima al iniciar sesión y Postgres con reinicio automático | Estabilidad del Mac | Pendiente de confirmar |
| Despliegue C (cuándo) | P4 | Decidido «después» |
| Topes de gasto (200 $ Claude, 100 $ OpenAI) | — | Vigentes |

## 16. Datos sin confirmar

- Clasificación de `calendar.events.owned` en Google (mirar el indicador en la consola de Cloud).
- Qué permisos de Graph exigen consentimiento del administrador.
- Coste real de CASA para nuestra app (las cifras son de otra API de Google).
- Que el comprobador de escritos funcione sin modelo para todos los formatos de cita.
- Lista vigente de homologados LexNET y condiciones actuales.
- Precios de Aranzadi, Lefebvre, Harvey, Legora y Tirant.
- Condiciones de reutilización del CENDOJ.

## 17. Reglas para no romper nada (adoptadas)

- La copia del BOE y el índice solo **añaden** (migraciones aditivas e idempotentes), con su marca y su huella.
- El núcleo y la web se comunican por contrato (enchufes `WEB_*` y el SSE del chat); la web no importa `src/`.
- Ninguna medición nueva sin regla comiteada antes; ningún cambio del juez sin versión nueva.
- Nada sale al exterior (correo, calendario, publicación) sin aprobación humana.
- Los commits medidos quedan con etiqueta (`medido/*`) para reproducir los informes.
