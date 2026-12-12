# Motor de expedientes · Plan 3 — Plan de implementación

> **Modo de ejecución (D7):** cada tarea se encarga a Codex con `node herramientas/codex.mjs`; Claude coordina, audita
> e integra. Ninguna tarea toca `src/` de `main` hasta que termine el último brazo de la medición de T44 (enmienda 3).

**Goal:** que el producto reciba un expediente completo, lo lea, seudonimice los datos personales en local, extraiga y
cruce los hechos con citas verificadas y proponga un dictamen con la ley vigente, medido antes de afirmarlo.

**Spec:** `docs/superpowers/specs/2026-12-12-motor-expedientes-design.md`.

**Tech Stack:** el del chat (Node 24, pnpm, Next 16, TypeScript estricto, zod, Vitest, Stryker, Postgres 17) más un
taller Python (`taller/`, `uv`, Python 3.12) para Docling, OCRmyPDF/Tesseract, Presidio y GLiNER.

## Global Constraints

- Las del Plan 1 (TDD, español, zod en la frontera, sin `any`, mutantes ≥ 85 % por archivo, nada simulado).
- **Ningún texto sale hacia un modelo externo sin pasar por la seudonimización y, por defecto, por la revisión humana.**
  Un test de arquitectura lo comprueba: el único camino hacia `src/llm/` desde `src/expediente/` pasa por el texto
  seudonimizado.
- Los expedientes reales de prueba **nunca** se comitean; viven cifrados en `~/.local/state/n8njuridico/expedientes`.
- Taller Python: dependencias fijadas con `uv.lock`; sin red en los trabajadores; licencias permisivas (evitar AGPL/GPL:
  PyMuPDF y `extract-msg`).
- Cada métrica se sella en `eval/PRERREGISTRO.md` antes de medirla; peor de 3 réplicas.

## Fase 0 · Preparación (sin código de producto; puede empezar ya)

- **E0-DATOS** (propietario): reunir 5-10 expedientes reales (o ya anonimizados) y 50 páginas escaneadas; guardarlos
  cifrados fuera del repositorio. Decide [P] el alcance del consentimiento.
- **E0-VERIFICAR** (Claude, sin código): cerrar los [X] de la spec: compatibilidad citas/salida estructurada en la API de
  Claude; licencias de los modelos spaCy `es` y BSC/PlanTL; ClamAV; LibreOffice; Haiku y Sonnet en los perfiles UE de Bedrock y sus precios; RDS 17 en
  `eu-south-2`; embeddings de OpenAI con residencia UE. Resultado en `docs/conocimiento/paginas/expedientes.md`.
- **E0-REGLAS** (Claude): sellar en `eval/PRERREGISTRO.md` las reglas de las baterías de OCR y de seudonimización.

## Fase 1 · Cimientos

- **E1-ESQUEMA**: migraciones `db/migrations/0xx_expediente.sql` (esquemas `expediente` y `reid`, tablas de la spec §7,
  RLS forzada, roles). Tests: aplicar dos veces sin error; prueba de fuga entre dos despachos (debe fallar el acceso).
- **E1-ALMACEN**: `src/expediente/almacen.ts` (objetos por sha256, cifrado de sobre con clave por expediente; maestra en
  el Llavero en desarrollo). Tests: ida y vuelta, borrado por crypto-shredding, sha256 inmutable.
- **E1-COLA**: `src/expediente/cola.ts` (`trabajos` con `SKIP LOCKED`, reintentos acotados, idempotencia por huella).
  Tests de concurrencia contra Postgres real.
- **E1-TALLER**: `taller/` con `pyproject.toml`, `uv.lock`, un trabajador que toma trabajos de la cola por etapa, y un
  test de humo. Fila nueva en «Estructura del repositorio» de `docs/README.md`.

## Fase 2 · Lectura

- **E2-PDF**: texto nativo por página con posición (`unpdf`/`pdfjs-dist`) y detección de páginas escaneadas.
- **E2-OCR**: OCRmyPDF + Tesseract `spa` en el taller; confianza por página. **Medición**: batería de OCR (corpus del
  propietario), comparación con RapidOCR; se fija el motor por la regla sellada.
- **E2-FORMATOS**: DOCX (LibreOffice → PDF, o `mammoth` sin páginas), imágenes, EML/MSG con adjuntos como hijos, ZIP con
  límites. Antimalware (ClamAV) y validación por contenido.
- Aceptación de fase: un expediente real mixto del propietario se lee entero con procedencia por página.

## Fase 3 · Seudonimización

- **E3-DETECTORES**: validadores deterministas (DNI/NIE, CIF, IBAN, NSS, teléfono, correo, matrícula, catastro) en
  TypeScript puro, con pruebas de propiedades (fast-check) y mutantes ≥ 85 %.
- **E3-NER**: Presidio + GLiNER (+ NER español si la licencia lo permite) en el taller; fusión de detecciones.
- **E3-MARCADORES**: sustitución coherente por expediente con resolución de variantes; tabla `reid` cifrada.
- **E3-REVISION**: API de revisión (`GET/POST …/revision`) y pantalla en la web (encargo aparte a Codex web).
- **Medición**: batería de seudonimización sellada; no se pasa a la Fase 4 sin cumplir los umbrales.

## Fase 4 · Análisis

- **E4-EXTRAER**: análisis por documento con citas nativas por página, salida validada con zod, verificación literal
  local, retirada y recuento; tramos bajo 95.000 tokens; caché y lotes.
- **E4-INYECCION**: batería de documentos con instrucciones incrustadas; 0 seguimientos.
- **E4-CRUCE**: fusión, cronología, contradicciones deterministas y propuestas del modelo verificadas.
- **E4-DICTAMEN**: cuestiones jurídicas → pipeline del chat con fecha de los hechos → redactor (Haiku o Sonnet, T58) →
  auditoría de citas del expediente y de la ley → dictamen versionado con aviso.
- **E4-API**: endpoints de la spec §10 con token de servicio y RLS; estimación y confirmación de coste.
- **Medición**: baterías de extracción, contradicciones y dictamen (DGSJFP/DGT y expedientes del propietario).

## Fase 5 · Producción

- **E5-SEGURIDAD**: P0 completos (spec §9), revisión ASVS nivel 2/3 por Codex (auditoría D33) y prueba de fuga.
- **E5-LEGAL** (propietario + profesional): contrato de encargo, EIPD base, privacidad, opinión sobre el Reglamento de IA.
- **E5-DESPLIEGUE**: según la decisión [P] de la spec §12 (Hetzner + Claude vía Bedrock UE recomendado, ~25-45 €/mes fijos): infraestructura como
  código, copias con restauración probada, secretos en gestor, observabilidad sin contenido de expedientes.
- **E5-BETA**: beta cerrada con despachos de confianza; métricas por lote publicadas en la página de transparencia.

## Dependencias y orden

Fase 0 ya. Fase 1 después del último brazo de T44 (main congelado). Fases 2 y 3 en paralelo por archivos disjuntos
(`taller/ocr*` frente a `taller/pii*` y `src/expediente/pii/*`). Fase 4 exige la medición de la Fase 3 superada. Fase 5
exige las decisiones [P] y los P0.
