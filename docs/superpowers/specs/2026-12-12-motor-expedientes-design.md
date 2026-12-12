# Motor de expedientes — Documento de diseño (v1)

Fecha: 2026-12-12. Autor: Claude (coordinador). Estado: **borrador para revisión** (gpt-6.3-astra como sustituto del
advisor, después auditoría D33 de Codex). Depende de `docs/superpowers/specs/2026-12-11-chat-juridico-design.md` (el chat
verificable sobre el BOE) y lo amplía hacia el **objetivo final** del propietario.

Marcas: **[V]** comprobado en fuente oficial o en el repositorio (con referencia); **[O]** opinión o diseño propio;
**[P]** decisión pendiente del propietario; **[X]** por verificar antes de implementar.

## 1. Intención

El propietario, 2026-12-12: «que nuestro chat sea capaz de recibir un expediente completo sobre un caso y poder procesarlo
todo, extraer los datos importantes, y cruzarlos para poder sacar un veredicto […] bajo aviso de que la IA puede cometer
errores […] se comporte como un abogado»; «analizar un expediente completo con variedad de documentos […] leerlos todos,
interpretarlos, extraer datos, anonimizar datos personales». Es la pieza que diferencia al producto: los competidores
ofrecen «expedientes inteligentes» en sus planes altos (Maite, Iberley) [V, estudio de competencia 2026-12-12], pero
ninguno publica una cadena de evidencia por afirmación con página de origen y ley vigente.

**Principio rector (heredado del chat):** nada se afirma sin una fuente comprobable por máquina. Cada dato extraído lleva
documento, página y cita literal verificada; cada norma, su artículo y versión vigente del BOE verificados; lo que no se
pueda verificar se retira y se dice.

## 2. Objetivos, no objetivos y anti-objetivos

**Objetivos (v1 del motor):**
1. Ingerir un expediente de hasta **50 documentos y 2.000 páginas** en total, en PDF con texto, PDF escaneado, DOCX, imagen
   (JPG/PNG/TIFF/HEIC) y correo (EML/MSG con adjuntos).
2. Convertir cada documento en **páginas de texto con procedencia** (documento, página, posición) y marca de método
   (texto nativo u OCR, con confianza).
3. **Seudonimizar** datos personales **en local** antes de que cualquier texto salga hacia un modelo externo, con tabla de
   equivalencias cifrada y revisión humana.
4. **Extraer** hechos, partes, fechas, cuantías, plazos mencionados, pretensiones y documentos citados, cada uno con su
   cita literal verificada.
5. **Cruzar**: cronología única, mapa de partes y **contradicciones** entre documentos.
6. **Dictamen**: conclusión razonada con premisas numeradas que citan el expediente (documento y página) y la ley (artículo
   y versión del BOE, por el pipeline del chat), con el aviso permanente de que la IA puede equivocarse.
7. **Medir antes de afirmar**: baterías selladas para seudonimización, extracción, contradicciones y dictamen.

**No objetivos de la v1:** cómputo vinculante de plazos procesales (días hábiles, agosto, festivos autonómicos y locales:
se muestran las fechas y plazos **mencionados**, no se calculan vencimientos) [O]; jurisprudencia (CENDOJ exige acuerdo
con el CGPJ [V, spec del chat §6]); redacción de escritos procesales; firma electrónica; presentación por LexNET.

**Anti-objetivos:** que el modelo «rellene» datos que no están en el expediente; enviar a un modelo externo un dato
personal sin seudonimizar; ejecutar instrucciones contenidas en los documentos (inyección de prompts, OWASP LLM01 [V]);
presentar el dictamen como asesoramiento definitivo.

## 3. Restricciones

- Reglas del repositorio: TDD, TypeScript estricto, zod en la frontera, mutantes ≥ 85 % por archivo, datos reales (nada
  simulado), medir con 3 réplicas y regla sellada antes de afirmar (CLAUDE.md, `metodo-evaluacion.md`).
- Gasto: tope de 50 € del registro `llm_spend` (D3) para desarrollo y medición; presupuesto mensual del propietario:
  200 $ Claude, 100 $ OpenAI [V, DECISIONES D12].
- Modelos: Haiku 5.5 por defecto; Sonnet 5.5 como redactor opcional (T58) [V]; modelos **locales** permitidos [V, D12].
- Desarrollo en el MacBook del propietario (Apple Silicon, 18 núcleos) con Postgres 17 en colima [V].
- `src/` de `main` congelado hasta el último brazo de la medición de T44 (enmienda 3) [V]: este diseño se implementa
  después.

## 4. Enfoques considerados

| Enfoque | Pros | Contras | Decisión |
|---|---|---|---|
| A. Enviar los PDF enteros a Claude (bloques `document` con citas nativas por página) | Simple; citas `page_location` nativas [V, docs Claude] | Los datos personales salen sin seudonimizar; coste alto en expedientes largos; sin control del OCR | Descartado (RGPD y secreto profesional) |
| B. Todo local (OCR, NER y un LLM local para razonar) | Nada sale del equipo | Calidad de razonamiento jurídico muy inferior; hardware | Descartado para el razonamiento; **sí** para OCR y detección |
| **C. Híbrido: lectura y seudonimización locales; razonamiento externo sobre texto seudonimizado, con citas verificadas en local** | Datos personales protegidos; mejor razonamiento; verificación determinista | Más piezas; la seudonimización debe medirse | **Elegido** [O] |

## 5. Arquitectura

```
web/ (Next, cuentas, UI)  ──HTTPS + token de servicio──▶  API del motor (Next route handlers en la app núcleo)
                                                              │ encola trabajos (Postgres)
                                                              ▼
                     ┌──────────── trabajadores (procesos separados, cola en Postgres) ────────────┐
                     │ ingesta → extracción/OCR → seudonimización → [revisión humana] → análisis    │
                     │   (Node)      (Python: Docling/OCRmyPDF)    (Python: Presidio/GLiNER + reglas)   (Node: LLM) │
                     └──────────────────────────────────────────────────────────────────────────────┘
        Postgres 17 (esquema `expediente`, RLS por despacho)      Almacén de objetos cifrado (sha256)
        Tabla de equivalencias en esquema `reid` con clave propia  Registro de gasto `llm_spend` (existente)
```

- **Núcleo TypeScript** (`src/expediente/`): dominio puro (tipos, verificación de citas, fusión, contradicciones
  deterministas) sin red ni base de datos, como `src/core/` del chat [V, spec del chat §5].
- **Taller Python** (`taller/`, carpeta nueva de primer nivel, con su `pyproject.toml` y `uv`): solo lo que no existe en
  Node con calidad suficiente: Docling, OCRmyPDF/Tesseract, Presidio y GLiNER. Se invoca como **trabajador** que lee de
  la cola, nunca desde una petición web. Sin red saliente [O].
- **Cola**: tabla `expediente.trabajos` con `FOR UPDATE SKIP LOCKED`, reintentos acotados, idempotencia por
  `(documento_sha256, etapa, version_etapa)` [O]. Sin Redis: menos piezas.
- **Almacén de objetos**: en desarrollo, carpeta local fuera del repositorio (`~/.local/state/n8njuridico/expedientes`);
  en producción, S3 compatible. Nombre por sha256 del contenido; cifrado de sobre (§11).
- **La web** (`web/`, rama `codex/web-workspace`) ya define el contrato `POST /api/expedientes/:id/analisis` tras la
  bandera `WEB_ANALISIS_EXPEDIENTE` [V, `docs/web/PROMPT-codex-escritorio.md`]: el motor lo implementa (§10).

## 6. Pipeline de un expediente

Cada etapa es idempotente, guarda su versión y puede repetirse sin duplicar. Estados visibles para el usuario:
`recibido → leyendo → seudonimizando → pendiente_revision → analizando → listo | con_errores`.

### 6.1 Ingesta
- Validación del tipo **por contenido** (bytes mágicos), no por extensión; lista cerrada de tipos; tope por archivo
  (100 MB) y por expediente (configurable) [O].
- **Antimalware** con ClamAV en el trabajador antes de abrir el archivo [O] [X licencia y actualización de firmas].
- PDF cifrados o con JavaScript: se rechazan con mensaje claro. Archivos comprimidos (ZIP): se expanden con límites de
  tamaño, número y profundidad (bomba ZIP) [O].
- Correo: cada adjunto es un documento hijo con su procedencia (`correo → adjunto`).
- Huella sha256 del original; el original se guarda cifrado e inmutable (cadena de custodia).

### 6.2 Lectura y OCR
- **PDF con texto**: `unpdf`/`pdfjs-dist` (Apache-2.0) en Node, texto con posición por página [V licencia]. Se evita
  PyMuPDF por la AGPL [V].
- **Detección de página escaneada**: menos de N caracteres útiles por página o texto ilegible → OCR de esa página.
- **OCR**: OCRmyPDF (MPL-2.0) + Tesseract `spa` como base [V licencias]; se compara con RapidOCR/PaddleOCR (Apache-2.0)
  sobre un corpus propio de 50 páginas antes de fijar (§13) [O]. La salida conserva página y cajas.
- **Estructura** (tablas, encabezados, orden de lectura en maquetas complejas): Docling (MIT) [V], que además lee DOCX,
  imágenes, EML y MSG [V].
- **DOCX**: conversión a PDF con LibreOffice sin interfaz para conservar páginas [O] [X versión y licencia MPL]; si falla,
  `mammoth` (BSD-2) sin páginas, marcando «sin paginación».
- **Correo**: `postal-mime` (MIT-0) y `@kenjiuno/msgreader` (Apache-2.0) [V]; cada parte es una «página» lógica.
- Cada página guarda: texto, método (`nativo|ocr`), confianza media del OCR y una huella del texto.

### 6.3 Seudonimización (local, antes de cualquier salida)
**Base legal y criterio:** los datos seudonimizados siguen siendo personales y la información adicional debe guardarse
aparte con medidas técnicas (RGPD art. 4.5; guía de anonimización de la AEPD) [V]. Por eso: tabla aparte, cifrada, con
clave distinta y acceso mínimo.

1. **Detectores en capas** [O]:
   - Deterministas con validación: DNI/NIE (letra de control módulo 23), CIF, IBAN (mod 97), NSS, teléfonos españoles,
     correos, matrículas, números de cuenta, referencias catastrales, números de procedimiento si identifican.
   - Presidio con `ES_NIF`/`ES_NIE` [V] como segunda opinión.
   - Modelo local para nombres, direcciones y organizaciones: GLiNER multilingüe PII (Apache-2.0) [V] y un NER español
     [X licencia de los modelos del BSC/PlanTL y de spaCy `es`].
   - Diccionario del expediente: los nombres de las partes que el abogado indica al crear el expediente.
2. **Sustitución coherente por expediente**: `[PERSONA_3]`, `[DNI_1]`, `[DIRECCION_2]`, `[EMPRESA_1]`… La misma entidad
   recibe siempre el mismo marcador en todo el expediente (resolución de variantes: «Juan Pérez», «Sr. Pérez», «J. Pérez»).
3. **Lo que no se seudonimiza** por defecto, porque el razonamiento lo necesita: fechas (plazos), cuantías, órganos
   judiciales, normas citadas, profesiones relevantes. Configurable por expediente (p. ej. fechas de nacimiento sí) [O].
4. **Revisión humana obligatoria por defecto** antes de la primera salida externa: la web muestra cada página con lo
   detectado resaltado; el abogado añade o quita; las correcciones alimentan el diccionario del expediente [O].
5. **Riesgo residual declarado**: hechos únicos pueden reidentificar sin la tabla [V, informe]; el contrato y el aviso lo
   dicen.
6. **Reidentificación**: solo al mostrar al usuario autorizado, en el servidor, nunca en lo que se envía a un modelo ni en
   los registros.

### 6.4 Análisis por documento (LLM, sobre texto seudonimizado)
- Entrada: las páginas de **un** documento como bloques de contenido propio, una página por bloque, con **citas nativas**
  activadas (`content_block_location` → documento y página) [V, docs Claude: el tipo de cita depende del tipo de
  documento]. [X] Comprobar en la documentación si las citas son compatibles con la salida estructurada; si no, dos
  llamadas: extracción con citas en texto y normalización a JSON sin modelo.
- Salida: lista de **hechos** tipados (fecha, parte, cuantía, plazo mencionado, pretensión, hecho narrado, documento
  citado, resolución), cada uno con cita literal y página.
- **Verificación determinista** (como `src/core/audit.ts` del chat [V]): la cita debe aparecer literalmente en la página
  seudonimizada indicada (misma normalización del chat, ≥ 25 caracteres y ≥ 4 palabras [V, Global Constraints del plan
  1]); las cifras del hecho deben estar en la cita. Lo que no se verifica se retira y se cuenta.
- Documentos largos: por tramos de páginas bajo el límite de 95.000 tokens contados de la evaluación [V, enmienda 3];
  caché de prompts para el contexto común; API por lotes (50 %) para expedientes no urgentes [V, plataforma].
- Defensa contra inyección: el texto del documento va solo como documento; instrucciones del sistema explícitas; sin
  herramientas; salida validada con zod; una batería de documentos con instrucciones incrustadas (§13) [O; OWASP LLM01 V].

### 6.5 Cruce del expediente
- **Fusión** de entidades y hechos entre documentos (mismo marcador, misma fecha, misma cuantía), con la lista de
  documentos que respaldan cada hecho.
- **Cronología**: hechos fechados ordenados; fechas inciertas marcadas.
- **Contradicciones**: primero deterministas (misma magnitud con valores distintos: fechas, cuantías, identidades de
  partes); después el modelo propone contradicciones narrativas, que solo se muestran si sus dos citas se verifican.
- Cada contradicción: los dos hechos lado a lado con sus citas y páginas.

### 6.6 Dictamen
1. El modelo formula las **cuestiones jurídicas** del caso a partir de los hechos verificados.
2. Cada cuestión pasa por el **pipeline del chat** (planificador → búsqueda en la copia del BOE → evidencia vigente a la
   fecha relevante → verificador) [V, spec del chat §5.1]. La fecha de referencia es la de los hechos, no la de hoy.
3. El redactor (Haiku o Sonnet por T58 [V]) escribe: conclusión, premisas numeradas, y para cada premisa sus citas del
   expediente (documento, página) y de la ley (norma, artículo, versión). **Auditoría** de ambas clases de cita con las
   reglas del chat; si cae por debajo del umbral, abstención explicada.
4. Aviso permanente: «La IA puede equivocarse: coteje siempre las fuentes antes de usarlo». Indica el modelo, la fecha y
   la versión del motor (transparencia del art. 50 del Reglamento de IA [V, fuente secundaria] [X EUR-Lex]).
5. El dictamen es una **versión**: se guarda con sus entradas (huellas) y puede regenerarse; nunca se sobrescribe.

## 7. Datos (Postgres, esquema `expediente`)

| Tabla | Contenido principal |
|---|---|
| `despachos`, `miembros` | Inquilino y usuarios (vienen de `web`; el motor solo recibe el `despacho_id` autenticado) |
| `expedientes` | Título, despacho, estado, configuración de seudonimización, fecha de referencia |
| `documentos` | sha256, tipo real, tamaño, origen (subida, Drive, OneDrive, correo), padre (adjunto), estado |
| `paginas` | documento, número, texto **seudonimizado**, método, confianza, huella |
| `entidades` | expediente, tipo, marcador; **sin** el valor real |
| `menciones` | entidad, página, posición (para resaltar en la revisión) |
| `hechos` | tipo, valor normalizado, cita literal, documento, página, verificado, motivo de retirada |
| `contradicciones` | par de hechos, tipo, origen (determinista/modelo), verificada |
| `dictamenes` | versión, entradas (huellas), texto, premisas, citas, auditoría, modelo, coste |
| `trabajos` | etapa, estado, intentos, error, tiempos (cola) |
| `auditoria` | quién, qué, cuándo (sin contenido del expediente) |

Esquema aparte **`reid`**: `equivalencias(expediente, marcador, valor_cifrado, clave_id)`; rol propio; solo el servicio
de reidentificación lo lee [O]. **RLS** con `FORCE ROW LEVEL SECURITY` en todas las tablas por `despacho_id`, y tests de
fuga entre despachos [O; recomendación del informe de seguridad].

## 8. Modelos, coste y gasto

- Estimación **antes** de lanzar un análisis (tokens contados por la API gratuita de conteo [V, nota de plataforma]) y
  tope por expediente configurable; el usuario ve la estimación y confirma.
- Todo cargo pasa por `llm_spend` y su reserva [V, `src/llm/budget.ts`].
- Orden de magnitud [O, por verificar con medición]: un expediente de 300 páginas (~150.000 tokens) con Haiku ≈ céntimos
  en extracción; el dictamen con Sonnet ≈ decenas de céntimos.
- Embeddings (si se usan para buscar dentro del expediente): modelo local o proyecto UE de OpenAI [V, residencia UE de
  OpenAI existe por proyecto, con 10 % de sobrecoste] [X elegibilidad de embeddings].

## 9. Seguridad (controles, por prioridad)

Objetivo: OWASP ASVS nivel 2 en general y nivel 3 en autenticación, control de acceso y claves (hay datos de salud y de
condenas) [O; ASVS V].

**P0, antes del primer expediente real:**
1. RLS por despacho con pruebas automáticas de fuga; el motor nunca se conecta como superusuario.
2. Cifrado: TLS 1.3 y HSTS; disco cifrado; **cifrado de sobre** de originales, páginas y tabla `reid` con clave de datos
   por expediente, protegida por una clave maestra (KMS en producción; Llavero de macOS en desarrollo) [O].
3. Seudonimización local con revisión humana antes de la primera salida externa (§6.3).
4. MFA obligatoria en cuentas de despacho (TOTP o passkeys); Argon2id; sesiones `HttpOnly`/`Secure`/`SameSite` con
   rotación [O].
5. Archivos: tipo por contenido, antimalware, límites, extracción en un proceso aislado sin red [O].
6. Inyección de prompts: documentos como datos, sin herramientas, salida validada, batería de ataque [O, OWASP LLM01 V].
7. Proveedor de LLM: sin entrenamiento, retención mínima (ZDR si se concede), región UE en producción (§12) [V términos].
8. Token de servicio entre `web` y el motor; el motor no es accesible desde Internet [O].

**P1:** OAuth con permisos mínimos y tokens cifrados (`docs/web/INTEGRACIONES-codex.md`); registro de auditoría inmutable
sin contenido; retención y **borrado verificable** (destrucción de la clave del expediente: crypto-shredding); copias
cifradas con restauración probada; SBOM, dependencias fijadas, escaneo y rotación de secretos [O].

**P2:** clave gestionada por el cliente (BYOK), prueba de penetración externa anual, programa de divulgación [O].

## 10. API del motor (contrato con la web)

- `POST /api/expedientes` (crear), `POST /api/expedientes/:id/documentos` (subida en partes, sha256), `GET …/estado`
  (SSE de progreso por etapa), `GET …/revision` y `POST …/revision` (seudonimización), `POST …/analisis` (estimación →
  confirmación → lanzamiento), `GET …/dictamenes/:version`, `DELETE /api/expedientes/:id` (borrado con crypto-shredding).
- Autenticación: token de servicio + `despacho_id` y `usuario_id` firmados por la web; el motor aplica RLS con ellos.
- Errores en español, con qué pasó y cómo seguir. Validación zod en la entrada.

## 11. Gestión de claves

- Jerarquía: clave maestra (KMS / Llavero) → clave de expediente (aleatoria, cifrada con la maestra) → datos.
- Rotación de la maestra sin descifrar datos (re-cifrado de las claves de expediente).
- Borrado de un expediente = borrado de su clave + borrado de objetos + entradas de auditoría del borrado.

## 12. Despliegue

**Desarrollo:** el MacBook (Postgres en colima, almacén local, taller Python con `uv`).

**Producción [P]** — dos opciones, con datos de la investigación del 2026-12-12:

| | A. AWS Madrid (`eu-south-2`) + Bedrock UE | B. Hetzner (Alemania/Finlandia) + API directa de Anthropic |
|---|---|---|
| Inferencia de Claude | En la UE vía perfiles de inferencia UE de Bedrock (+10 %) [S] [X modelos disponibles] | En EE. UU. o «global»; la API directa no ofrece UE [V] |
| Encargados | Un solo contrato (AWS) para hosting y modelo [V: en Bedrock el encargado es el proveedor cloud] | Hetzner (DPA, ISO 27001 [V]) + Anthropic (DPA con SCC [V]) |
| Certificaciones | ENS Alta [V], ISO 27001 [O] | ISO 27001 [V] |
| Postgres | RDS 17 [V global] [X en Madrid] | Autogestionado en VM (copias con pgBackRest/WAL-G) |
| KMS | Sí (AWS KMS) | No: clave maestra en un gestor de secretos propio |
| Coste orientativo | 180-300 €/mes [O] | 40-60 €/mes [O] |

**C. Hetzner + Claude vía Bedrock UE (recomendada; el propietario no puede asumir 180-300 €/mes, 2026-12-12) [O]:**
Bedrock se paga **por uso, sin cuota fija** [O] [X precios y modelos en perfiles UE]: no hace falta alojar en AWS para
usarlo. Hosting en Hetzner (VM de 4 vCPU/16 GB ~16 €/mes [S], objetos 6,49 €/mes con 1 TB [V], volumen y copias externas)
≈ **25-45 €/mes** de coste fijo, más los tokens (+10 % por la región UE [S]). Inferencia y hosting en la UE; encargados:
Hetzner (DPA, ISO 27001 [V]) y AWS para Bedrock (en Bedrock el encargado es el proveedor cloud [V]). Requiere abrir una
cuenta de AWS (gratis; cuenta nueva: decisión del propietario [P]). Coste oculto: operar Postgres (copias con
pgBackRest/WAL-G y restauración probada), que se automatiza en E5-DESPLIEGUE.

**Decisión del propietario (2026-12-12): D de momento** (el Mac del propietario con un túnel, 0 € fijos). Condiciones
que se derivan [O]: solo demos y pruebas con expedientes propios o ya anonimizados, **ningún expediente real de un
cliente** mientras la inferencia vaya por la API directa (EE. UU.); el túnel exige una cuenta gratuita del proveedor
(Cloudflare Tunnel o similar: cuenta nueva, decisión del propietario) y la web sigue escuchando solo en 127.0.0.1 detrás
del túnel; acceso con cuenta y MFA. El paso a C se decide cuando haya clientes.

**Orden recomendado [O]:** D (Mac + túnel, 0 €) solo para demos; **C** para la beta y los primeros clientes; A solo si
algún cliente exige ENS o un único proveedor. B no se usa con expedientes reales (la inferencia sale a EE. UU.). El cambio
de la API directa a Bedrock se aísla en `src/llm/` (proveedor nuevo).

## 13. Pruebas y medición (se sellan antes de medir)

| Batería | Datos | Métrica y umbral (a sellar en `eval/PRERREGISTRO.md`) |
|---|---|---|
| OCR | 50 páginas reales escaneadas de expedientes del propietario, transcritas a mano una vez | Tasa de error de carácter por motor; se elige el mejor |
| Seudonimización | ≥ 30 documentos reales etiquetados (identificadores, nombres, direcciones) | Recall de identificadores con control ≥ 99 %, de nombres ≥ 97 %; falsos positivos informados [O, a sellar] |
| Extracción | Expedientes reales con hechos anotados por el propietario | Precisión de hechos verificados ≥ 95 %; cobertura y retiradas informadas |
| Contradicciones | Pares reales anotados | Recall y precisión, peor de 3 réplicas |
| Dictamen | Resoluciones de la DGSJFP (hechos → «Vistos» y fallo) y consultas de la DGT [V, `reutilizacion-fuentes.md`] | Norma y artículo correctos, conclusión coincidente con la oficial, abstenciones indebidas |
| Inyección | Documentos con instrucciones incrustadas | 0 acciones o salidas que sigan la instrucción |

**Datos reales y privacidad:** los expedientes de prueba los aporta el propietario; nunca se comitean; viven cifrados
fuera del repositorio; en el repositorio solo las anotaciones seudonimizadas y las huellas [O]. Nada simulado: si faltan
datos reales, la métrica no se afirma.

## 14. Cumplimiento legal

- Roles: el despacho es **responsable**; el producto, **encargado** (RGPD art. 28): contrato de encargo con instrucciones,
  confidencialidad, medidas del art. 32, **subencargados listados** (hosting, Anthropic/AWS, OpenAI si aplica, Google y
  Microsoft para integraciones), asistencia y borrado al terminar [O; texto legal sin abrir en esta sesión].
- **EIPD obligatoria** para este tratamiento (categorías especiales y condenas en la lista de la AEPD) [V]: el producto
  aporta una EIPD base al despacho [O].
- Registro de actividades propio como encargado; procedimiento de brechas con aviso al despacho en ≤ 24 h [O].
- **Reglamento de IA**: con la finalidad declarada (asistir al abogado; no a una autoridad judicial ni a mediación o
  arbitraje) probablemente **no es alto riesgo** por el Anexo III 8(a) [V texto] [O interpretación]; sí aplican la
  transparencia del art. 50 y la alfabetización del art. 4 [V/S]. Opinión jurídica escrita antes del lanzamiento [P].
- **ENS**: no obligatorio para vender a despachos; sí si se vende a la Administración [V]. Ruta: ISO 27001 → 27701 →
  42001 [O].
- **Circular 3/2026 del CGAE**: el abogado responde de lo que firma aunque falle la herramienta [V]; el aviso y la
  verificación de cada cita son la respuesta del producto. La circular anuncia otra sobre confidencialidad [V], a vigilar.

## 15. Decisiones pendientes del propietario [P]

1. Plataforma de producción (A o B, §12) y cuándo.
2. Aportar expedientes reales para las baterías (§13), con su consentimiento y el de sus clientes o ya anonimizados.
3. Opinión jurídica sobre el Reglamento de IA y textos legales (contrato de encargo, EIPD base, privacidad).
4. Revisión humana de la seudonimización: obligatoria siempre o desactivable por el despacho.
5. Pedir ZDR a Anthropic (y a OpenAI) cuando haya clientes.

## 16. Riesgos

| Riesgo | Mitigación |
|---|---|
| Un dato personal se escapa sin seudonimizar | Capas de detección, revisión humana, batería de recall sellada, registro de salidas por huella |
| OCR malo en escaneados | Corpus propio, comparación de motores, confianza por página visible, página marcada «revisar» |
| El modelo inventa hechos | Cita literal obligatoria verificada en local; retirada y recuento |
| Inyección desde documentos | Sin herramientas; salida validada; batería de ataque |
| Coste por expediente | Estimación previa, tope, lotes, caché |
| Fuga entre despachos | RLS forzada, pruebas de fuga, sin superusuario |
| Dependencia de un proveedor | Proveedor de LLM aislado en `src/llm/`; formatos abiertos |
