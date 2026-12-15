# Motor de expedientes · Plan 3 — Plan de implementación

> **Modo de ejecución (D7):** cada tarea se encarga a Codex con `node herramientas/codex.mjs`; Claude coordina, audita
> e integra. La condición de no tocar `src/` hasta el último brazo de T44 ya está cumplida (2026-12-12).

> **Estado (13/12/2026): sin empezar.** Forma parte del Plan 4 (beta completa, `.projectmem/plan.md`) y cubre del
> catálogo de la beta (plan de empresa §5) los documentos del asunto, la seudonimización, la revisión tabular, la
> cronología, el borrador de dictamen y la fase G de garantías. El último brazo de T44 ya terminó (2026-12-12): la
> condición de no tocar `src/` hasta entonces está cumplida. Mapa de planes: `docs/PLANES.md`.

**Goal:** que el producto reciba un expediente completo, lo lea, seudonimice los datos personales en local, extraiga y
cruce los hechos con citas verificadas y proponga un dictamen con la ley vigente, medido antes de afirmarlo.

**Spec:** `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md`.

**Tech Stack:** el del chat (Node 24, pnpm, Next 16, TypeScript estricto, zod, Vitest, Stryker, Postgres 17) más un
taller Python (`taller/`, `uv`, Python 3.12) para Docling, OCRmyPDF/Tesseract, Presidio y GLiNER.

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- **Ningún texto sale hacia un servicio externo sin pasar por la seudonimización, la aprobación humana vigente y la
  puerta de salida.**
  Un test de arquitectura lo comprueba: el único camino hacia `src/llm/` desde `src/expediente/` pasa por el texto
  seudonimizado.
- Los expedientes reales de prueba **nunca** se comitean; viven cifrados en `~/.local/state/n8njuridico/expedientes`.
- Los expedientes sintéticos (D35) salen de un generador versionado con semilla fija, distinto del modelo medido; lo
  generado (PDF, impresos y escaneados) vive fuera del repo, en `~/.local/state/n8njuridico/expedientes-sinteticos/`.
- Taller Python: dependencias fijadas con `uv.lock`; sin red en los trabajadores; licencias permisivas (evitar AGPL/GPL:
  PyMuPDF y `extract-msg`).
- Cada métrica se sella en `eval/PRERREGISTRO.md` antes de medirla; peor de 3 réplicas.

## Fase 0 · Verificaciones y reglas (sin código de producto; puede empezar ya)

- **E0-VERIFICAR** (Claude): cerrar los [X] de la spec (Bedrock UE, licencias de modelos NER, ClamAV, LibreOffice,
  **Ghostscript AGPL en OCRmyPDF**, art. 50 en EUR-Lex, embeddings de OpenAI en la UE). La reutilización de DGSJFP y
  DGT la verifica F0-FUENTES del Plan 5; aquí se consume.
  Resultado en `docs/conocimiento/paginas/expedientes.md`.
- **E0-LEGAL** (puerta; revisión propia, D35): fijar lo que el motor necesita y P4-LEGAL del Plan 8 incorpora: bases de
  licitud por tipo de dato y terceros y, como criterio vinculante, el art. 50.2 (texto, excepción y forma del marcado;
  spec §14). **Sin esto no entra ningún dato real de un tercero.**
- **E0-REGLAS** (Claude, **después** del último brazo de T44): sellar las baterías de la spec §13 con tamaños calculados
  para el intervalo de confianza; separar desarrollo y evaluación final.

## Fase G · Garantías (antes de cualquier expediente real; revisión P1-1)

- **G-AISLAMIENTO**: esquemas `expediente` y `reid`, claves compuestas, RLS forzada con `SET LOCAL`, permisos por asunto;
  pruebas de fuga entre despachos y entre asuntos.
  Diseño (coordinador, 13/12/2026): base propia del motor, `motor`, con sus migraciones en `db/motor/` (carril B) y el
  migrador del núcleo (`src/cache/migrate.ts`) apuntado a ese directorio; cada archivo de prueba crea su base temporal
  `motor_prueba_<hex>` y la borra al terminar, para que los esquemas fijos `expediente` y `reid` no choquen entre pruebas
  paralelas; un rol de aplicación sin superusuario ni `bypassrls` (`motor_app` en producción; `motor_app_<hex>` temporal
  en pruebas, creado y borrado con su base), porque un superusuario se salta la RLS aunque sea FORCE; políticas que leen
  `app.despacho_id`, `app.usuario_id` y `app.asunto_id` con `set_config(…, true)` en cada transacción. Dos roles (`motor_expediente`
  y `motor_reid`) con LOGIN; el pool de la aplicación se conecta como ellos, no con `SET ROLE`. Límite: la RLS protege de
  un filtro olvidado, no de SQL arbitrario; por eso el código de la aplicación no recibe el cliente crudo.

- **G-CLAVES**: cifrado de sobre con dos claves por expediente; Llavero en desarrollo; borrado verificable con prueba de
  restauración tras borrado.
- **G-SALIDA**: `src/salida/` con el tipo `ContenidoAprobado`, registro sin contenido, test de arquitectura y procesos
  trabajadores sin red; el contador de tokens y los embeddings pasan por ella.
- **G-SALIDA-RED**: la puerta con red real, contador de tokens, embeddings y reintentos; procesos trabajadores sin red;
  destinos europeos (Bedrock UE y el proyecto UE de embeddings), nunca la API directa con contenido de clientes (partida
  de G-SALIDA, que queda en el dominio).
- **G-CLAVES-LLAVERO**: adaptador del Llavero de macOS para la clave maestra en desarrollo, probado con un llavero
  temporal propio (partida de G-CLAVES).
- **G-CLAVES-PERSISTIR** (copias, propietario 13/12/2026: datos 35 días y claves 30): claves envueltas y registro de borrados en base de datos tras G-AISLAMIENTO, retención por
  categoría y ventana declarada de las copias (partida de G-CLAVES).
- **G-APROBACION-PERSISTIR**: persistir aprobaciones e invalidaciones tras G-AISLAMIENTO (partida de G-APROBACION).
- **G-SALIDA-MIGRAR**: mover a la puerta los llamadores de A que hoy importan el cliente (`src/llm/provider.ts`,
  `src/llm/anthropic.ts`, `eval/cli.ts` y los embeddings) y vaciar la lista de excepciones del test de arquitectura.
  Tras G-SALIDA-RED, F4-LIMITE y su reparación F4-LIMITEB, inyectar en el chat el contador de entrada a través de la puerta autorizada.
  Hasta entonces el chat se abstendrá si la estimación exige un recuento y falta el contador.
- **G-APROBACION**: aprobación vinculada a huellas (pasajes, diccionario, política, detectores, OCR) e invalidación.
- **G-REGISTROS**: registro por lista permitida; corregir que el chat registre mensajes y trazas (`src/pipeline/run.ts`,
  del carril A: lo encarga el carril A con la regla de B).
  Regla (coordinador, 13/12/2026): un registro es `{ evento, ...campos }` con campos de una lista permitida (`sitio`,
  `clase`, `estadoHttp`, `codigo`, `intento`, `duracionMs`, `modelo`, `version`, `nombreError`) y valores numéricos o con
  forma de identificador; nunca el mensaje ni la traza de un error ni texto de pregunta, respuesta o evidencia.
- **G-COLA**: cola con lease y número de generación, latido, cancelación, cuarentena, conciliación de llamadas externas
  inciertas e idempotencia por etapa (spec §6).
- **G-MFA**: MFA obligatoria en cuentas de despacho, con pruebas. Propietario (13/12/2026): TOTP como único factor de la
  beta (passkeys después); recuperación con 10 códigos de un solo uso guardados como huella y restablecimiento por el
  titular, registrado en la actividad. Coordinador: si el miembro pertenece a otro despacho, el titular no puede
  restablecerlo (403) y lo resuelve G-MFA-MULTI.
- **G-MFA-RECUPERACION**: códigos de recuperación y restablecimiento por el titular (decisión del propietario de G-MFA).
- **G-MFA-UI**: alta y verificación del segundo factor, incluida la entrada en frío por `/cuenta/mfa`.
  La descripción anterior atribuía por error la recuperación y el restablecimiento a esta entrega (#0066).
- **G-MFA-REINSCRIPCION**: reinscribir el factor desde un reto abierto con un código de recuperación o TOTP.
  Cerrar las demás sesiones al confirmar el nuevo factor. Regenerar códigos con TOTP conserva el factor y las sesiones.
  Integrado el servidor el 14/12. La pantalla y la recuperación con varias membresías se comprueban por separado.
- **G-MFA-UI-RECUPERACION**: mostrar los códigos de recuperación, ofrecer «usar un código» y el restablecimiento
  por el titular. Tras G-MFA-UI, G-MFA-RECUPERACION, G-MFA-REINSCRIPCION y la reparación de invitaciones del equipo.
- **G-MFA-UI-RECUPERACIONB**: reparación de G-MFA-UI-RECUPERACION. Debe retirar los datos ante una confirmación
  incierta sin repetir el envío ni cancelar la sesión. Cada apertura del diálogo invalida las respuestas anteriores.
  Verificarlo en el navegador.
- **G-MFA-UI-RECUPERACIONC**: continuación de la B. Debe impedir diálogos simultáneos de invitación y
  restablecimiento, detectar incluso los montajes transitorios del lote en reentrada y vaciar también la clave
  manual al retirar la vista.
- **G-MFA-QR-BASE**: el propietario pidió el 14/12 el QR en el alta del segundo factor. Prepara en archivos nuevos la
  URI de TOTP, el QR local y la clave manual accesible. Contrastar la lectura con datos ficticios.
- **G-MFA-QR-BASEB**: reparación de G-MFA-QR-BASE. Debe vaciar el texto y el atributo retirados e impedir que
  reaparezcan tras abandonar la página mientras React tiene oculta o suspendida la vista.
- **G-MFA-QR**: conecta el QR en `SegundoFactor.tsx` tras integrar las reparaciones de recuperación y de la base.
  G-MFA-QR-CORREO debe aportar antes, desde el servidor, el correo vinculado al mismo reto que permite recibir
  la clave, incluso en frío. Conservar el contrato anterior para los clientes que no lo solicitan. Comprobar alta,
  reinscripción y verificación ordinaria en Playwright.
- **G-MFA-MULTI**: procedimiento de recuperación del segundo factor para quien pertenece a varios despachos.
- **G-CONCILIACION**: marcas de petición y conciliación por periodo (faltantes informados, sobrantes y distintas invalidan), antes de G-PROXY.
- **G-IDEMPOTENCIA**: claves de idempotencia por etapa (dominio puro), antes de G-COLA.
- **G-CLAVES-RETENCION**: política de retención por categoría y ventanas de copias (35/30), separada de G-CLAVES-PERSISTIR.
- **G-MFA-RECORRIDOS**: recorridos de Playwright y configuración del segundo factor, tras G-MFA-UI y G-MFA-UI-RECUPERACION.
- **G-PROXY-TRABAJADORB**: las pruebas reales de Darwin se omiten donde no se puede aplicar un perfil de sandbox.
- **G-MFA-RECUPERACIONB**: reparación de G-MFA-RECUPERACION (sesión sin RESULTADO y prueba de invitaciones fuera de la lista).
- **G-PROXY-AUTORIZACION**: registro de autorizaciones de un solo uso y contexto de la puerta (`vigentePorId`), antes de G-PROXY.
- **G-PROXY-TRABAJADOR**: trabajadores sin red a nivel del sistema (`sandbox-exec` en macOS), separado de G-PROXY.
- **G-PROXY**: procesos trabajadores sin red a nivel del sistema y proxy de salida con lista permitida y registro
  independiente **por petición** (no por conexión), con la huella del cuerpo enviado, conciliado petición a petición con
  las autorizaciones de la puerta (spec §13).
- **G-WEB-MIGRACION**: la web deja de crear expedientes propios (`web/lib/expedientes/escritura.ts`, ya en `main`): migración de
  los existentes al motor por el adaptador `RepositorioDocumentos`, retirada del almacén anterior y conexión de la ficha
  del asunto (D1-ASUNTOS) al motor; la escribe el carril C (dueño de
  `web/lib/expedientes/` y de `web/lib/documentos/`, donde ya existe la interfaz `RepositorioDocumentos`,
  `web/lib/documentos/repositorio.ts`) cuando el carril B tenga el proveedor del motor en `web/config/motor.ts`; por
  `codex.mjs` (spec §7). *Corrección (13/12/2026):* decía que el contrato lo definía el carril B en G-AISLAMIENTO, y
  estaba mal: la interfaz ya está en la web.
- Aceptación de fase: revisión de seguridad de Codex (D33) CONFORME, pruebas de fuga en verde y **E0-LEGAL
  terminado**.

## Fase 1 · Cimientos

- **E1-ALMACEN**: objetos por sha256 con las claves de G-CLAVES; el motor es el único dueño de los documentos.
- **E1-TALLER**: `taller/` con `pyproject.toml`, `uv.lock`, trabajadores sin red y test de humo; fila en
  `docs/README.md`.
- **E1-LIMITES**: topes de tamaño, píxeles, adjuntos, ZIP, CPU, memoria, tiempo y concurrencia por despacho; conversores
  sin recursos remotos.

## Fase 2 · Lectura

- **E2-PDF**: texto nativo por página con posición (`unpdf`/`pdfjs-dist`) y detección de páginas escaneadas.
- **E2-OCR**: OCRmyPDF + Tesseract `spa` en el taller; confianza por página. **Medición**: batería de OCR (corpus del
  propietario), comparación con RapidOCR; se fija el motor por la regla sellada.
- **E2-FORMATOS**: DOCX con conversión local a PDF (LibreOffice) para la lectura con procedencia por página.
  Conserva una referencia inequívoca que identifique el PDF generado y lo vincule al DOCX original. Las
  páginas citadas corresponden a esa representación. Sin conversión verificable, marca el DOCX como incompleto
  y exclúyelo de la aprobación paginada. Imágenes, EML/MSG con adjuntos como hijos y ZIP con límites.
  Antimalware (ClamAV) y validación por contenido.
- **E2-REPRESENTACION**: representación permitida (spec §6.2): cuerpo y OCR local; metadatos, EXIF, comentarios,
  revisiones, capas ocultas y nombres de archivo excluidos; QR y firmas tratados en local; pasajes con id y mapa.
- Aceptación de fase: un expediente real mixto del propietario se lee entero con procedencia por página.

## Fase 3 · Seudonimización

- **E3-DETECTORES**: validadores deterministas (DNI/NIE, CIF, IBAN, NSS, teléfono, correo, matrícula, catastro) en
  TypeScript puro, con pruebas de propiedades (fast-check) y mutantes ≥ 85 %.
- **E3-NER**: Presidio + GLiNER (+ NER español si la licencia lo permite) en el taller; fusión de detecciones.
- **E3-IDENTIDAD**: detección, identidad y correferencia separadas; ambiguas sin fusionar; confirmación humana de
  fusiones dudosas; marcadores reservados y estables; cuasi-identificadores agrupados para generalizar.
- **E3-REVISION**: API de revisión (`GET/POST …/revision`) y pantalla en la web (encargo por `codex.mjs`).
- **Medición**: batería de seudonimización sellada; no se pasa a la Fase 4 sin cumplir los umbrales.

## Fase 4 · Análisis

- **E4-COTEJADOR**: cotejador documental que preserva operadores, unidades y tablas, con reglas de campos cortos.
- **E4-EXTRAER**: análisis por documento con salida estructurada JSON y `pasaje_id` (sin citas nativas), por la puerta
  de salida; cotejo local, retirada y recuento; tramos bajo 95.000 tokens; caché y lotes; reserva por expediente.
- **E4-RELACION**: verificación de sujeto, polaridad, cuantía, condición y conclusión; grafo de dependencias que retira
  conclusiones con premisas fallidas.
- **E4-INDICE** (consume F1-INDICE del Plan 5, que es su dueño; aquí solo se añade lo propio del motor): exportación de **todas las versiones** con intervalo de vigencia e id de trozo
  `norma#bloque#version#parte`, y cada huella vectorial con todas sus procedencias (amplía T56); índice léxico sobre ellas; vectores de T57 solo para localizar el artículo; texto citado siempre de la copia a la
  fecha jurídica; consultas vectoriales por la puerta o solo léxico.
- **E4-INYECCION**: batería de documentos con instrucciones incrustadas; 0 seguimientos.
- **E4-PREGUNTAS** (beta completa, plan de empresa §5): búsqueda léxica y preguntas sobre los documentos del asunto,
  con respuesta que cita pasaje y página; el texto sale solo seudonimizado y por la puerta de salida (exige E3 y G-SALIDA).
  **Pendiente de diseño** (no está en la spec aprobada). Medición: batería de preguntas con pasaje esperado, sellada.
- **E4-TABULAR** (beta completa, §5): revisión tabular, documentos en filas y preguntas en columnas; cada celda con
  pasaje, página y fecha, estado «sin respuesta» explícito y exportación a hoja de cálculo; reutiliza E4-EXTRAER.
  **Pendiente de diseño.** Medición: celdas correctas y celdas «sin respuesta» justificadas, con su batería sellada.
- **E4-CRUCE**: fusión, cronología, contradicciones deterministas y propuestas del modelo verificadas.
- **E4-DICTAMEN**: cuestiones con **fecha jurídica** propuesta y confirmada (abstención ante transitorias o fechas
  dudosas) → recuperación local → redactor propio (Haiku o Sonnet, T58) → auditoría de ambas citas y de la relación →
  dictamen versionado con aviso y marcado del art. 50.
- **E4-API**: endpoints de la spec §10 con token de servicio y RLS; estimación y confirmación de coste.
- **Medición**: baterías de extracción, contradicciones y dictamen (expedientes del propietario; DGSJFP/DGT solo si su
  reutilización está verificada, criterio de aceptación de la fase; spec §13).

## Fase 5 · Producción

- **E5-SEGURIDAD**: revisión ASVS nivel 2/3 por Codex (auditoría D33) y SBOM. (El OAuth seguro va en la propia tarea de
  integraciones de la web; las huellas de binarios y pesos, en su primer uso, E1.)
- **E5-LEGAL**: comprobar que E0-LEGAL sigue vigente con el producto final (el trabajo legal general está en el plan de
  plataforma y lanzamiento, `2026-12-13-plataforma-y-lanzamiento.md`).
- **E5-DESPLIEGUE** (consume P5-DESPLIEGUE del Plan 8, que es su dueño; aquí, el taller, el OCR y la puerta de salida): hoy la opción D (Mac con túnel, solo demos); para clientes, C (Hetzner + Claude vía Bedrock UE), decidida (plan de empresa §23); antes de la primera pregunta real, el propietario
  crea un proyecto de OpenAI con residencia UE para los embeddings de consulta (D12) y Claude lo acredita;
  A (AWS Madrid) o E (Vercel + Neon) solo con nueva decisión del propietario, con el coste actualizado del plan de empresa §25 (C: 132,46 €/mes en Núremberg; 113,46 € es Helsinki/mes; la estimación
  de 25-45 € de la spec no incluía servidores separados) tras verificar la spec §12; copias con ventana de retención y restauración probada, secretos en
  gestor, observabilidad sin contenido.
  Antes de la fase G, el propietario crea el proyecto de OpenAI en Europa y Claude acredita su residencia y
  el uso de `eu.api.openai.com` para la consulta híbrida de T57. El dominio global solo se permite al medir
  con preguntas públicas de la batería de desarrollo. Nunca se envían preguntas reales por esa vía (D12).
- **E5-BETA**: el motor entra en la beta completa con los diez pilotos del plan de empresa §11; métricas por lote
  publicadas en la página de medición.

## Dependencias y orden

Orden, carril, dependencias y estado de cada tarjeta: solo en `herramientas/tarjetas.json` (tabla generada en [docs/PLANES.md](../../PLANES.md#tarjetas-orden-carril-y-estado); `node herramientas/tarjetas.mjs siguientes`).
Condiciones que no son orden: fase G antes de cualquier expediente real (mientras, solo documentos públicos o del
propietario sin terceros); la fase 4 exige la batería de seudonimización superada (0 identificadores críticos
expuestos); la fase 5 exige E0-LEGAL y las decisiones [P].

Revisiones de gpt-6.3-astra incorporadas: v1 NO APTO (spec §17), v2 NO APTO (§18), v3 APTO CON CAMBIOS, aplicados en
la v4 (§19). Los umbrales de la spec §13 son una propuesta del coordinador, por sellar con el propietario.
