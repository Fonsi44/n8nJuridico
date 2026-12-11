Quiero construir desde cero un chat jurídico español comercial (venta por suscripción) en /Users/fonsi/Documents/n8nJuridico (carpeta vacía). Usa primero el skill de brainstorming para cerrar el diseño conmigo y después writing-plans. No escribas código hasta que apruebe el documento de diseño.

## Qué es
Un chat parecido a ChatGPT. Ante cada pregunta, investiga en directo fuentes jurídicas oficiales (no hay un corpus descargado de antemano), comprueba la vigencia, responde con citas y enlaces verificables y se abstiene si no encuentra evidencia suficiente. Las fuentes ya verificadas se guardan en una caché persistente.

## Decisiones ya tomadas
- Objetivo comercial: vender suscripciones. Primera versión: solo la web de chat.
- Modelos: en desarrollo, Qwen local en LM Studio (MacBook Pro M5 Pro, 24 GB; candidato Qwen3.5/3.6-27B MLX 4-bit, unos 16 GB). En producción, Claude Haiku por la API de pago de Anthropic (API key de la Console, NO la suscripción de Claude Code). Cambiar de proveedor debe ser solo una línea de configuración (abstracción de proveedor; LM Studio expone una API compatible con OpenAI).
- Mientras desarrollo, todo debe ser gratuito y correr en mi Mac.
- Fuentes de la v1, todas gratuitas y reutilizables comercialmente: API de datos abiertos del BOE (legislación consolidada, versiones, artículos, vigencia), EUR-Lex (CELLAR/SPARQL sin registro, o el servicio SOAP con registro gratuito; Decisión 2011/833/UE), consultas vinculantes de la DGT y el Tribunal Constitucional.
- Fuera de la v1: CENDOJ, porque su uso comercial exige un acuerdo con el CGPJ.
- Agentes: NO 11 agentes. Solo 2 o 3 llamadas al LLM (1. clasificar la consulta y generar las búsquedas, en JSON; 2. razonar y redactar). La búsqueda de normas y artículos, la vigencia y la versión aplicable en una fecha, la auditoría de citas (que el artículo exista y el texto citado sea literal) y la memoria (caché en Postgres) se hacen con código determinista.

## Pendiente de decidir conmigo (pregúntame primero)
Orquestación:
- A) n8n + front Next.js. Riesgo: la Sustainable Use License de n8n restringe los productos cuyo valor comercial deriva sustancialmente de n8n; habría que consultarlo con license@n8n.io.
- B) Todo en código, TypeScript + Next.js (recomendado: testeable y sin riesgo de licencia).
- C) n8n ahora y migrar después.

## Estado del entorno
- LM Studio instalado (`lms`), con qwen3.5-9b y nomic-embed-text.
- Docker instalado, pero el daemon está parado.
- Firecrawl local caído (127.0.0.1:3002), porque depende de Docker.

## Reglas
Trabaja en español. TDD, commits pequeños, y verifica las APIs (BOE, EUR-Lex, SDK de Anthropic) con documentación actual antes de escribir código contra ellas. Respeta robots.txt y los límites de uso de cada fuente, y no saltes 403 ni CAPTCHA.
