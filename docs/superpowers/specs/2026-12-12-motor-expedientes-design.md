# Motor de expedientes — Documento de diseño (v3)

Fecha: 2026-12-12. Autor: Claude (coordinador). **v3** tras dos revisiones de gpt-6.3-astra (sustituto del
advisor, `xhigh`): v1 NO APTO (12 P1, 6 P2); v2 NO APTO (7 cerrados, 11 parciales, 4 nuevos con 2 P1); esta versión
responde a todo (§17 y §18). Pendiente: segunda revisión y
auditoría D33 de Codex. Depende de `docs/superpowers/specs/2026-12-11-chat-juridico-design.md`.

Relación (13/12/2026): diseño del Plan 3 (`superpowers/plans/2026-12-12-motor-expedientes.md`), dentro del Plan 4
(beta completa). La versión vigente es la v4 (§19). Mapa de planes: `docs/PLANES.md`.

Marcas: **[V]** comprobado (fuente oficial o el repositorio, con referencia); **[O]** diseño u opinión; **[P]** decisión
del propietario; **[X]** por verificar antes de implementar.

## 1. Intención

El propietario, 2026-12-12: que el producto reciba «un expediente completo sobre un caso», lo procese entero, «extraiga
los datos importantes», los cruce y «saque un veredicto», «bajo aviso de que la IA puede cometer errores», y que sepa
«leerlos todos, interpretarlos, extraer datos, anonimizar datos personales». Es la pieza diferencial frente a la
competencia (estudio del 2026-12-12).

**Principio rector:** nada se afirma sin una fuente comprobable por máquina, y **ningún dato del expediente sale del
equipo sin pasar por una sola puerta que solo deja pasar contenido aprobado**.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos (v1 del motor):** ingerir expedientes de hasta 50 documentos y 2.000 páginas (PDF con texto o escaneado, DOCX,
imagen, EML/MSG con adjuntos); convertirlos en pasajes con procedencia; seudonimizar en local con aprobación humana
versionada; extraer hechos con cita literal verificada; cruzarlos (cronología, contradicciones) con verificación de
relación lógica; proponer un dictamen con premisas y ley aplicable **a la fecha jurídica de cada cuestión**; medir todo con
baterías selladas e independientes.

**No objetivos de la v1:** cómputo vinculante de plazos procesales (se muestran plazos y fechas mencionados, no
vencimientos); jurisprudencia (CENDOJ exige acuerdo con el CGPJ [V]); redacción de escritos; firma; LexNET.

**Anti-objetivos:** que el modelo rellene datos ausentes; cualquier salida externa de contenido no aprobado (incluidos el
contador de tokens, los embeddings y los buscadores); ejecutar instrucciones de los documentos (OWASP LLM01 [V]); presentar
el dictamen como asesoramiento definitivo.

## 3. Restricciones

- Reglas del repositorio: TDD, TypeScript estricto, zod en la frontera, mutantes ≥ 85 % por archivo, nada simulado,
  medir con regla sellada y peor de 3 réplicas (CLAUDE.md).
- Gasto: registro `llm_spend` con tope de 50 € (D3) más **reservas por expediente** (§8); presupuesto mensual del
  propietario 200 $ Claude / 100 $ OpenAI [V, D12].
- Despliegue actual: **opción D** (Mac del propietario con túnel, solo demos y expedientes propios o anonimizados) [V,
  decisión del 2026-12-12].
- `src/` de `main` congelado hasta el último brazo de T44; `eval/PRERREGISTRO.md` solo admite enmiendas anteriores a leer
  cifras (enmienda 3) [V]: las reglas nuevas del motor se sellan **después** de esa medición.

## 4. Enfoques considerados

| Enfoque | Decisión |
|---|---|
| A. PDF enteros a Claude con citas nativas por página | Descartado: datos personales sin seudonimizar; y las citas nativas **no son compatibles** con la salida estructurada [V, `docs/conocimiento/paginas/plataforma-claude.md:31`, confirmado por la revisión] |
| B. Todo local, también el razonamiento | Descartado para el razonamiento; sí para lectura, OCR, detección y **recuperación jurídica** |
| **C. Híbrido con puerta de salida única** | **Elegido** [O] |

## 5. Arquitectura

```
web/ (cuentas, UI) ──HTTPS + token de servicio──▶ API del motor (app núcleo, privada)
                                                     │ (el motor es el ÚNICO dueño de documentos y expedientes)
              ┌──────────────── trabajadores sin red (cola en Postgres) ────────────────┐
              │ ingesta → lectura/OCR → representación permitida → detección → correferencia │
              └──────────────────────────────────────────────────────────────────────────┘
                                  │ contenido seudonimizado + aprobación versionada
                                  ▼
              PUERTA DE SALIDA (único proceso con red hacia Anthropic/Bedrock/OpenAI)
              acepta solo `ContenidoAprobado`; registra huella, destino y coste; nunca el contenido
              Recuperación jurídica LOCAL (índice propio de la copia del BOE: trozos T56 + léxico + vectores)
```

- **Dominio puro** (`src/expediente/dominio/`): tipos, cotejador documental, fusión, contradicciones deterministas,
  grafo de premisas; sin red ni base de datos. **Adaptadores** aparte (`src/expediente/adaptadores/`).
- **Taller Python** (`taller/`, `uv`, dependencias fijadas): Docling, OCR, Presidio y GLiNER, como trabajadores **sin
  red** (bloqueo de red a nivel de proceso o contenedor) [O].
- **Cola** en Postgres (`SKIP LOCKED`) con **concesiones temporales** (lease), latido, recuperación tras caída,
  cancelación, **cuarentena** de trabajos que fallan repetidamente e idempotencia de efectos externos; cada concesión
  lleva un **número de generación** y una escritura con una concesión caducada se rechaza; las llamadas externas de
  resultado incierto se concilian por su clave de idempotencia o id de lote antes de repetirlas [O; revisión P2-13].
- **Dueño único**: el motor guarda documentos, páginas, hechos y dictámenes; la web solo guarda cuentas, despachos y
  preferencias, y pide todo lo demás al motor (corrige la duplicación de autoridad detectada).
- **Puerta de salida** (`src/salida/`): ver §6.4.

## 6. Pipeline de un expediente

Estados: `recibido → leyendo → representado → detectado → pendiente_aprobacion → aprobado → analizando → listo |
con_errores | cuarentena`. **Idempotencia por etapa** [O; revisión P1-11, N2 y N5]: cada etapa lleva en su clave
la **huella de su entrada efectiva**, no solo la del original. Las etapas por documento usan `(despacho_id,
expediente_id, documento_sha256, etapa, version_etapa, version_politica, version_diccionario, huella_entrada)`, donde
`huella_entrada` es la de lo que la etapa lee de verdad: la extracción depende de las huellas de los **pasajes aprobados**
(tras corregir el OCR) y de la configuración del modelo. Corregir «100 €» a «1.000 €» y renovar la aprobación cambia
la clave. Las etapas de conjunto (cruce, cuestiones, dictamen) usan la **huella del conjunto de entradas**, que se conoce
**antes** de generar: huellas de todos los pasajes y hechos usados, aprobaciones vigentes, fechas jurídicas confirmadas,
**manifiesto del corpus normativo** (marca de la copia y huella del índice) y **versiones recuperadas**, y configuración
del modelo. Las versiones que acaben citadas se guardan en el dictamen, no en la clave. Añadir un documento, cambiar una
fecha o sincronizar la copia cambia la huella y obliga a regenerar.

### 6.1 Ingesta
- Tipo por contenido (bytes mágicos), lista cerrada; topes por archivo, por expediente, de **píxeles descomprimidos**, de
  adjuntos recursivos y de profundidad de ZIP; topes de CPU, memoria, disco, tiempo y **concurrencia por despacho**
  [O; revisión P2-14].
- Antimalware (ClamAV, GPL-2.0, como programa aparte [V]); PDF cifrados o con JavaScript, rechazados; conversores **sin recursos
  remotos** (sin descarga de imágenes externas, fuentes o enlaces) para evitar SSRF; los conectores (Drive, OneDrive,
  correo) solo pueden llamar a una lista cerrada de destinos [O; revisión P2-14]. Binarios y pesos de modelos se
  verifican por huella **en su primer uso** (E1), no al final.
- Original cifrado e inmutable con sha256 (cadena de custodia); el **nombre del archivo** pasa a ser un id
  (puede contener datos personales) [O; revisión P1-4].

### 6.2 Lectura y representación permitida
**Representación permitida** (lo único que puede seguir adelante; todo lo demás se excluye por defecto) [O; P1-4]:
- Texto del cuerpo de cada página (nativo u OCR local), con posiciones.
- Texto OCR **local** de imágenes, sellos y firmas escaneadas, tratado como texto más (pasa por la detección).
- Cabeceras de correo **solo** remitente, destinatarios, fecha y asunto, que pasan por la detección; conversaciones
  citadas, como texto del cuerpo.

**Excluido siempre de cualquier salida:** metadatos de PDF/DOCX (autor, empresa, historial), EXIF, comentarios, control
de cambios y revisiones, capas ocultas, texto invisible, adjuntos no revisados, imágenes en bruto, códigos QR (se
decodifican en local y su contenido pasa por la detección o se excluye) y firmas digitales (se informa solo «firmado
por certificado» y la validez, verificada en local) [O].

Herramientas: `unpdf`/`pdfjs-dist` (Apache-2.0) para texto nativo [V]; OCRmyPDF (MPL-2.0) + Tesseract `spa` como base
[V], comparado con RapidOCR (Apache-2.0) [V] en un corpus propio; **[X] Ghostscript, que usa OCRmyPDF, es AGPL**:
comprobar si se puede evitar (salida sin PDF/A) o sustituir. Docling (MIT) para estructura, DOCX, EML y MSG [V]. Se evitan
PyMuPDF (AGPL) y `extract-msg` (GPL) [V].

**Pasajes**: cada página se divide en pasajes con id estable `doc/página/párrafo` y su mapa de posiciones al original.

### 6.3 Detección, identidad y correferencia (local)
Tres pasos **separados** [O; revisión P1-6]:
1. **Detección** de menciones: validadores deterministas (DNI/NIE con letra módulo 23, CIF, IBAN mod 97, NSS, teléfono,
   correo, matrícula, catastro), Presidio `ES_NIF`/`ES_NIE` [V], GLiNER multilingüe PII (Apache-2.0) [V], **sin** spaCy `es` (GPL-3.0 [V]) ni el NER CAPITEL
   (inaccesible [V]); si hace falta un NER español, se ajusta `roberta-base-bne` (Apache-2.0 [V]) y el diccionario del expediente (partes que indica el abogado).
2. **Identidad**: a qué persona o entidad real corresponde cada mención. Las menciones **ambiguas** («Sr. Pérez» con dos
   Pérez) quedan sin fusionar y se marcan; las fusiones dudosas exigen confirmación humana.
3. **Correferencia**: marcadores inequívocos por expediente (`[PERSONA_3]`), reservados y estables entre versiones; mapa
   reversible de posiciones originales.

**Cuasi-identificadores** (combinaciones de fecha, cuantía, profesión, órgano y lugar que identifican sin nombre): la
revisión los muestra agrupados y el abogado decide generalizarlos (p. ej. «juzgado de primera instancia de [CIUDAD_1]»)
[O; P1-5]. Riesgo residual declarado en el contrato.

Tabla de equivalencias en el esquema `reid`, cifrada con **clave distinta** de la del contenido (§11) [O; P1-12].

### 6.4 Aprobación versionada y puerta de salida
- **Aprobación** humana obligatoria en v1 [O; P1-5]: el abogado revisa lo detectado por página y aprueba. La aprobación
  queda **vinculada a huellas**: de cada pasaje seudonimizado, del diccionario, de la política, de la versión de los
  detectores y del OCR. Cualquier cambio (documento nuevo, corrección, nuevo OCR, regeneración) **invalida** la
  aprobación de lo afectado y obliga a **revalidar el conjunto** (un documento nuevo puede hacer identificables pasajes
  ya aprobados por combinación) y cada envío pendiente [O; revisión P1-5].
- **Puerta de salida** (`src/salida/`) [O; P1-2]: el único módulo con credenciales y red hacia proveedores externos. Solo
  acepta el tipo `ContenidoAprobado` (marca de tipo que solo crea el módulo de aprobación tras comprobar las huellas
  vigentes). Por ella pasan **todas** las llamadas: modelos, **contador de tokens**, embeddings y reintentos. Registra
  destino, huellas, tamaño y coste, **nunca** el contenido. Test de arquitectura (ninguna otra ruta importa el cliente de
  Anthropic/OpenAI) + comprobación en tiempo de ejecución + **sin red** en los demás procesos.
- También pasan por la puerta las **exportaciones a servicios externos** (calendario, tareas, Docs/Word en la nube;
  `docs/web/INTEGRACIONES-codex.md`), y se aprueba el **contenido final tras editarlo**, no solo el de origen
  [O; revisión P1-2].
- **Observación independiente** del tráfico saliente [O; revisión N4]: los procesos trabajadores corren sin red a nivel
  del sistema (contenedor o `sandbox-exec` sin red); la puerta sale por un proxy con lista de destinos permitidos que
  registra cada conexión; una tarea periódica concilia el registro del proxy con las autorizaciones de la puerta.
- El texto seleccionado en el visor de la web hacia el chat (`docs/web/PROMPT-codex-escritorio.md:99-101`) pasa por la
  misma puerta y solo si está aprobado [V la ruta, O el cambio].

### 6.5 Análisis por documento
- Contrato con Claude [O; P1-10]: **salida estructurada JSON** (no citas nativas) donde cada hecho lleva `pasaje_id` y una
  cita literal; el **cotejador documental** local comprueba la cita contra ese pasaje.
- **Cotejador documental nuevo** (no la normalización del chat) [O; P1-7]: preserva operadores (`<`, `>`, `≤`, `%`,
  signos), unidades, tablas (celda y fila) y el mapa al original; reglas propias para **campos cortos** (fechas,
  cuantías, DNI-marcador) por coincidencia exacta del valor dentro del pasaje con contexto; las cifras del hecho deben
  aparecer en la cita.
- Inyección: documentos solo como datos, sin herramientas, salida validada con zod, batería de ataque (§13).
- Tramos de pasajes bajo 95.000 tokens contados [V, enmienda 3]; caché de prompts; lotes para lo no urgente.

### 6.6 Cruce
- Fusión por identidad confirmada (no por coincidencia de nombre, fecha o importe) [O; P1-6].
- Cronología con fechas inciertas marcadas.
- Contradicciones: deterministas (misma magnitud, valores distintos) y propuestas del modelo; **ambas** pasan la
  verificación de relación (§6.7) antes de mostrarse.

### 6.7 Verificación de relación (premisa → conclusión)
La literalidad no basta: en la mitad de ajuste sellada de contradicciones, 69 de 82 conservan su cita y superan auditor y
juez [V, reproducido por la revisión] [O; P1-8]. Por eso:
- Cada premisa se comprueba en **sujeto, polaridad, cuantía, condición y conclusión** contra su pasaje (comprobaciones
  deterministas donde se pueda; un verificador LLM de implicación donde no, **obligatorio** en el motor). Un error o un
  resultado indeterminado del verificador cuenta como **fallo** (abstención), nunca como aprobado. Además se comprueba
  que el **conjunto** de premisas sostiene la conclusión, no solo cada premisa por separado [O; revisión P1-8].
- **Grafo de dependencias**: una conclusión que depende de una premisa fallida se **retira**, aunque el porcentaje global
  de frases fallidas quede bajo el umbral del 30 % del chat.

### 6.8 Ley aplicable y dictamen
- **Fecha jurídica por cuestión** [O; P1-9]: el modelo propone, para cada cuestión, la fecha que determina la norma
  (celebración del contrato, hecho causante, demanda, resolución) con su fundamento (pasaje); el abogado la confirma. Si
  hay varias fechas posibles o una disposición transitoria en juego, **abstención explicada** para esa cuestión.
- **Recuperación jurídica local con historia** [O; P1-3 y N1]: la unidad que se recupera es la **identidad del
  artículo** (norma y bloque); el texto que se cita sale **siempre de la copia** en la versión vigente a la fecha jurídica
  (`src/core/vigencia.ts` [V]), nunca del índice. Índice léxico sobre **todas las versiones** con su intervalo de
  vigencia y el id de cada trozo `norma#bloque#version#parte` (una versión larga se parte en varios trozos: T56 conserva
  `parte`, `src/indice/trozos.ts:171-183` [V]); como una misma huella vectorial puede salir de bloques distintos (75
  casos en T56 [V, revisión N6]), cada huella guarda **todas sus procedencias**. Los vectores de T57 son una
  **instantánea de redacciones elegidas por fecha** (T56 conserva la marca `derogada`: 83.050 trozos derogados [V,
  revisión N7]), así que la vigencia se resuelve siempre aparte; sirven para encontrar el artículo, no para citarlo. Antes de citar, se valida contra la copia histórica que la versión existía
  en esa fecha y que la norma no estaba derogada. T56 se amplía para exportar versiones con intervalos (tarea E4-INDICE).
  **Ninguna búsqueda externa** con hechos del caso; la copia se sincroniza aparte.
- **Consultas vectoriales** [O; N3]: los vectores son de `text-embedding-3-large`, así que una consulta solo es comparable
  si se codifica con ese modelo: la consulta (formulada sobre texto aprobado) pasa por la puerta hacia un proyecto UE de
  OpenAI [V residencia UE de embeddings]; si no se autoriza, el motor usa solo el índice léxico.
- Redacción separada de la del chat: conclusión, premisas numeradas con sus citas del expediente (pasaje) y de la ley
  (norma, artículo, versión a la fecha jurídica); auditoría de ambas y verificación de relación (§6.7).
- Aviso permanente de que la IA puede equivocarse, modelo, fecha y versión del motor; marcado de contenido generado por
  IA (art. 50.2 del Reglamento de IA) [X EUR-Lex, revisión P2-17].
- El dictamen es una versión con sus entradas (huellas); nunca se sobrescribe.

## 7. Datos (Postgres)

Esquema `expediente` (contenido seudonimizado) y esquema `reid` (equivalencias), cada uno con su rol. Todas las tablas
llevan `despacho_id` y `expediente_id` en clave compuesta y **RLS forzada** con contexto **transaccional**
(`SET LOCAL app.despacho_id`, `app.usuario_id` y `app.asunto_id`), también para trabajadores, almacén, cachés y
reidentificación; el almacén de objetos autoriza cada lectura contra la misma regla [O; P1-11]. La web deja de ser
autoridad sobre expedientes: hoy la rama de la web crea expedientes propios (`escritura.ts:39` [V, revisión]); una
tarea de migración los pasa al motor (`docs/web/EXPEDIENTE-codex.md` ya pide el adaptador). Permisos **por
asunto** (miembros asignados), no solo por despacho; cada operación se autoriza.

Tablas: `expedientes`, `documentos`, `paginas`, `pasajes`, `menciones`, `identidades`, `aprobaciones` (huellas y
versiones), `hechos`, `premisas`, `relaciones`, `contradicciones`, `cuestiones` (con fecha jurídica), `dictamenes`,
`trabajos` (lease, intentos, cuarentena), `salidas` (registro de la puerta, sin contenido), `reservas_expediente`,
`auditoria`; en `reid`: `equivalencias`.

## 8. Modelos y coste

- Estimación antes de lanzar (por la puerta de salida, porque el contador recibe contenido [V, revisión P1-2]); tope y
  **reserva por expediente** además de la global de `llm_spend` (hoy `budget.ts:51-85` solo tiene la global [V]) [O].
- Haiku por defecto; Sonnet como redactor opcional (T58 [V]). Haiku cuesta **5 veces más** por encima de 100.000
  tokens de entrada [V]: los tramos bajo 95.000 tokens lo evitan; con Bedrock UE, +10 % [V].
- Embeddings para el índice jurídico: los de T57 (ya pagados, sobre texto público del BOE) [V]; embeddings de contenido
  del expediente solo locales o por la puerta [O].

## 9. Seguridad

Objetivo ASVS nivel 2, y nivel 3 en autenticación, control de acceso y claves [O].

**Fase previa obligatoria (antes de cualquier expediente real; antes era P0 de la Fase 5) [O; P1-1]:** RLS por asunto con
pruebas de fuga; cifrado de sobre con claves separadas; puerta de salida; aprobación versionada; trabajadores sin red;
borrado verificable (§11); MFA; registros por lista permitida; contrato de encargo y EIPD base aprobados por el
propietario. Hasta cumplirla, solo documentos públicos (resoluciones publicadas en el BOE) o documentos propios del
propietario sin terceros.

**Además:** OAuth con vinculación comprobada de cuentas, permisos incrementales, revocación y separación entre despachos
**desde la primera integración** [O; P2-15]; **registros por lista permitida** (hoy `run.ts:223-233` registra mensajes y
trazas de excepción [V, revisión]: se corrige en el motor y se anota para el chat); ninguna anotación de datos reales en
Git; cadena de suministro: dependencias, binarios y pesos verificados por huella, licencias revisadas (Ghostscript),
SBOM [O; P2-14].

## 10. API del motor

Crear expediente, subir documentos (en partes, sha256), estado (SSE), detección y aprobación, análisis (estimación →
confirmación → lanzamiento), dictámenes por versión, cancelación, borrado. Token de servicio + `despacho_id`,
`usuario_id` y `expediente_id` firmados por la web; el motor autoriza cada operación por asunto.

## 11. Claves, retención y borrado

- Clave maestra (Llavero en desarrollo; KMS o gestor de secretos en producción) → **dos claves por expediente**:
  contenido y equivalencias [O; P1-12].
- **Retención por categoría** (originales, pasajes, derivados, temporales, registros) configurable por el despacho.
- **Borrado verificable**: claves del expediente, objetos, derivados y temporales; las **copias de seguridad** tienen una
  ventana de retención declarada tras la cual el dato desaparece también de ellas; prueba periódica de que una
  restauración posterior al borrado no devuelve el expediente [O; P1-12]. Durante esa ventana, las **claves** de
  expediente viven en un almacén de claves con copias propias más cortas, de modo que el borrado de la clave deja
  ilegible la copia de datos; y un **registro de borrados** se aplica obligatoriamente antes de servir cualquier
  restauración.

## 12. Despliegue

- **Ahora: D** (decisión del propietario): Mac con túnel, solo demos y expedientes propios o anonimizados; la API directa
  de Anthropic procesa en EE. UU. [V], así que ningún expediente real de un cliente.
- **Para clientes: C** — Hetzner (UE) + Claude vía **Bedrock UE** pagado por uso (~25-45 €/mes fijos) [O]; antes de
  elegirla, verificar regiones efectivas de inferencia, modelos disponibles, retención, subencargados, transferencias,
  lotes, gestión de claves y si 16 GB bastan para OCR, y medir el coste operativo completo [X; revisión P2-16]. Ya
  comprobado: Haiku 5.5 y Sonnet 5.5 están en los perfiles UE de Bedrock (origen Frankfurt, destinos con España) [V];
  Hetzner no tiene Postgres gestionado [S] (`docs/conocimiento/paginas/expedientes.md`).
- A (AWS completo) solo si un cliente exige ENS o proveedor único; el ENS del proveedor **no** acredita al producto [O].

## 13. Pruebas y medición

Los umbrales de esta tabla son la propuesta que se sellará; pueden cambiar **solo** antes de sellarlos.

Las reglas se sellan **después** del último brazo de T44 (congelación del prerregistro) [V]. Conjuntos **separados**:
desarrollo y evaluación final (nunca vistos al ajustar) [O; P2-18].

| Batería | Métrica y umbral bloqueante (a sellar) |
|---|---|
| Seudonimización | **0 identificadores críticos expuestos** (con dígito de control) en todo el conjunto; recall de nombres por mención ≥ 97 %; fugas medidas **por expediente y por mención**, con intervalo de confianza: con 10 expedientes y 0 fugas, el límite superior unilateral al 95 % aún es 25,9 % [V, revisión], así que el tamaño se fija para que ese límite baje del umbral elegido |
| OCR | Tasa de error de carácter ≤ 2 % y **errores críticos** (cifras, fechas, DNI) ≤ 0,5 % en el peor motor elegido |
| Extracción | Precisión de hechos verificados ≥ 95 %; cobertura ≥ 80 %; errores técnicos ≤ 2 %; retiradas informadas |
| Contradicciones | Precisión ≥ 90 % y recall ≥ 70 % tras la verificación de relación |
| Dictamen | Norma, artículo y versión correctos a la fecha jurídica ≥ 95 %; **conclusión coincidente con la oficial ≥ 80 %**, con el límite inferior del intervalo al 95 % por encima de 70 % (el tamaño de la batería se fija para ello); abstenciones indebidas ≤ 10 %. Fuentes: DGSJFP y DGT **solo si su reutilización se verifica antes**; es criterio de aceptación de E4: sin esa verificación la batería usa solo expedientes y resoluciones del propietario [V: hoy sin verificar, `reutilizacion-fuentes.md`; revisión P2-18] |
| Inyección | 0 seguimientos de instrucciones incrustadas |
| Fugas de salida | 0 peticiones externas con contenido no aprobado, comprobado **por petición** (no por conexión: una conexión HTTPS lleva varias): el proxy registra cada petición con la **huella del cuerpo enviado**, y cada una se concilia con una autorización de la puerta cuya huella coincida [revisión N4] |

Datos reales del propietario, nunca comiteados; en Git solo anotaciones sin datos reales.

## 14. Cumplimiento legal [O; texto legal por ratificar por un profesional]

- El despacho es **responsable**; el producto, **encargado** (RGPD art. 28): contrato, instrucciones, confidencialidad,
  art. 32, **subencargados listados**, asistencia, borrado.
- Bases de licitud por tipo de dato: arts. 6, 9 (categorías especiales; p. ej. 9.2.f) y 10 RGPD, y art. 10 LOPDGDD para
  condenas; **terceros afectados** (contraparte, testigos): el consentimiento del cliente no les cubre [O; P2-17].
- **EIPD** obligatoria (lista de la AEPD: categorías especiales y condenas) [V]; el producto aporta una base **por
  tratamiento** (lectura y OCR, seudonimización, envío a modelos, integraciones), con su justificación.
- **Brechas**: aviso al despacho en ≤ 24 h con lo necesario para que notifique a la AEPD en 72 h; registro de incidentes
  [O].
- Derechos de los interesados, transferencias (SCC si hay inferencia fuera de la UE), secreto profesional del abogado,
  uso de datos para evaluación solo con base legal y sin datos reales en el repositorio.
- **Reglamento de IA**: con la finalidad declarada (asistir al abogado) probablemente no es alto riesgo por el Anexo III
  8(a) [V texto] [O]; transparencia y marcado del art. 50 y alfabetización del art. 4 [V/S] [X EUR-Lex]. Las
  obligaciones y **excepciones** del art. 50.2 son **criterio de aceptación vinculante** de E0-LEGAL: el texto aplicable
  (EUR-Lex), la decisión sobre si aplica alguna excepción y la forma del marcado quedan escritos y ratificados antes de
  la Fase 5; sin eso no se abre a clientes [P; revisión P2-17]. Opinión jurídica escrita antes de abrir a clientes [P]; D35: revisión propia escrita y declarada como tal.
- **ENS** no obligatorio para vender a despachos; sí a la Administración [V]. Circular 3/2026 del CGAE: el abogado responde
  aunque falle la herramienta [V].

## 15. Decisiones pendientes del propietario [P]

1. Plataforma para clientes: **C** (recomendada) o A, y cuándo; abrir cuenta de AWS si C.
2. Aportar expedientes y escaneados reales para las baterías, con la base legal adecuada (o propios sin terceros).
   **Resuelto (D35):** expedientes creados por nosotros, sin datos de personas reales; cifras «sobre expedientes sintéticos».
3. Opinión jurídica (Reglamento de IA) y textos: contrato de encargo, EIPD base, privacidad. **Resuelto (D35):**
   revisión propia con fuentes oficiales, declarada como tal.
4. Pedir ZDR a Anthropic/AWS y OpenAI cuando haya clientes.
5. Túnel de la opción D: proveedor y cuenta gratuita.

## 16. Riesgos

| Riesgo | Mitigación |
|---|---|
| Fuga de un dato personal | Representación permitida, detección en capas, aprobación por huellas, puerta de salida única, procesos sin red, batería con 0 críticos |
| Atribución falsa por fusionar personas | Identidad y correferencia separadas; ambiguas sin fusionar; confirmación humana |
| Cita literal que no prueba la conclusión | Verificación de relación y grafo de dependencias |
| Ley aplicada a una fecha equivocada | Fecha jurídica por cuestión con fundamento; abstención ante transitorias |
| Búsqueda que filtra hechos | Recuperación jurídica solo local |
| Borrado que no borra | Claves separadas, retención de copias, prueba de restauración tras borrado |
| Licencias copyleft en la pila (Ghostscript AGPL) | Verificación en E0; alternativa o aislamiento |
| Coste por expediente | Reserva por expediente, estimación previa, lotes, caché |

## 17. Respuesta a la revisión de gpt-6.3-astra (v1 → v2)

| Hallazgo | Dónde se resuelve |
|---|---|
| P1-1 datos reales antes de garantías | §9 fase previa obligatoria; plan E0 |
| P1-2 salidas fuera de control | §6.4 puerta de salida; §8 contador por la puerta |
| P1-3 búsquedas al BOE con hechos | §6.8 recuperación local |
| P1-4 superficies documentales | §6.1 nombre de archivo; §6.2 representación permitida |
| P1-5 aprobación obsoleta | §6.4 aprobación por huellas; §6.3 cuasi-identificadores |
| P1-6 variantes que alteran hechos | §6.3 detección/identidad/correferencia; §6.6 |
| P1-7 normalización que cambia el sentido | §6.5 cotejador documental; incidencia 0007 para el chat |
| P1-8 literalidad insuficiente | §6.7 verificación de relación y grafo |
| P1-9 fecha de los hechos | §6.8 fecha jurídica por cuestión |
| P1-10 citas nativas + salida estructurada | §4 y §6.5 JSON con `pasaje_id` |
| P1-11 aislamiento | §5 dueño único; §6 idempotencia; §7 claves compuestas y RLS transaccional |
| P1-12 borrado criptográfico | §11 |
| P2-13 cola | §5 lease, cancelación, cuarentena |
| P2-14 recursos y suministro | §6.1 topes y SSRF; §9 cadena de suministro; §8 reservas |
| P2-15 OAuth y registros | §9 |
| P2-16 despliegue | §12 verificaciones de C |
| P2-17 cumplimiento | §14 |
| P2-18 medición | §13 |

## 18. Respuesta a la segunda revisión (v2 → v3)

| Hallazgo | Estado en v2 | Dónde se resuelve en v3 |
|---|---|---|
| P1-1 | Parcial (MFA, E0-LEGAL) | Plan: G-MFA y aceptación de G condicionada a E0-LEGAL |
| P1-2 | Parcial (integraciones, contenido editado) | §6.4 exportaciones por la puerta y aprobación del contenido final |
| P1-5 | Parcial (combinación entre pasajes) | §6.4 revalidación del conjunto; plan sin «por defecto» |
| P1-8 | Parcial (implicación obligatoria) | §6.7 obligatoria, indeterminado = fallo, comprobación conjunta |
| P1-11 | Parcial (contexto, autoridad web) | §7 usuario y asunto, almacén autorizado, migración de la web |
| P1-12 | Parcial (ventana de copias) | §11 claves aparte y registro de borrados antes de restaurar |
| P2-13 | Parcial (concesión caducada) | §5 generación de concesión y conciliación |
| P2-14 | Parcial (conectores, huellas) | §6.1 destinos cerrados; huellas en el primer uso |
| P2-15 | Parcial (OAuth en E5) | Plan: OAuth seguro dentro de la tarea de integraciones |
| P2-17 | Parcial (EIPD, art. 50.2, brechas) | §14 |
| P2-18 | Parcial (umbrales) | §13 umbrales propuestos para todas las baterías |
| N1 índice sin historia | Nuevo P1 | §6.8 identidad del artículo, texto siempre de la copia a la fecha jurídica, índice léxico con todas las versiones |
| N2 idempotencia de conjunto | Nuevo P1 | §6 claves por etapa con huella del conjunto |
| N3 vectores no comparables | Nuevo P2 | §6.8 consultas por la puerta al mismo modelo o solo léxico; T57 verificado completo (528.210 vectores, 0 errores) |
| N4 prueba circular de fugas | Nuevo P2 | §6.4 proxy con registro independiente y conciliación; §13 |

## 19. Respuesta a la tercera revisión (v3 → v4)

gpt-6.3-astra, 2026-12-12: **APTO CON CAMBIOS** (10 cerrados, 5 parciales, 0 abiertos; nuevos N5 P1, N6 P2, N7 P3),
con una lista cerrada de cambios aplicable sin otra revisión de diseño. Aplicados en esta versión:

| Hallazgo | Dónde se resuelve en v4 |
|---|---|
| N5 reutilización de hechos tras corregir el OCR | §6 `huella_entrada` por etapa (pasajes aprobados y configuración del modelo) |
| N2 versiones «citadas» desconocidas antes de generar | §6 manifiesto del corpus y versiones recuperadas en la clave; las citadas, en el dictamen |
| N6 identidad de trozos | §6.8 y E4-INDICE: `norma#bloque#version#parte` y todas las procedencias por huella |
| N7 descripción de T57 | §6.8 instantánea de redacciones elegidas por fecha; vigencia siempre aparte |
| N4 conciliación por petición | §13 y G-PROXY: por petición, con huella del cuerpo |
| P1-11 migración de la web | §7 y plan G-WEB-MIGRACION |
| P2-18 umbral del dictamen y DGSJFP/DGT | §13 acierto ≥ 80 % (límite inferior > 70 %); reutilización como criterio de E4 |
| P2-17 art. 50.2 | §14 criterio de aceptación vinculante de E0-LEGAL antes de la Fase 5 |

