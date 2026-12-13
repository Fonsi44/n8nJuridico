---
titulo: Motor de expedientes: verificaciones de la fase 0
fuentes: [docs/superpowers/specs/2026-12-12-motor-expedientes-design.md, https://ocrmypdf.readthedocs.io/en/latest/advanced.html, https://platform.claude.com/docs/en/build-with-claude/citations, https://platform.claude.com/docs/en/build-with-claude/structured-outputs, https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-haiku-5-5.html, https://platform.claude.com/docs/en/about-claude/pricing, https://huggingface.co/spacy/es_core_news_lg, https://huggingface.co/urchade/gliner_multi_pii-v1, https://huggingface.co/PlanTL-GOB-ES/roberta-base-bne, https://github.com/Cisco-Talos/clamav, https://www.libreoffice.org/about-us/licenses/, https://docs.hetzner.com/cloud/billing/faq/, https://developers.cloudflare.com/tunnel/get-started/, https://developers.openai.com/api/docs/guides/data-residency]
actualizado: 2026-12-13
---

Comprobado por un subagente en fuentes oficiales el 2026-12-12 (E0-VERIFICAR del plan del motor). [S] = fuente
secundaria; sin marca = fuente oficial.

- **Citas nativas de Claude y salida estructurada son incompatibles**: con citas activas y `output_config.format` la API
  devuelve 400. Las citas sí funcionan con lotes y con caché. Un prompt de «solo JSON» da pocas o ninguna cita. El motor
  usa JSON con `pasaje_id` y cotejo local, sin citas nativas.
- **Bedrock UE**: existen `eu.anthropic.claude-haiku-5-5` y `eu.anthropic.claude-sonnet-5-5` (origen Frankfurt; destinos
  que incluyen España). Recargo del 10 % sobre el precio global en endpoints regionales; Haiku UE ~0,11/0,55 $/M y Sonnet
  UE ~2,20/11 $/M [S]. Citas y salida estructurada en Bedrock: por confirmar con una llamada real.
- **Haiku 5.5 tiene dos tramos**: 0,10/0,50 $/M hasta 100.000 tokens de entrada y 0,50/2,50 $/M por encima (5 veces). Los
  tramos del motor se mantienen por debajo de 95.000 tokens contados.
- **Licencias de NER**: spaCy `es_core_news_lg` es **GPL-3.0** (corpus AnCora); `es_core_news_trf` probablemente igual
  [S]: no se usan. GLiNER `urchade/gliner_multi_pii-v1` es Apache-2.0 (el conjunto de entrenamiento, sin comprobar). El
  NER CAPITEL del PlanTL/BSC no está accesible (401); su base `roberta-base-bne` es Apache-2.0 (habría que ajustarla).
- **ClamAV**: GPL-2.0 (1.5.5); se usa como programa aparte, no enlazado; firmas con `freshclam` sin precio publicado.
  **LibreOffice**: MPL-2.0.
- **Hetzner**: sin Postgres gestionado en Cloud [S]; copias de seguridad al 20 % del precio del servidor; CX43 (8 vCPU
  compartidas, 16 GB) ~15,99 €/mes y CCX23 (4 vCPU dedicadas) ~73 €/mes [S]; la página oficial de precios no se pudo
  leer (JavaScript).
- **Cloudflare Tunnel**: requiere cuenta y un **dominio** en Cloudflare para un túnel estable; los Quick Tunnels
  (`trycloudflare.com`) no requieren cuenta pero son temporales. Límite de subida: sin comprobar.
- **OpenAI embeddings en la UE**: `/v1/embeddings` admite residencia europea (`eu.api.openai.com`, proyecto con
  residencia) y es elegible para retención cero con aprobación de la cuenta.
- **Pendiente**: Ghostscript (AGPL) dentro de OCRmyPDF; art. 50 en EUR-Lex; reutilización de DGSJFP y DGT; límite de
  subida del túnel; prueba real de Bedrock.

## Tanda 1 (13/12/2026; detalle en `docs/empresa/fuentes/2026-12-13-tanda1-motor.md`)

- Bedrock UE: `eu.anthropic.claude-haiku-5-5` y `eu.anthropic.claude-sonnet-5-5`, origen Fráncfort, destinos con
  España; registro de invocaciones apagado por defecto. Sin confirmar: retención `none` en los 5.5 y el +10 %.
- NER: GLiNER y Presidio, Apache-2.0 y MIT; pesos `gliner_multi_pii-v1` Apache-2.0; evitar `nvidia/gliner-PII`.
- OCRmyPDF sin Ghostscript (AGPL) desde la 17.0.0 (D35), confirmado en su documentación (Context7, 13/12): pypdfium2
  rasteriza y `--pdfa-backend internal` convierte a PDF/A con el validador de pikepdf, pero **falla** si no valida, y
  `--pdfa-image-compression` (salvo `auto`) o los colores CMYK/Gray exigen Ghostscript. Plan: si falla, PDF normal
  (`--output-type pdf`), nunca Ghostscript.
- ClamAV (GPL-2.0) como proceso aparte; LibreOffice MPL-2.0; Docling MIT y Tesseract Apache-2.0, sin red.
- Art. 50 RIA: el Reglamento 2026/1744 no cambia el 50.2; su transitorio venció el 02/12/2026.
